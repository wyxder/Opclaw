#!/usr/bin/env python3
"""Smoke tests for published-only vector index."""
from __future__ import annotations

import os
import sys

# Import from service root (parent of tests/).
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.vector import VectorIndex, dense_embed  # noqa: E402,F401


def test_published_only_filter() -> None:
    idx = VectorIndex()
    n = idx.reindex(
        [
            {"docId": "1", "title": "ok", "snippet": "redis cache", "status": "published"},
            {"docId": "2", "title": "draft", "snippet": "secret", "status": "draft"},
        ]
    )
    assert n == 1
    hits = idx.search("redis")
    assert len(hits) == 1
    assert hits[0]["docId"] == "1"


def test_cosine_ranks_relevant() -> None:
    idx = VectorIndex()
    idx.reindex(
        [
            {"docId": "a", "title": "缓存手册", "snippet": "Redis 热点 key", "status": "published"},
            {"docId": "b", "title": "账单", "snippet": "发票与付款", "status": "published"},
        ]
    )
    hits = idx.search("Redis 缓存")
    assert hits[0]["docId"] == "a"


def test_workspace_isolation() -> None:
    idx = VectorIndex()
    idx.reindex(
        [
            {"docId": "w1-doc", "title": "缓存", "snippet": "redis", "status": "published", "workspaceId": "w1"},
            {"docId": "w2-doc", "title": "缓存", "snippet": "redis", "status": "published", "workspaceId": "w2"},
        ]
    )
    hits = idx.search("redis", workspace_id="w1")
    assert [h["docId"] for h in hits] == ["w1-doc"]
    assert len(idx.search("redis")) == 2


def test_hash_embedding_is_stable_across_calls() -> None:
    assert dense_embed("Redis 缓存") == dense_embed("Redis 缓存")
    assert len(dense_embed("Redis 缓存")) == 64


if __name__ == "__main__":
    test_published_only_filter()
    test_cosine_ranks_relevant()
    test_workspace_isolation()
    test_hash_embedding_is_stable_across_calls()
    print("rag vector tests ok")