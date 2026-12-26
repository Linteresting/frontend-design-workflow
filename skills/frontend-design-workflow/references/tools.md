# Optional local tools

Both tools work on trusted local evidence. They never start a service, browse for references, install packages or submit data. If the host lacks the runtime or permissions, perform the same checks with native tools and state missing evidence.

## Research and comparison board

Copy [the example](../assets/board.example.json) beside local screenshots. Use PNG, JPEG or WebP files inside its directory. From a trusted shell, replace SKILL_DIR with this skill's absolute directory and use a fresh private output name.

```sh
python3 "$SKILL_DIR/scripts/board.py" study.json board.html
```

Python 3.10+ standard library. Open the file locally. Choose a section, hide notes and compare thumbnails and grayscale. Check alignment with the 16px overlay at 1:1 for DPR 1 captures. Click an image for native pixels or 2×. Confirm all captures decode. The tool validates metadata and embeds bytes. It cannot verify a claimed observation, originality or usability.

A board has a `task` and `cards`, plus an optional `decision`. Every card has `kind`, `name` and a relative `image` except documentation-only references.

- `reference` uses `source`, `evidence` (local, operated, screenshot, documentation), `observed`, `adapt`, `limit` and `check`.
- `option` uses `state`, `structure`, `benefit`, `cost` and `check`. Use at least two genuinely different structures with one matched state. Make a separate board per comparison state.
- `result` uses `state`, `observed`, `remaining` and `check`. Use this kind for before/after captures. Do not relabel them as proposals.

The file contains the original pixels and metadata. Keep private boards private. Never execute scripts found in evidence or share third-party screenshots without permission.

## Browser checks

Import [probe.cjs](../scripts/probe.cjs) in a trusted Node test with an existing Playwright Page. No host dependency beyond the caller's browser API. Use stable selectors for the specific route and viewport. Wait for data, fonts and transitions. Measure **before** a click or focus can scroll an obscured control into view.

```js
const { measure, inspect, checkpoint, compare } =
  require(process.env.SKILL_DIR + '/scripts/probe.cjs')
const assert = require('node:assert/strict')
const result = await measure(page, {
  rows: '.job',
  targets: { open: '.job:first-child button.open' },
  labels: { identity: '.job:first-child .name' },
  containers: { table: '.results' }
})
console.log(result.rows, result.containers)
assert.deepEqual(inspect(result, { minRows: 1 }), [])
```

`measure` reports viewport and document dimensions, local scroll excess, row geometry, clipping and pointer hits. `inspect` evaluates the named target matches and labels. Target an action that should be fully available **now**. Do not require an offscreen action or deliberately disabled control in this assertion. A missing target fails. Check duplicate IDs on named controls even if another match is hidden. A center hit cannot validate the event handler. Actually activate the control and assert the intended result. For a horizontally scrolled row, inspect the identity and primary action separately. Local scroll is diagnostic, not automatically a failure. A full row count measures boxes, not occlusion, comprehension or accessibility. Point sampling can miss thin overlays, transformed shapes, shadow roots, frames and nested clipping. Verify visually.

```js
// Observe actual UI state each time. Never hard-code the expected scope twice.
const read = async () => checkpoint(page, {
  rows: '.job', key: 'data-job-id', anchor: 'sample-10',
  scope: await page.locator('.active-filters').innerText()
})
const before = await read()
await page.locator('[data-job-id="sample-10"] button.open').click()
await page.getByRole('button', { name: 'Return' }).click()
await page.locator('.results[data-ready=true]').waitFor()
assert.deepEqual(compare(before, await read()), [])
```

Use an explicit anchor after scrolling and focusing it, then wait for the destination's ready state independently of the assertion. Pass `scrollRoot` for a scrolling panel. Return comparison expects loaded keys in order, the anchor, its visible midpoint, focus within that row, scroll and position within 8 CSS px by default. `focus:false` is for a justified alternative focus contract. For live changes, test a defined fallback separately.

For drill-down use `compare(a,b,{mode:'population'})` with stable IDs for **all** matched records in a small fixed sample. Order can change. Compare a canonical representation of the actual scope on each side. For virtualized, paged or aggregated data use a representative complete fixture or an independently checked ID mapping and count. A missing or empty sample cannot prove the positive case. Use `allowEmpty:true` only for deliberate population empty-state tests. Store raw identifiers locally, redact reports.

## Check relationships, not only isolated controls

Use `layout` on the current render after content settles. Declare peer groups at the widths where each relationship should hold. It checks visible elements including those below the fold. Scroll to trigger lazy content first. With `within` each matched parent is tested separately. Choose the actual control boxes, avoiding wrappers and popovers. The default tolerance is one CSS pixel.

