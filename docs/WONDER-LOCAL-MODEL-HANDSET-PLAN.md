# Wonder AI local model plan — initial handset budget

## User-provided starting profile

- Device: Infinix X6515
- Android: 12
- Physical RAM: 4 GB (user-reported; verify at runtime)
- Free storage: 5–10 GB (user-reported; re-check immediately before download)

These are planning inputs, not a live device measurement. The native app must re-check available storage before every model import and must not infer free RAM from the reported physical RAM.

## First deployment target

Start with one small, instruction-tuned GGUF model in a 0.5B–1.5B parameter class, using a compact quantisation. This is a candidate range, not a promise that every model in it will run well. Prefer a model file around 0.4–1.2 GB for the first test. Do not auto-download a 2B–4B or 7B+ model to this handset.

The initial model manager must show model file size, licence, source, checksum, context length, quantisation, and expected memory/storage needs before the user approves a download. Model weights must be fetched over HTTPS, downloaded resumably, verified against a published checksum, stored in app-private storage, and removable by the user.

## Storage safety

- Keep at least 2 GB of free storage after installation.
- Check both the model's final size and temporary download space before starting.
- Do not silently delete user files, study notes, projects, media or existing app data to make room.
- Offer a clear cancel/remove action and report actual bytes used.
- Do not bundle model weights in the APK; deliver them as optional downloads.

## Runtime safety and benchmarking

The 4 GB RAM figure includes memory shared by Android and other apps. Model file size is not the same as runtime RAM use. Use a conservative context window and start with CPU inference; only enable accelerated backends after capability detection and stability tests.

Benchmark on the physical handset:
1. Cold start and model load time.
2. Peak process memory and Android low-memory behaviour.
3. Prompt processing and generation speed.
4. Device temperature and throttling over a sustained short session.
5. Battery use and idle drain.
6. Offline operation after a full app restart.

The model is a suitable default only if it completes repeatable tests without app termination, overheating, or unsafe storage pressure. Keep cloud AI as the online fallback. Local knowledge search, calculators, saved study material and project notes should work independently of model inference.

## Learning and model improvement

The phone can collect user-approved examples, curate local knowledge, run evaluations and perform inference. It is not the intended device for training a foundation model from scratch. Fine-tuning or adapter training should run on a capable PC/workstation or rented accelerator, then produce a tested quantised mobile artifact. Never upload private conversations or files for training without an explicit opt-in.

## Implementation sequence

1. Rust core hardware-budget checks and tests (first pass).
2. Native Android adapter reports real available storage and device memory.
3. Model catalogue and licence/checksum review.
4. Resumable download and verified app-private model storage.
5. llama.cpp/GGUF inference adapter with a conservative context preset.
6. Physical-device benchmark and user-facing model readiness state.
7. Local retrieval over barAngel knowledge and user-selected files.

No root access is required for these features.
