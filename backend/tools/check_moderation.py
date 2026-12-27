"""Calls the real Gemini API with your key: python -m tools.check_moderation"""
from app.ai.moderation import ModerationUnavailable, ask_gemini

for text in ["Great shot!", "You are a worthless fool and nobody wants you here"]:
    try:
        print("ALLOW" if ask_gemini(text) else "BLOCK", "-", text)
    except ModerationUnavailable as exc:
        print("AI NOT WORKING:", exc)
        break
