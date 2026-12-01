"""Load local settings and secrets from a `.env` file in the project folder.

The file is ignored by Git (see .gitignore), so API keys stay on your machine. Variables that
are already set in the environment win over the file. Format: one KEY=value per line; blank
lines and lines starting with # are ignored; values may be wrapped in single or double quotes.
"""
from __future__ import annotations

import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load_env_file(path: Path = ROOT / ".env") -> list[str]:
    """Returns the names of the variables it set (never their values)."""
    if not path.exists():
        return []
    loaded = []
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key, value = key.strip().removeprefix("export ").strip(), value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        if key and key not in os.environ:
            os.environ[key] = value
            loaded.append(key)
    return loaded
