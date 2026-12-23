import logging
import os
import threading
import time
from collections import defaultdict, deque
from typing import Deque, Dict, Optional, Tuple

logger = logging.getLogger("talenta.rate_limiter")


def _init_redis_client():
    redis_url = os.getenv("REDIS_URL", "").strip()
    if not redis_url:
        return None
    try:
        import importlib

        redis_mod = importlib.import_module("redis")
        client = redis_mod.Redis.from_url(redis_url, decode_responses=True, socket_connect_timeout=2)
        client.ping()
        logger.info("Rate limiter aktif menggunakan Redis terdistribusi.")
        return client
    except Exception as exc:
        logger.warning("REDIS_URL diatur tetapi Redis tidak dapat diakses (%s); fallback ke in-memory.", exc)
        return None


class HybridLoginRateLimiter:
    """Sliding-window login rate limiter: menggunakan Redis jika REDIS_URL tersedia, fallback ke in-memory."""

    def __init__(self, max_failures: int = 5, max_ip_failures: int = 20, window_seconds: int = 60):
        self.max_failures = max_failures
        self.max_ip_failures = max_ip_failures
        self.window_seconds = window_seconds
        self._lock = threading.Lock()
        self._failures: Dict[Tuple[str, str], Deque[float]] = defaultdict(deque)
        self._ip_failures: Dict[str, Deque[float]] = defaultdict(deque)
        self._redis = _init_redis_client()

    @property
    def backend_name(self) -> str:
        return "redis" if self._redis is not None else "in-memory"

    def _prune(self, bucket: Deque[float], now: float) -> None:
        cutoff = now - self.window_seconds
        while bucket and bucket[0] < cutoff:
            bucket.popleft()

    def check_allowed(self, client_ip: str, email_key: str) -> Optional[int]:
        if self._redis is not None:
            try:
                pair_k = f"rl:login:pair:{client_ip}:{email_key}"
                ip_k = f"rl:login:ip:{client_ip}"
                pair_cnt = int(self._redis.get(pair_k) or 0)
                if pair_cnt >= self.max_failures:
                    return max(1, int(self._redis.ttl(pair_k) or self.window_seconds))
                ip_cnt = int(self._redis.get(ip_k) or 0)
                if ip_cnt >= self.max_ip_failures:
                    return max(1, int(self._redis.ttl(ip_k) or self.window_seconds))
                return None
            except Exception:
                pass

        now = time.monotonic()
        pair_key = (client_ip, email_key)
        with self._lock:
            pair_bucket = self._failures[pair_key]
            self._prune(pair_bucket, now)
            if len(pair_bucket) >= self.max_failures:
                return max(1, int(self.window_seconds - (now - pair_bucket[0])))

            ip_bucket = self._ip_failures[client_ip]
            self._prune(ip_bucket, now)
            if len(ip_bucket) >= self.max_ip_failures:
                return max(1, int(self.window_seconds - (now - ip_bucket[0])))
            return None

    def record_failure(self, client_ip: str, email_key: str) -> None:
        if self._redis is not None:
            try:
                pipe = self._redis.pipeline()
                pair_k = f"rl:login:pair:{client_ip}:{email_key}"
                ip_k = f"rl:login:ip:{client_ip}"
                pipe.incr(pair_k)
                pipe.expire(pair_k, self.window_seconds)
                pipe.incr(ip_k)
                pipe.expire(ip_k, self.window_seconds)
                pipe.execute()
                return
            except Exception:
                pass

        now = time.monotonic()
        pair_key = (client_ip, email_key)
        with self._lock:
            self._failures[pair_key].append(now)
            self._ip_failures[client_ip].append(now)

    def reset(self, client_ip: str, email_key: str) -> None:
        if self._redis is not None:
            try:
                self._redis.delete(f"rl:login:pair:{client_ip}:{email_key}")
            except Exception:
                pass
        with self._lock:
            self._failures.pop((client_ip, email_key), None)


class HybridIPActionRateLimiter:
    """Sliding-window rate limiter berbasis IP: mendukung Redis jika tersedia, fallback ke in-memory."""

    def __init__(self, max_requests: int = 10, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._lock = threading.Lock()
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)
        self._redis = _init_redis_client()

    def _prune(self, bucket: Deque[float], now: float) -> None:
        cutoff = now - self.window_seconds
        while bucket and bucket[0] < cutoff:
            bucket.popleft()

    def consume(self, client_ip: str) -> Optional[int]:
        if self._redis is not None:
            try:
                key = f"rl:ip:{client_ip}"
                cnt = int(self._redis.incr(key))
                if cnt == 1:
                    self._redis.expire(key, self.window_seconds)
                if cnt > self.max_requests:
                    return max(1, int(self._redis.ttl(key) or self.window_seconds))
                return None
            except Exception:
                pass

        now = time.monotonic()
        with self._lock:
            bucket = self._hits[client_ip]
            self._prune(bucket, now)
            if len(bucket) >= self.max_requests:
                return max(1, int(self.window_seconds - (now - bucket[0])))
            bucket.append(now)
            return None