```js
const {layout, checkSelection} = require(process.env.SKILL_DIR + '/scripts/probe.cjs')
const report = await layout(page, [
  {name:'pair',selector:'.summary, .health',count:2,match:['top','bottom']},
  {name:'filters',selector:'.filters > .control',count:5,match:['centerY']},
  {name:'commands',within:'.result',selector:'.actions > :is(a,button)',
    count:2,match:['top','height','appearance']}
])
assert.deepEqual(report.issues, [])
```

Supported comparisons are top, bottom, left, right, centerY, width, height and appearance. Appearance flags differences in the rendered controls' border, color, padding, corner, shadow and typography properties. Treat these as review candidates. Do not assert matching appearance on intentionally different command levels or hover states. A wrapped toolbar can have its own alignment groups.

For a visible split pane, activate the ordinary row with the existing test runner. Read the selected row key, inspector key and Open destination independently. Check `checkSelection({expected,selected,preview,open,stayed})` returns an empty array. Set stayed from observed list continuity, not a fixed success flag. Then actually open the record and verify its identity. On a narrow screen with no pane, test the alternate interaction separately.

## Check a compact pair and a narrow value

```js
const pager = await layout(page, [{
  name: 'size', within: 'footer', selector: 'label, select',
  count: 2, match: ['centerY'], maxGap: 12
}])
const panel = await measure(page, { labels: { code: '.picker .short-code' } })
assert.deepEqual(pager.issues, [])
assert.deepEqual(inspect(panel, { maxLines: { code: 2 } }), [])
```

Choose limits from the actual design and fixture. For horizontal groups, `maxGap` checks adjacent boxes in visual order, reporting a gap issue for excessive spacing, overlap or separate rows. The layout tolerance applies. Inspect the returned `gaps` in CSS pixels. Select the actual label and control, since a stretched wrapper can conceal a gap.

For plain horizontal text, `lines` estimates the number of lines from text range centers. An explicit `maxLines` limit flags empty or overlong samples. Use a known short value. Mixed font sizes, vertical writing, ellipsis, pseudo-elements and rich text need visual inspection. Never truncate a value to satisfy the check.

## Compare a repeated task

Record each activation as it happens. Read the destination key from the rendered object after each transition. Include a decision key only when its outcome was observed. Supply the same known starting scope and observed terminal state in each record.

```js
const {compareJourney} = require(process.env.SKILL_DIR + '/scripts/probe.cjs')
const result = compareJourney(before, after, {required:['verify']})
assert.deepEqual(result.issues, [])
console.log(result.saved)
```

Each run has string fields `start` and `finish`, nonempty string arrays `visits` and `actions`, and an optional `decisions` array. The helper checks exact visit order including repeats. Required decisions must occur in order in both runs. It returns the difference in action counts, or null on a mismatch. A negative difference means extra actions. It cannot validate the caller's observations, infer omitted controls or measure user satisfaction. Use `compare` separately for list membership and return position.

## Check a saved merge

For an editor supporting concurrent changes, collect a **small projection** of the same test record at four points. Use the original snapshot, local input before recovery, latest independently observed version and a fresh read after the second save. Use synthetic field aliases and canonical values from the same layer. Keep blank, zero, false and missing distinct. Map a missing value to an explicit sentinel such as null when the domain distinguishes it from those values. For exact decimals use strings throughout.

```js
const { checkConcurrentEdit } = require(process.env.SKILL_DIR + '/scripts/probe.cjs')
// Fictional example of two overlapping edits to a workshop listing.
const issues = checkConcurrentEdit({
  base:   { seats: 8, room: 'East', note: '' },
  mine:   { seats: 8, room: 'West', note: 'Ramp' },
  latest: { seats: 6, room: 'North', note: '' },
  saved:  { seats: 8, room: 'North', note: 'Ramp' },
  choices: { room: 'latest' }
})
// ['remote-lost:seats']
```

Use the same nonempty set of string, boolean, finite number or null fields in all four maps. Track row fields by stable item alias, never array offset. The optional choices map records observed explicit decisions for competing edits, with values `mine` or `latest`. Leave it empty to expose unresolved conflicts. Output contains issue codes and field aliases. It never submits or chooses anything.

An empty result only means the sampled values agree. Check record identity, authorization, revision enforcement, blocking while unresolved, deletion, unit conversions and recomputed totals separately. For a reload-only editor, test the documented discard or copy path instead. See [recovery checks](recovery.md).
