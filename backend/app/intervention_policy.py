"""Decide when to suggest a nudge from timestamped classifier observations."""

from dataclasses import dataclass
from math import isfinite

ALIGNED = "aligned"
DISTRACTED = "potential_distraction"
UNCERTAIN = "uncertain"


@dataclass(frozen=True)
class Decision:
    """A policy decision, not a delivered notification."""
    kind: str  # "none", "first", or "repeat"
    reason: str


class InterventionPolicy:
    """Keep one instance per focus session, with times from a monotonic clock.

    Defaults assume periodic observations: require two confident off-task
    samples spanning at least four seconds. Notify only on a fresh observation,
    then wait at least 60, 120, and 240 seconds between repeats.
    """

    def __init__(self, *, confirmation_seconds=4.0, min_samples=2,
                 min_confidence=0.7, max_gap_seconds=120.0,
                 repeat_intervals=(60.0, 120.0, 240.0)):
        intervals = tuple(repeat_intervals)
        if not isfinite(confirmation_seconds) or confirmation_seconds < 0:
            raise ValueError("confirmation_seconds must be finite and non-negative")
        if type(min_samples) is not int or min_samples < 2:
            raise ValueError("min_samples must be an integer of at least two")
        if not isfinite(min_confidence) or not 0 <= min_confidence <= 1:
            raise ValueError("min_confidence must be between zero and one")
        if not isfinite(max_gap_seconds) or max_gap_seconds <= 0:
            raise ValueError("max_gap_seconds must be finite and positive")
        if not intervals or any(not isfinite(x) or x <= 0 for x in intervals):
            raise ValueError("repeat intervals must be finite and positive")
        self.confirmation_seconds = confirmation_seconds
        self.min_samples = min_samples
        self.min_confidence = min_confidence
        self.max_gap_seconds = max_gap_seconds
        self.repeat_intervals = intervals
        self.reset()

    def reset(self):
        """Clear evidence and timing, for a new goal or paused/ended session."""
        self._last_sample = None
        self._clear_episode()

    def _clear_episode(self):
        self._started_at = None
        self._sample_count = 0
        self._last_nudge = None
        self._repeat_index = 0

    def observe(self, *, at, alignment, confidence):
        """Evaluate a fresh classification at monotonic time 'at', in seconds."""
        if not isfinite(at) or at < 0:
            raise ValueError("at must be a finite, non-negative timestamp")
        if alignment not in (ALIGNED, DISTRACTED, UNCERTAIN):
            raise ValueError("unknown intent_alignment")
        if not isfinite(confidence) or not 0 <= confidence <= 1:
            raise ValueError("confidence must be between zero and one")
        if self._last_sample is not None:
            if at <= self._last_sample:
                raise ValueError("timestamps must strictly increase")
            if at - self._last_sample > self.max_gap_seconds:
                self._clear_episode()
        self._last_sample = at

        if alignment != DISTRACTED or confidence < self.min_confidence:
            self._clear_episode()
            return Decision("none", "no confident off-task evidence")

        if self._started_at is None:
            self._started_at = at
        self._sample_count += 1

        if self._last_nudge is None:
            if (self._sample_count < self.min_samples or
                    at - self._started_at < self.confirmation_seconds):
                return Decision("none", "waiting for sustained evidence")
            self._last_nudge = at
            return Decision("first", "sustained off-task evidence")

        interval = self.repeat_intervals[
            min(self._repeat_index, len(self.repeat_intervals) - 1)]
        if at - self._last_nudge < interval:
            return Decision("none", "repeat cooldown")
        self._last_nudge = at
        self._repeat_index += 1
        return Decision("repeat", "off-task evidence continues after cooldown")
