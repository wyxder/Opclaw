#!/usr/bin/env python3
"""Artifact download token checks."""
from __future__ import annotations

import os
import sys
import time
from pathlib import Path

# Import from service root (parent of tests/).
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

os.environ.setdefault("QZDA_SANDBOX_RUN_SECRET", "test-secret")

from app.artifact_harvest import harvest_office_artifact  # noqa: E402
from app.sandbox import make_artifact_token, verify_artifact_token  # noqa: E402


def test_roundtrip() -> None:
    token = make_artifact_token("report.docx", ttl_sec=60)
    assert verify_artifact_token("report.docx", token)
    assert not verify_artifact_token("other.docx", token)


def test_expired_and_malformed() -> None:
    assert not verify_artifact_token("report.docx", "")
    assert not verify_artifact_token("report.docx", "abc.def")
    assert not verify_artifact_token("report.docx", "1.deadbeef")
    past = int(time.time()) - 10
    assert not verify_artifact_token("report.docx", f"{past}.deadbeef")


def test_harvest_returns_signed_download() -> None:
    import tempfile

    with tempfile.TemporaryDirectory() as pkg:
        Path(pkg, "report.docx").write_bytes(b"PK\x03\x04fake-docx")
        result = harvest_office_artifact(pkg)
        assert result is not None
        download = result["downloadPath"]
        assert "?token=" in download
        filename = result["filename"]
        token = download.split("?token=", 1)[1]
        assert verify_artifact_token(filename, token)


if __name__ == "__main__":
    test_roundtrip()
    test_expired_and_malformed()
    test_harvest_returns_signed_download()
    print("artifact token tests ok")