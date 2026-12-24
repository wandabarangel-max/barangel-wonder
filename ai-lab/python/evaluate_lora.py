#!/usr/bin/env python3
"""Evaluate a base causal LM or a saved PEFT LoRA adapter on JSONL messages."""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path

import torch
from datasets import Dataset
from peft import PeftModel
from transformers import (
    AutoModelForCausalLM,
    AutoTokenizer,
    DataCollatorForLanguageModeling,
    Trainer,
    TrainingArguments,
)


def load_rows(path: Path) -> list[dict]:
    rows = []
    for line_number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        row = json.loads(line)
        messages = row.get("messages")
        if not isinstance(messages, list) or not messages:
            raise ValueError(f"Line {line_number}: expected non-empty messages array")
        text = "\n".join(
            f"{message.get('role', 'user').upper()}: {message.get('content', '')}"
            for message in messages
        )
        if not text.strip():
            raise ValueError(f"Line {line_number}: empty conversation text")
        rows.append({"text": text})
    if not rows:
        raise ValueError("Evaluation dataset is empty")
    return rows


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-model", required=True)
    parser.add_argument("--adapter", help="Optional PEFT adapter directory")
    parser.add_argument("--dataset", type=Path, required=True)
    parser.add_argument("--output", type=Path, default=Path("evaluation_metrics.json"))
    parser.add_argument("--max-length", type=int, default=512)
    args = parser.parse_args()

    tokenizer = AutoTokenizer.from_pretrained(args.base_model, use_fast=True)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token
    model = AutoModelForCausalLM.from_pretrained(
        args.base_model,
        torch_dtype=torch.float16 if torch.cuda.is_available() else torch.float32,
    )
    if args.adapter:
        model = PeftModel.from_pretrained(model, args.adapter)

    raw = Dataset.from_list(load_rows(args.dataset))

    def tokenize(batch):
        encoded = tokenizer(batch["text"], truncation=True, max_length=args.max_length)
        encoded["labels"] = [tokens.copy() for tokens in encoded["input_ids"]]
        return encoded

    evaluation = raw.map(tokenize, batched=True, remove_columns=["text"])
    collator = DataCollatorForLanguageModeling(tokenizer=tokenizer, mlm=False)
    training_args = TrainingArguments(
        output_dir="wonder-eval-tmp",
        per_device_eval_batch_size=1,
        report_to=[],
        fp16=torch.cuda.is_available(),
        disable_tqdm=True,
    )
    trainer = Trainer(
        model=model,
        args=training_args,
        eval_dataset=evaluation,
        data_collator=collator,
        tokenizer=tokenizer,
    )
    metrics = trainer.evaluate()
    loss = float(metrics["eval_loss"])
    try:
        perplexity = math.exp(loss)
    except OverflowError:
        perplexity = None
    result = {
        "base_model": args.base_model,
        "adapter": args.adapter,
        "dataset": str(args.dataset),
        "examples": len(raw),
        "eval_loss": loss,
        "perplexity": perplexity,
        "max_length": args.max_length,
        "device": "cuda" if torch.cuda.is_available() else "cpu",
    }
    args.output.write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
