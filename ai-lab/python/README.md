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
