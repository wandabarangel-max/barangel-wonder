# Wonder AI Android Device Care, Repair and Root Laboratory

**Product area:** Wonder AI by barAngel → Device Laboratory  
**Purpose:** A transparent Android diagnostics and repair workspace, including advanced features on devices that are already legitimately rooted.

## Product promise

Wonder AI should be more capable on Android than the website because it can use Android-native APIs, local storage, lifecycle, notifications, file access, connectivity and (when the owner has deliberately configured a rooted device) a permissioned root bridge. Root is optional and is never required for the rest of Wonder AI.

The Device Laboratory is for the owner's own phone or a device they are authorised to service. It must explain what it can actually inspect or change on each device. It must not claim that every Android fault can be repaired from an app.

## Capability levels

### Level 0 — Standard Android (default, no root)
- Read supported device model, manufacturer, Android version, app/WebView version, battery level and charging state.
- Read network state and app storage usage; report unavailable measurements honestly.
- Inspect Wonder-owned files, cache and app health; export and restore Wonder data.
- Guide the owner to Android settings for app permissions, battery optimisation, storage and accessibility.
- Collect user-approved diagnostic logs and crash reports, with private values redacted.
- Run safe app-level checks, connectivity tests and storage-integrity checks.

### Level 1 — ADB / recovery-assisted maintenance
- Explain how to enable Developer Options and USB or wireless debugging on the owner's device.
- Pair only after the owner initiates Android's pairing flow and approves the debugging connection.
- Run a documented, allowlisted set of read-only diagnostics where the connected ADB tool supports them.
- Export logs, inspect package state and guide supported app maintenance.
- Provide manufacturer-specific recovery guidance using verified device model and build information.
- Never silently enable debugging, pair with an unknown computer, or execute commands from untrusted pages.

ADB is a separately installed or available companion capability; an ordinary APK cannot assume that ADB is present or silently control it.

### Level 2 — Advanced Root Laboratory (already rooted devices only)
- Detect whether a root manager and an authorised su binary are present; do not attempt to obtain root by exploiting the device.
- Request root access only when the owner opens a root-only task. The root manager's own prompt is authoritative.
- Display the exact command, target paths, expected changes, risks and rollback plan before execution.
- Start with read-only diagnostics: selected system properties, mount state, partition metadata and logs where access is granted.
- Support carefully reviewed repair recipes for known device/build combinations, with preflight checks and explicit confirmation.
- Keep an audit record of commands, timestamps, exit codes and affected paths. Do not store passwords, tokens or private data in logs.
- Prefer reversible changes and backups. Verify backups before any destructive action.
- Disable root capability cleanly when permission is denied or revoked; all non-root app features continue to work.

Root access is not a universal repair permission. SELinux, Android Verified Boot, encryption, locked bootloaders, dynamic partitions and manufacturer-specific layouts can restrict what is safe or possible.

## Repair workflow

1. **Identify:** collect exact manufacturer, model, product/device codename, Android build fingerprint, security patch level and relevant storage/partition details when available.
2. **Diagnose:** gather symptoms, logs and read-only checks; distinguish confirmed facts from hypotheses.
3. **Match:** select a repair recipe only when its supported device/build range matches. Otherwise stop and explain the mismatch.
4. **Protect:** recommend a full backup; verify available space and backup integrity; preserve user data.
5. **Preview:** show commands, files/partitions, impact, downtime, data-loss risk and rollback path in plain language.
6. **Approve:** require a separate, explicit owner confirmation for every root command or high-impact operation.
7. **Execute:** use a narrow allowlist and bounded process; never pass arbitrary web content into a root shell.
8. **Verify:** check expected postconditions, capture exit status and report partial failure honestly.
9. **Recover:** offer a documented rollback/recovery route; never continue blindly after an unexpected result.

## High-risk operations

Bootloader changes, partition writes, firmware flashing, boot image modification, factory reset, data wipe, encryption changes and system-file replacement are never automatic. They require a separate device-specific reviewed workflow, exact device/build matching, trusted images, cryptographic checksums, battery and storage checks, a verified backup where possible, and repeated explicit confirmation.

Do not offer FRP, account, screen-lock or other access-control bypasses. Do not install hidden persistence, conceal root activity, exfiltrate data, or weaken device security without a clear owner-directed purpose. Do not present an exploit-based one-click rooting feature.

## Implementation architecture

- **UI:** Device Laboratory dashboard with Overview, Health, Diagnostics, Storage, Network, Apps, ADB, Root Lab, Backups and Repair History.
- **Capability service:** typed states: available, permission_required, needs_setup, unsupported, denied and error.
- **Native adapter:** Kotlin/Capacitor plugin for supported Android APIs. Do not implement root shell execution in JavaScript/WebView.
- **Root broker:** isolated Kotlin service that invokes su only after explicit task approval and root-manager authorisation. Accept structured, allowlisted operations—not arbitrary command strings from the UI or network.
- **Policy layer:** operation IDs, per-operation permissions, command templates, path validation, timeout/output limits, audit log and cancellation where safe.
- **Recipe registry:** versioned, integrity-checked repair definitions with source, supported device/build ranges, risk level, preflight tests, commands, expected results and rollback.
- **Storage:** keep diagnostics and backups in app-private storage by default; export only after owner action. Encrypt sensitive diagnostic bundles where supported.
- **Tests:** unit-test policy and command construction; use emulators and dedicated rooted test devices; never test destructive recipes on the owner's daily phone.

## First implementation milestones

1. Add native device/storage diagnostics that work without root.
2. Add a root capability detector that reports state only; no command execution.
3. Build a read-only root probe with a visible permission prompt and audit record on a dedicated test device.
4. Add one harmless, reversible, device-independent root diagnostic operation.
5. Build the signed repair-recipe format, preflight checks and rollback model.
6. Add device-specific repair recipes only after validation on matching test hardware.
7. Add ADB/recovery guides and physical-device test coverage.

## Acceptance criteria

- The app works fully without root.
- Root is never requested at launch or in the background.
- No hidden rooting, privilege escalation exploit or arbitrary shell bridge exists.
- Every root action shows exact scope, command, risk and confirmation first.
- Permission denial or revocation leaves the app stable.
- Device/build mismatch blocks a repair recipe.
- Diagnostics distinguish observed data, unavailable data and inference.
- No repair is called successful until postconditions are verified.
- A physical-device test report is required before claiming repair capability.

## Learning path

The Device Laboratory also teaches Android architecture: application sandboxing, Linux users and groups, permissions, ADB, su, SELinux, Verified Boot, partitions, recovery, logs, filesystems and safe troubleshooting. Each concept should include a plain-language explanation, a safe demonstration and a practical exercise.