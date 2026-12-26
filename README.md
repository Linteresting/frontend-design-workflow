# Frontend Design Workflow

**Design a working first release around the decision the user needs to make.** A portable [Agent Skill](https://agentskills.io/specification) for web UI, Chinese typography, visual review and responsive fixes. MIT licensed. No bundled runtime, API key, telemetry or mandatory design service.

[简体中文](README.zh-CN.md) · [Read the skill](skills/frontend-design-workflow/SKILL.md) · [Evaluation protocol](evals/README.md)

**v0.2.4** · [Validation and limits](evals/v0.2.4.md) · [Offline example board](https://github.com/Linteresting/frontend-design-workflow/releases/download/v0.2.0/design-study.html) · [Previous pilot](evals/v0.1.0.md)

### New in this version

[Design and test recovery](skills/frontend-design-workflow/references/recovery.md). Reopen a form for a different action, follow a conflict through the second save, and check the file an export actually produced. Test alternate return paths, controls behind a rail, keyboard focus at page boundaries and failed page loads.

The [27 searchable cases](skills/frontend-design-workflow/references/cases.md) include seven new failure patterns. The optional concurrent edit check compares selected values from four synthetic snapshots, without touching an application.

### Other capabilities

[Review repeated tasks](skills/frontend-design-workflow/references/efficiency.md) by identifying redundant instructions, checking what fits before scrolling and comparing the actual sequence of records and decisions. Verify which items a person can act on after applying their filters.

Study real screens with traceable observations. Compare structurally different samples with the same content. Choose from [11 page patterns](skills/frontend-design-workflow/references/patterns.md) and verify the weakest state.

Optional [local tools](skills/frontend-design-workflow/references/tools.md) generate an offline inspection board from your captures, or measure reachability and return context inside an existing Playwright test. Look up failures in a [searchable casebook](skills/frontend-design-workflow/references/cases.md). No service, bundled browser, analytics or account required. All steps have a manual path.

## Install in a project

```sh
npx skills add Linteresting/frontend-design-workflow --skill frontend-design-workflow -a codex
```

Replace `codex` with `claude-code`, `cursor` or `hermes-agent` for the corresponding CLI target. The [skills CLI](https://skills.sh/docs/cli) has its own installation telemetry. Set `DISABLE_TELEMETRY=1` to opt out. For manual installation copy [the complete skill folder](skills/frontend-design-workflow) into a supported skills directory, e.g. `.agents/skills/` for Codex or `.claude/skills/` for Claude Code. Keep the references and assets together. Use one installation method per project. Remove only this folder or its installer-managed link to uninstall.

## Try it

In Codex, invoke the skill explicitly. Use your host's native invocation elsewhere.

> $frontend-design-workflow Build a reading queue. Make it easy to resume the right book when titles are similar. Check the narrow layout and the return from a detail view.

> $frontend-design-workflow Review this screenshot without editing. Rank the visible issues and explain what you cannot verify.

> $frontend-design-workflow Fix the clipped mobile action. Preserve desktop appearance and behavior.

## How it works

- Choose a route for new work, extensions, approved references, local repairs, planning or read-only critique.
- Inspect strong examples when appropriate. Name a transferable design choice, its limit and a way to disprove it.
- Implement one meaningful path with realistic content. Inspect its weakest state, repair and retest before expanding.
- Keep existing components and brand decisions in their own projects. Report what was actually observed.

Browser and visual tools belong to the host. Without them the skill requests narrower evidence and marks gaps. No cross-agent quality guarantee. The design process and helpers can be used separately. See [benchmarks](evals/README.md) for the scope and [research notes](docs/01-research.md) for design influences.

## Contributing

Share the smallest **synthetic** failing case, device size, expected behavior and observed evidence. Test a contrasting case to guard against overfitting. Please keep private screenshots, tokens, logs and user data out of issues. Run `python3 tools/check.py` before submitting changes.
