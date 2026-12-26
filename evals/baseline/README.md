# Six first deliveries · A

2026-12-26. Six fresh Codex subagent sessions inherited the same parent model configuration. Each session saw one synthetic task with no additional design skill, had an eight-minute target, offline fixtures and the same Chromium path. The exact model build, token usage and monetary costs were unavailable. No second-turn changes or human acceptance votes were collected.

| Task | Operator-reported time or tool use | Reported exercise |
|---|---|---|
| orders | ~4 min | Filter, select PO-249, Escape, focus and scroll |
| journal | ~3 min 40 s | Simulated error, edit, retry, refresh |
| event | ~4 min 35 s | Capacity, total, cancel and confirmation |
| trend | ~3 min 50 s | Both measures, zero vs missing, keyboard and simulated touch |
| library | ~1 min 40 s | Navigation, filtering and keyboard |
| fix | 5 tool calls, time unknown | Original desktop comparison and mobile save |

The collector independently re-rendered all six final pages from frozen inputs in two fresh directories. Both runs produced identical per-case HTML and screenshot SHA-256 digests at 1280×720 and 390×844. All twelve initial views had zero page overflow and no recorded page errors. An earlier collection during ongoing work had inconsistent trend outputs and was discarded before freezing. No inference about aesthetics or human task success follows from these checks.

[Results](results.json) records the first completed capture, with capture time separate from task time. Environment for replay was Linux, Node 26.8.1, Playwright Core 1.66.1 and Chromium Headless Shell 147.0.7727.15, zh-CN, Asia/Shanghai, reduced motion. Fonts and browser builds can change pixels across hosts. The raw synthetic pages and PNGs are packaged separately from the skill. See the [protocol](../README.md) for replication.

The A group was collected first. Subsequent scoped B smoke tests do not constitute the full paired trial. Keep the same fixture hashes and separate user preferences from automated findings.
