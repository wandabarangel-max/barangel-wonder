#!/usr/bin/env python3
"""Optional PC/cloud LoRA fine-tuning starter for Wonder AI.

This is not run on the 4 GB Android phone. It trains an adapter on a capable
Linux workstation or approved GPU runtime; it never uploads data by itself.
"""
from __future__ import annotations

import argparse
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-model", default="HuggingFaceTB/SmolLM2-135M-Instruct")
    parser.add_argument("--dataset", type=Path, required=True, help="Audited JSONL instruction dataset")
    parser.add_argument("--output", type=Path, default=Path("wonder-lora-output"))
    parser.add_argument("--epochs", type=float, default=1.0)
    parser.add_argument("--batch-size", type=int, default=1)
    parser.add_argument("--max-length", type=int, default=1024)
    parser.add_argument("--learning-rate", type=float, default=2e-4)
    parser.add_argument("--target-modules", default="q_proj,k_proj,v_proj,o_proj,gate_proj,up_proj,down_proj")
    args = parser.parse_args()

    if not args.dataset.is_file():
        parser.error(f"dataset not found: {args.dataset}")
    if args.batch_size < 1 or args.max_length < 64 or args.epochs <= 0:
        parser.error("batch size, sequence length and epochs must be positive and practical")

    try:
        import torch
        from datasets import load_dataset
        from peft import LoraConfig, get_peft_model
        from transformers import (
            AutoModelForCausalLM, AutoTokenizer, DataCollatorForLanguageModeling,
            Trainer, TrainingArguments,
        )
    except ImportError as exc:
        raise SystemExit(
            "Install ai-lab/python/requirements.txt in a Python virtual environment first. "
            f"Missing dependency: {exc}"
        ) from exc

    tokenizer = AutoTokenizer.from_pretrained(args.base_model)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    dataset = load_dataset("json", data_files=str(args.dataset), split="train")

    def render(example):
        if isinstance(example.get("text"), str):
            return example["text"]
        messages = example.get("messages")
        if isinstance(messages, list) and hasattr(tokenizer, "apply_chat_template"):
            return tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=False)
        prompt = str(example.get("prompt", ""))
        response = str(example.get("response", ""))
        return f"User: {prompt}\nAssistant: {response}{tokenizer.eos_token}"

    def tokenize(batch):
        count = len(next(iter(batch.values())))
        rows = [{key: values[index] for key, values in batch.items()} for index in range(count)]
        texts = [render(item) for item in rows]
        return tokenizer(texts, truncation=True, max_length=args.max_length)

    tokenized = dataset.map(tokenize, batched=True, remove_columns=dataset.column_names)
    model = AutoModelForCausalLM.from_pretrained(
        args.base_model,
        torch_dtype=torch.float16 if torch.cuda.is_available() else torch.float32,
    )
    model.config.use_cache = False
    targets = [part.strip() for part in args.target_modules.split(",") if part.strip()]
    model = get_peft_model(model, LoraConfig(
        r=8, lora_alpha=16, lora_dropout=0.05, bias="none",
        task_type="CAUSAL_LM", target_modules=targets,
    ))
    model.print_trainable_parameters()

    args.output.mkdir(parents=True, exist_ok=True)
    training = TrainingArguments(
        output_dir=str(args.output),
        num_train_epochs=args.epochs,
        per_device_train_batch_size=args.batch_size,
        learning_rate=args.learning_rate,
        logging_steps=10,
        save_strategy="epoch",
        report_to=[],
        fp16=torch.cuda.is_available(),
        gradient_checkpointing=True,
    )
    trainer = Trainer(
        model=model,
        args=training,
        train_dataset=tokenized,
        data_collator=DataCollatorForLanguageModeling(tokenizer=tokenizer, mlm=False),
    )
    trainer.train()
    model.save_pretrained(args.output / "adapter")
    tokenizer.save_pretrained(args.output / "adapter")
    print(f"LoRA adapter saved to {args.output / 'adapter'}")
    print("Evaluate the adapter, check its licence and safety, then export/quantise separately for Android.")


if __name__ == "__main__":
    main()
