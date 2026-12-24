#!/usr/bin/env python3
"""Merge a PEFT adapter and export a quantized GGUF for Wonder AI Android."""
from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import torch
from peft import PeftModel
from transformers import AutoModelForCausalLM, AutoTokenizer


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-model", required=True)
    parser.add_argument("--adapter", required=True)
    parser.add_argument("--llama-cpp-dir", type=Path, required=True)
    parser.add_argument("--output-dir", type=Path, default=Path("wonder-mobile-export"))
    parser.add_argument("--quantization", default="Q4_K_M")
    args = parser.parse_args()

    converter = args.llama_cpp_dir / "convert_hf_to_gguf.py"
    quantizer = args.llama_cpp_dir / "build" / "bin" / "llama-quantize"
    if not converter.is_file():
        raise FileNotFoundError(f"llama.cpp converter not found: {converter}")
    if not quantizer.is_file():
        raise FileNotFoundError(f"llama-quantize binary not found: {quantizer}")

    args.output_dir.mkdir(parents=True, exist_ok=True)
    merged_dir = args.output_dir / "merged-hf"
    tokenizer = AutoTokenizer.from_pretrained(args.base_model, use_fast=True)
    model = AutoModelForCausalLM.from_pretrained(
        args.base_model,
        torch_dtype=torch.float16 if torch.cuda.is_available() else torch.float32,
    )
    adapted = PeftModel.from_pretrained(model, args.adapter)
    merged = adapted.merge_and_unload()
    merged.save_pretrained(merged_dir, safe_serialization=True)
    tokenizer.save_pretrained(merged_dir)

    f16_file = args.output_dir / "wonder-custom-f16.gguf"
    quantized_file = args.output_dir / f"wonder-custom-{args.quantization}.gguf"
    subprocess.run([
        sys.executable, str(converter), str(merged_dir),
        "--outfile", str(f16_file), "--outtype", "f16",
    ], check=True)
    subprocess.run([
        str(quantizer), str(f16_file), str(quantized_file), args.quantization,
    ], check=True)

    manifest = {
        "name": "Wonder AI custom local model",
        "format": "GGUF",
        "quantization": args.quantization,
        "base_model": args.base_model,
        "adapter": str(Path(args.adapter)),
        "file": quantized_file.name,
        "bytes": quantized_file.stat().st_size,
        "sha256": sha256(quantized_file),
        "license": "verify the base model and adapter licences before distribution",
        "target": "Android arm64-v8a; validate RAM and context on device",
    }
    manifest_file = args.output_dir / "model-manifest.json"
    manifest_file.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
