"""RAG FastAPI service: published-only retrieve with pgvector or in-memory fallback.

pgvector 是单进程 Docker 部署的默认推荐 backend:向量存在控制面同一个
PostgreSQL 实例的 `rag_published_docs` 表(vector(64) + cosine distance),
无需额外容器,事务 / 备份 / 复制路径与控制面一致。

未配置 `QZDA_PGVECTOR_URL` 或 `QZDA_DATABASE_URL` 时回退到进程内 vector-memory
(适合 demo / 离线环境,数据不持久)。

内部鉴权: 配置 QZDA_RAG_TOKEN 后,除 /healthz 与 / 外的所有端点要求
`Authorization: Bearer <token>` 或 `X-QZDA-Internal-Token`。非 dev 模式
未配置 token 时服务拒绝启动(fail-closed)。
"""
from __future__ import annotations

import hmac
import os
from typing import Any

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse


from app.vector import DIM, PgVectorIndex, VectorIndex, build_index, dense_embed

INDEX, BACKEND = build_index()

MODE = (os.environ.get("QZDA_MODE") or "dev").strip().lower()
RAG_TOKEN = (os.environ.get("QZDA_RAG_TOKEN") or "").strip()
if MODE != "dev" and not RAG_TOKEN:
    raise RuntimeError("QZDA_RAG_TOKEN is required when QZDA_MODE is not dev")

AUTH_BYPASS = {"/healthz", "/"}

app = FastAPI(title="qzda-rag", version="1.0.0")


def _supplied_token(request: Request) -> str:
    token = (request.headers.get("x-qzda-internal-token") or "").strip()
    if token:
        return token
    auth = (request.headers.get("authorization") or "").strip()
    if auth.lower().startswith("bearer "):
        return auth[7:].strip()
    return ""


@app.middleware("http")
async def require_internal_token(request: Request, call_next):
    """内部调用鉴权;healthz 例外以便探针与网关健康检查。"""
    if request.url.path in AUTH_BYPASS or request.method == "OPTIONS":
        return await call_next(request)
    if RAG_TOKEN:
        if not hmac.compare_digest(_supplied_token(request), RAG_TOKEN):
            return JSONResponse(status_code=401, content={"error": "unauthorized"})
    elif MODE != "dev":
        return JSONResponse(status_code=503, content={"error": "QZDA_RAG_TOKEN not configured"})
    return await call_next(request)


def _indexed_count() -> int:
    if BACKEND == "pgvector":
        try:
            with INDEX.conn.cursor() as cur:  # type: ignore[attr-defined]
                cur.execute(f"SELECT COUNT(*) FROM {INDEX.table}")  # type: ignore[attr-defined]
                return int(cur.fetchone()[0])
        except Exception:  # noqa: BLE001
            return 0
    if BACKEND == "vector-memory":
        return len(getattr(INDEX, "docs", []) or [])
    return 0


@app.get("/healthz")
@app.get("/")
def healthz() -> dict[str, Any]:
    return {
        "status": "ok",
        "service": "rag",
        "mode": "published-only",
        "backend": BACKEND,
        "indexed": _indexed_count(),
        "auth": "token" if RAG_TOKEN else "disabled-dev",
        "embedding": "remote" if os.environ.get("QZDA_EMBEDDING_URL") else "hash",
        "dim": DIM,
    }


def _workspace_id(data: dict[str, Any]) -> str:
    return str(data.get("workspaceId") or "").strip()


@app.post("/v1/retrieve")
async def retrieve(request: Request) -> Any:
    try:
        data = await request.json()
    except Exception:  # noqa: BLE001
        data = {}
    if not isinstance(data, dict):
        data = {}
    ws = _workspace_id(data)
    # Non-dev deployments must scope retrieval to a workspace to avoid
    # cross-tenant recall.
    if MODE != "dev" and not ws:
        return JSONResponse(status_code=403, content={"error": "workspaceId required"})
    corr = data.get("correlationId") or ""
    # Explicit docs payload (including empty list) scopes search to that corpus.
    # Always uses VectorIndex (in-memory) so caller payload never touches the
    # process-global PG table — only admin sync/ingest writes to pgvector.
    if "docs" in data:
        docs = data.get("docs") or []
        tmp = VectorIndex()
        tmp.reindex(docs if isinstance(docs, list) else [])
        # docs 已是控制面按 workspace 授权裁剪后的语料,不再二次按 workspaceId
        # 过滤(调用方 payload 通常不带该字段),避免把合法 scope 过滤成空集。
        results = tmp.search(data.get("query") or "")
        backend = "vector-memory"
    else:
        results = INDEX.search(data.get("query") or "", workspace_id=ws or None)
        backend = BACKEND
    return {
        "query": data.get("query"),
        "results": results,
        "backend": backend,
        "workspaceId": ws,
        "correlationId": corr,
        "publishedOnly": True,
    }


@app.post("/v1/sync")
async def sync(request: Request) -> dict[str, Any]:
    try:
        data = await request.json()
    except Exception:  # noqa: BLE001
        data = {}
    if not isinstance(data, dict):
        data = {}
    ws = _workspace_id(data)
    docs = data.get("docs") or []
    if ws and isinstance(docs, list):
        docs = [dict(d, workspaceId=d.get("workspaceId") or ws) for d in docs if isinstance(d, dict)]
    if BACKEND == "pgvector":
        # For pgvector backend: TRUNCATE + re-insert via reindex().
        # If we have an ingest() method that supports upsert, prefer it.
        if hasattr(INDEX, "ingest"):
            n = INDEX.ingest(docs)  # type: ignore[attr-defined]
        else:
            n = INDEX.reindex(docs)
    else:
        n = INDEX.reindex(docs)
    return {"indexed": n, "backend": BACKEND}


@app.post("/v1/ingest")
async def ingest(request: Request) -> dict[str, Any]:
    try:
        data = await request.json()
    except Exception:  # noqa: BLE001
        data = {}
    if not isinstance(data, dict):
        data = {}
    ws = _workspace_id(data)
    docs = data.get("docs") or []
    if ws and isinstance(docs, list):
        docs = [dict(d, workspaceId=d.get("workspaceId") or ws) for d in docs if isinstance(d, dict)]
    if hasattr(INDEX, "ingest"):
        n = INDEX.ingest(docs)
    else:
        n = INDEX.reindex(docs)
    return {"indexed": n, "backend": BACKEND, "mode": "ingest"}


@app.post("/v1/embed")
async def embed(request: Request) -> dict[str, Any]:
    """返回单条文本的 dense 向量(维度由 QZDA_EMBEDDING_DIM 决定)。

    给 Go 控制面(memory / context 语义检索)用,免去在 Go 侧复制 embedding
    逻辑。换成真实 embedding provider 时路由契约不变。
    """
    try:
        data = await request.json()
    except Exception:  # noqa: BLE001
        data = {}
    if not isinstance(data, dict):
        data = {}
    text = (data.get("text") or "").strip()
    if not text:
        return {"dim": DIM, "vector": []}
    return {"dim": DIM, "vector": dense_embed(text), "backend": BACKEND}


@app.exception_handler(404)
async def not_found(_request: Request, _exc: Exception) -> JSONResponse:
    return JSONResponse(status_code=404, content={"error": "not found"})
