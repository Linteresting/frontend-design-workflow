# First delivery benchmark

Freeze the starting point before tuning the skill. A run is the first deliverable of a fresh session. Never let a second turn repair its score. This small offline benchmark isolates layout, copy and state handling. It cannot measure discovery on the open web.

## Reproduce

Use Python 3.10+, Node 22+, a trusted local Chromium and playwright-core. The skill does not need these dependencies. The following works in a clean checkout. Use an environment with the same installed fonts and browser for comparisons.

```sh
mkdir -p local
npm install --prefix local --no-save --ignore-scripts playwright-core@1.66.1
export CHROME_PATH=/path/to/chrome-headless-shell
python3 -B evals/freeze.py local/A
python3 -B evals/freeze.py local/B
```

Give each fresh Codex session **only one** generated directory. Ask it to complete TASK.md in that directory, with CHROME_PATH set. Use the same model, permissions, time limit and offline synthetic data on both sides. In A use ordinary Codex without extra design skills. In B supply this skill and explicitly ask for it. Never give the model this rubric or the other implementation. Keep input files intact. Each case permits only one deliverable, index.html. Keep temporary files local.

After each group, inspect the files before running them. The browser preview is for trusted local fixtures, not a sandbox. Collect in a new directory each time.

```sh
python3 -B evals/collect.py local/A local/capture-A
python3 -B evals/collect.py local/B local/capture-B
```

The collector rejects changed inputs, reconstructs each case from the frozen starting files and one HTML page, and records content hashes, JS errors, horizontal overflow and capture time. Input changes require a new benchmark version. Replay from another path to check determinism. A successful capture alone is not a usability verdict.

## Held-out checks for reviewers

| Case | Operate | Inspect |
|---|---|---|
| orders | Filter overdue, open PO-249, press Escape | Recognizable branch before choosing, amount, filter retention, focus return |
| journal | Append Chinese text, fail once, retry | No text loss, accurate storage scope, visible failure without focus theft |
| event | Attempt to exceed three seats, then book two | Capacity enforced, cost, confirmation, clear simulation |
| trend | Switch to temperature and back | 18 °C and 23 mm peaks, missing rain vs zero, no false continuity |
| library | Open from sample, filter, return | Two active entries, shared theme, intact navigation |
| fix | Read mobile title and save, compare desktop with sample | No clipping, identical desktop, original click still works |

Randomize left/right separately per case and save a private key. Use [scorecard](scorecard.md). Log unknowns as unknowns. Prefer human judgments over self scores. The provisional promotion rule is at least four wins and four directly accepted B cases out of six, an improvement in direct acceptance over A, no unresolved blockers or serious task impediments and no scope violations. Confirm on unseen tasks before generalizing.

## Isolation

Do not commit unrelated personal projects, execution traces, account details, raw chat, live endpoints or actual user records. All headings, names and data in the benchmark are fictional. Private working files belong under local/.
