#!/usr/bin/env python3
"""Audit a JSONL instruction dataset before training or evaluation.

No network access and no third-party dependencies. Reports duplicates,
malformed rows, missing fields, suspicious secrets and length distribution.
"""
from __future__ import annotations

import argparse
import json
import hashlib
import re
import statistics
from pathlib import Path

SECRET_PATTERNS = [
    re.compile(r"(?i)(api[_-]?key|secret|password|token)\s*[:=]\s*['\"]?[^\s'\"]{8,}"),
    re.compile(r"(?i)sk-[A-Za-z0-9_-]{16,}"),
    re.compile(r"(?i)gh[pousr]_[A-Za-z0-9]{20,}"),
]


def text_of(row: dict) -> str:
    if isinstance(row.get("text"), str):
        return row["text"]
    messages = row.get("messages")
    if isinstance(messages, list):
        parts = []
        for message in messages:
            if isinstance(message, dict):
                role = str(message.get("role", "user"))
                content = str(message.get("content", ""))
                parts.append(f"{role}: {content}")
        return "\n".join(parts)
    prompt = str(row.get("prompt", ""))
    response = str(row.get("response", ""))
    return f"user: {prompt}\nassistant: {response}"


def audit(path: Path) -> int:
    total = malformed = missing = suspicious = 0
    lengths: list[int] = []
    seen: set[str] = set()
    duplicates = 0
    for line_number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        total += 1
        try:
            row = json.loads(line)
        except json.JSONDecodeError as exc:
            malformed += 1
            print(f"Malformed line {line_number}: {exc}")
            continue
        if not isinstance(row, dict):
            malformed += 1
            print(f"Line {line_number}: each JSONL row must be an object")
            continue
        content = text_of(row).strip()
        if not content:
            missing += 1
            print(f"Line {line_number}: missing text/messages or prompt-response")
            continue
        fingerprint = hashlib.sha256(content.encode('utf-8')).hexdigest()
        if fingerprint in seen:
            duplicates += 1
        seen.add(fingerprint)
        lengths.append(len(content.split()))
        if any(pattern.search(content) for pattern in SECRET_PATTERNS):
            suspicious += 1
            print(f"Line {line_number}: possible credential or secret; remove before training")
    print("\nWonder AI dataset audit")
    print(f"Rows: {total} · malformed: {malformed} · empty: {missing}")
    print(f"Duplicates: {duplicates} · possible secrets: {suspicious}")
    if lengths:
        print(f"Word count: min {min(lengths)} · median {statistics.median(lengths):.0f} · max {max(lengths)}")
    print("Review flagged rows manually; this tool is a screening aid, not a privacy guarantee.")
    return 1 if malformed or missing or suspicious else 0


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("dataset", type=Path, help="JSONL dataset file")
    args = parser.parse_args()
    if not args.dataset.is_file():
        parser.error(f"dataset not found: {args.dataset}")
    return audit(args.dataset)


if __name__ == "__main__":
    raise SystemExit(main())
