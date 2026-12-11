from fastapi import Request
from core.exceptions import RateLimitExceeded
from datetime import datetime, timedelta
import asyncio

# In-memory rate limiter fallback for Phase 1. 
# Production should use Redis.
class RateLimiter:
    def __init__(self, limit: int = 5, window_minutes: int = 15):
        self.limit = limit
        self.window_minutes = window_minutes
        self.attempts = {}
        self.lock = asyncio.Lock()

    async def check_rate_limit(self, request: Request):
        forwarded_for = request.headers.get("x-forwarded-for")
        if forwarded_for:
            client_ip = forwarded_for.split(",")[0].strip()
        elif request.client:
            client_ip = request.client.host
        else:
            client_ip = "unknown"
        now = datetime.utcnow()

        async with self.lock:
            if client_ip not in self.attempts:
                self.attempts[client_ip] = []
            
            # Filter attempts within the time window
            valid_attempts = [
                attempt for attempt in self.attempts[client_ip]
                if now - attempt < timedelta(minutes=self.window_minutes)
            ]
            self.attempts[client_ip] = valid_attempts

            if len(valid_attempts) >= self.limit:
                raise RateLimitExceeded("Too many attempts. Please try again later.")
            
            self.attempts[client_ip].append(now)

rate_limiter = RateLimiter()
