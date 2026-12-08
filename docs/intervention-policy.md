# IntentGuard intervention policy

This independent Python module accepts the backend's existing `intent_alignment`
and `confidence` fields. It decides whether a fresh observation warrants a nudge.
It does not capture screens, call Gemini, change the database, deliver
notifications, or change the monitoring loop.

## Why use two observations?

The monitoring service defaults to one capture about every 60 seconds, plus
processing time. A four-second confirmation window cannot be observed reliably
at that interval. The policy requires at least two confident off-task samples
and a minimum elapsed time. With samples at 0s and 60s, the first decision is
at 60s, not 4s. Tune the gap limits against the actual collection interval.

An aligned, uncertain or low-confidence observation ends the episode. If the
gap between observations exceeds the configured limit, the next sample starts
a fresh episode. Repeats are considered only when a new observation arrives:
the default minimum gaps are 60, 120 and then 240 seconds, capped at 240.

## Run the tests

From the project root in Windows PowerShell:

```powershell
Set-Location backend
python -m unittest discover -s tests -p "test_intervention_policy.py" -v
Set-Location ..
```

No external packages, credentials or live screenshots are needed for the tests.

## Integration boundary

When the team approves integration, create a policy per running focus session.
Pass each new result with a monotonic timestamp, for example:
`policy.observe(at=time.monotonic(), alignment=analysis["intent_alignment"], confidence=analysis["confidence"])`.
Reset the policy when a session pauses, ends, or gets a new goal. The caller
may display an opt-in notification for a `first` or `repeat` decision. Verify
the complete UI flow and missing-result behavior before enabling this for users.
