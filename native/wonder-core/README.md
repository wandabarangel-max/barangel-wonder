# Wonder Core

A Rust library for the future native Android/desktop companion. Initial scope:
- explicit online/offline capability state;
- model manifest validation before download/import;
- shared logic suitable for Android JNI/UniFFI integration later.

This is a foundation, not yet wired into the Capacitor app. It does not download or execute models, request root, change system settings, or repair devices. Android integration will use a narrowly scoped native bridge and normal Android permission APIs. Root-only functions, if ever explored, must be opt-in, device-owner controlled, auditable, and never required for ordinary app operation.

## Local test
```sh
cd native/wonder-core
cargo test
```
