import threading
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request


class RateLimiter:
    """Allows `limit` requests per `window` seconds for each key. Thread-safe."""

    def __init__(self, limit: int, window: int) -> None:
        self.limit = limit
        self.window = window
        self.hits: defaultdict[str, deque[float]] = defaultdict(deque)
        self.lock = threading.Lock()

    def check(self, key: str, message: str) -> None:
        with self.lock:  # count and record in one step
            now = time.monotonic()
            hits = self.hits[key]
            while hits and now - hits[0] >= self.window:
                hits.popleft()
            if len(hits) >= self.limit:
                retry = int(self.window - (now - hits[0])) + 1
                raise HTTPException(429, message, {"Retry-After": str(retry)})
            hits.append(now)

    def __call__(self, request: Request) -> None:
        key = request.client.host if request.client else "unknown"
        self.check(key, "Too many attempts. Please wait a minute.")


auth_limit = RateLimiter(limit=10, window=60)
chat_limit = RateLimiter(limit=5, window=10)
