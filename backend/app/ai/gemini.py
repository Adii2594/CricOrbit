"""Small Gemini text client. Returns None whenever the AI cannot answer."""
import json
import logging

import httpx

from app.core.config import settings

logger = logging.getLogger("uvicorn.error")


def generate(instruction: str, data: dict, timeout: float = 6) -> str | None:
    if not settings.gemini_api_key:
        return None
    try:
        response = httpx.post(
            "https://generativelanguage.googleapis.com/v1beta/models/"
            f"{settings.gemini_model}:generateContent",
            headers={"x-goog-api-key": settings.gemini_api_key},
            json={
                "systemInstruction": {"parts": [{"text": instruction}]},
                "contents": [{"role": "user", "parts": [{"text": json.dumps(data)}]}],
            },
            timeout=timeout,
        )
        response.raise_for_status()
        return response.json()["candidates"][0]["content"]["parts"][0]["text"].strip() or None
    except (httpx.HTTPError, KeyError, IndexError, TypeError, ValueError) as exc:
        logger.warning("Gemini unavailable: %s", type(exc).__name__)
        return None
