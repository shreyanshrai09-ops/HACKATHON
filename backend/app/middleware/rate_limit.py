"""Simple in-memory rate limiter — max N requests per window per IP."""
import time
from collections import defaultdict
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware

RATE_LIMIT = 200       # max requests
WINDOW_SECONDS = 60    # per minute


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, limit: int = RATE_LIMIT, window: int = WINDOW_SECONDS):
        super().__init__(app)
        self._limit = limit
        self._window = window
        self._store: dict = defaultdict(list)

    async def dispatch(self, request: Request, call_next):
        ip = request.client.host if request.client else "unknown"
        now = time.time()
        hits = [t for t in self._store[ip] if now - t < self._window]
        if len(hits) >= self._limit:
            return Response(
                content='{"detail":"Rate limit exceeded. Try again in 60 seconds."}',
                status_code=429,
                media_type="application/json",
            )
        hits.append(now)
        self._store[ip] = hits
        return await call_next(request)
