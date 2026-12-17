#!/usr/bin/env bash
set -euo pipefail

# Scan tracked files (or staged files if --staged is passed) for hardcoded secrets
# and forbidden GitHub Actions workflow fallbacks.

MODE="${1:-all}"

python3 - "$MODE" <<'PY'
import os
import re
import subprocess
import sys

mode = sys.argv[1]
if mode == "--staged":
    out = subprocess.check_output(
        ["git", "diff", "--cached", "--name-only", "--diff-filter=ACM"],
        text=True,
    )
else:
    out = subprocess.check_output(["git", "ls-files"], text=True)

files = [f for f in out.splitlines() if f and os.path.isfile(f)]
if not files:
    sys.exit(0)

secret_re = re.compile(
    r"(AIza[0-9A-Za-z_-]{35}"
    r"|AKIA[0-9A-Z]{16}"
    r"|sbp_[0-9a-zA-Z]{10,}"
    r"|-----BEGIN [A-Z ]*PRIVATE KEY-----"
    r"|eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,})"
)
workflow_re = re.compile(
    r"\$\{\{\s*(secrets\.[A-Za-z0-9_]+|vars\.(?!AWS_REGION\b)[A-Za-z0-9_]+)\s*\|\|"
)

failed = False

for path in files:
    try:
        with open(path, "r", encoding="utf-8") as fh:
            lines = fh.readlines()
    except (UnicodeDecodeError, OSError):
        continue

    is_workflow = path.startswith(".github/workflows/") and path.endswith((".yml", ".yaml"))
    for idx, line in enumerate(lines, start=1):
        if secret_re.search(line):
            print(f"ERROR: Potential hardcoded secret or key in {path}:{idx}")
            failed = True
        if is_workflow and workflow_re.search(line):
            print(f"ERROR: Forbidden hardcoded fallback on secrets/vars in {path}:{idx}")
            failed = True

if failed:
    print("\nBlocked: remove all hardcoded secrets and workflow fallbacks.")
    sys.exit(1)
PY
