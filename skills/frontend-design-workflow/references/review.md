# Verify the first delivery

## Inspect before explaining

Look at the result without the design rationale. What is the first object, what can the user do, and which two items could be confused? At reduced scale check grouping and emphasis. At native scale check actual glyphs, baselines, number columns, asset crop, edges, button targets and empty space. Inspect a scroll position and the hardest overlay when applicable. Identify the weakest view and decide what to change there.

## Follow one real path

Use trusted fixtures or permitted local state. Capture comparable states with the same browser, fonts, theme, viewport and data. Include the main device, narrowest supported viewport and relevant breakpoints or zoom. Wait for fonts and essential content. Check motion separately if screenshots suppress it.

- Follow the main action, one failure or empty state, and a return. Check selected item, input preservation and scope of destructive actions. Do not trigger a real transaction for QA.
- Try Tab, Enter and Escape as appropriate. Check where focus goes when controls disappear. Verify readable status without color, contrast against actual surfaces, reduced motion and touch reach. Account for legitimate two-dimensional tables. Distinguish local scrolling from page overflow.
- Check bounding boxes and computed styles to explain a suspected issue. Treat screenshot diffs and automation as clues. A green script cannot decide whether the page looks mature or certify accessibility.
- If visual tools are absent, perform available source or DOM checks. Report exactly which views, interactions or assistive technologies remain unverified.

## Repair and close

For reviews report issue → affected task → precise evidence → smallest remedy → retest. If implementation is authorized, fix the most consequential in-scope issue, then recheck under the original conditions and a neighboring state. Avoid changing baselines to make tests pass. If iterations stop improving the result, revisit the assumption and report remaining blockers instead of cosmetic churn.

| Impact | Example | Response |
|---|---|---|
| P0 | Draft loss, wrong irreversible action or impossible main path | Block a pass and prioritize recovery |
| P1 | Indistinguishable choices, inaccessible essential control | Resolve or explicitly mark blocked |
| P2 | Noticeable local alignment or wrapping defect | Repair within scope and compare |
| P3 | Taste preference without a demonstrated task impact | Explain the trade-off, avoid unrequested restyling |

If a record is needed use [finding](../assets/finding.md). Keep raw traces and private fixtures out of shared deliverables.
