# Wonder AI Python Research Lab

Python is the research, dataset and training language for the barAngel AI Lab.
The Android app remains native Kotlin + Rust + C++; Python workloads run on an
Ubuntu/Linux workstation or an explicitly selected GPU runtime. A 4 GB Android
phone is not treated as a model-training server.

## Tools in this starter kit

- `dataset_audit.py`: standard-library JSONL validation, duplicate screening,
  length summary and possible credential detection.
- `train_lora.py`: optional LoRA fine-tuning starter for causal language models.
  It saves an adapter, not a replacement base model.
- `validate_wonder_content.py`: repository-wide validation of the course,
  workshop, knowledge and open-source catalogues.

## Setup on Ubuntu/Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r ai-lab/python/requirements.txt
python tools/validate_wonder_content.py
python ai-lab/python/dataset_audit.py path/to/approved-training-data.jsonl
```

Run fine-tuning only after auditing and reviewing data permissions:

```bash
python ai-lab/python/train_lora.py \
  --base-model HuggingFaceTB/SmolLM2-135M-Instruct \
  --dataset path/to/approved-training-data.jsonl \
  --output outputs/wonder-smollm2-lora \
  --epochs 1 --batch-size 1 --max-length 1024
```

## Dataset formats

JSONL supports one record per line:

```json
{"prompt":"Explain a four-stroke engine.","response":"A four-stroke engine completes..."}
{"messages":[{"role":"user","content":"Define torque."},{"role":"assistant","content":"Torque is the turning effect..."}]}
{"text":"A standalone supervised training example."}
```

Never include passwords, API keys, private messages, personal records or data
without permission. The audit tool is a screening aid, not a guarantee.
Training may require substantial RAM, GPU memory and storage. The phone's
~100 MB local model is an inference target; fine-tuning happens elsewhere.
The LoRA adapter must be evaluated and exported/quantised with a compatible
llama.cpp toolchain before the Android runtime can load it.

## Evaluate a trained adapter

Run evaluation on a held-out JSONL file. Each line contains a `messages` array.

```bash
python evaluate_lora.py --base-model HuggingFaceTB/SmolLM2-135M-Instruct --adapter ./wonder-lora-output --dataset example_evaluation.jsonl --output evaluation_metrics.json
```

The report contains evaluation loss and perplexity. Perplexity is a language-model metric, not a complete measure of engineering correctness or safety.

## Export a mobile GGUF

On Ubuntu/Linux, clone and build the pinned llama.cpp release with its conversion and quantization tools enabled:

```bash
git clone --branch v1.2.0 --depth 1 --recurse-submodules https://github.com/ggml-org/llama.cpp.git
cmake -S llama.cpp -B llama.cpp/build -DLLAMA_BUILD_TOOLS=ON
cmake --build llama.cpp/build --target llama-quantize -j2
python export_mobile_model.py --base-model HuggingFaceTB/SmolLM2-135M-Instruct --adapter ./wonder-lora-output --llama-cpp-dir ./llama.cpp --output-dir ./wonder-mobile-export --quantization Q4_K_M
```

The script merges the adapter, converts the model to GGUF, quantizes it and writes a manifest containing the exact file size and SHA-256. Review the base model and adapter licences before distributing the result. Importing arbitrary custom models into the Android model catalogue is a separate future feature.
