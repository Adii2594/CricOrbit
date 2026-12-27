"""Wakes connected sockets when there is something new to send."""
import asyncio
from collections import defaultdict, deque


class Hub:
    def __init__(self) -> None:
        self.listeners: defaultdict[str, set] = defaultdict(set)
        self.updates: deque = deque(maxlen=50)  # (number, match_id, seq, text)
        self.count = 0

    def subscribe(self, match_id: str) -> asyncio.Event:
        wake = asyncio.Event()
        self.listeners[match_id].add((wake, asyncio.get_running_loop()))
        wake.entry = (wake, asyncio.get_running_loop())
        return wake

    def unsubscribe(self, match_id: str, wake: asyncio.Event) -> None:
        self.listeners[match_id].discard(wake.entry)

    def notify(self, match_id: str) -> None:
        # Safe from any thread, and never waits on a client.
        for wake, loop in list(self.listeners.get(match_id, ())):
            if not loop.is_closed():
                loop.call_soon_threadsafe(wake.set)

    def publish_commentary(self, match_id: str, seq: int, text: str) -> None:
        self.count += 1
        self.updates.append((self.count, match_id, seq, text))
        self.notify(match_id)


hub = Hub()
