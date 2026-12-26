# Interaction and layout contracts

Specify what the user expects **before** implementing. Check the result by operating real controls. These are defaults for comparable task surfaces. A documented product convention, a different task or a layout without the same affordances can change the choice.

## Select, inspect, open

A persistent detail pane gives a list a selection model. Activating the ordinary row, including its title and blank space, updates the selection and inspector in place. Provide a visible, clearly named action to open the source. Avoid competing row and tiny-icon meanings. Use appropriate semantics and a keyboard path. If the inspector disappears at a breakpoint, keep a direct link or open an accessible sheet. Ensure a selected row is never styled as active while a different record is displayed.

Try two similar records and the already-selected row. Verify selection, preview identity, route and location before invoking Open. The primary action must use the selected record's current key. Check a long list after scrolling, Enter and Space where appropriate, one transition across the split breakpoint, then both return paths. A deliberate URL change that identifies the selection is fine when the list remains available.

## Shared tracks

Identify sections read as pairs. Prefer one responsive grid over separate vertical stacks. Match top edges, heading dividers, row bottoms, gaps and aligned outer columns. Carry a strong vertical split through the next section when it serves the same hierarchy. Avoid pushing captions away from their headings just to fill a taller card. Use real content, including unequal lengths, loading, errors, empty data and an odd last row. Do not hard-code equal heights that clip text.

Scroll past the initial viewport and inspect the last controls. Compare a wide display, a laptop, breakpoint neighbors and a narrow phone. On a phone choose a meaningful reading order. Independent feeds can remain different heights.

## Filter bars

Count every field, date affordance, reset and conditional command. When they fit, keep the row aligned. When they do not, design two useful rows or an accessible disclosure. Check the actual **container** including sidebar, padding and zoom. Avoid a short tail with a date and reset below otherwise flexible controls.

For a compact filter, a short field-specific hint in the empty date control can replace a repeated external caption. Keep a persistent accessible name, an understandable populated state, and a clear path back to the unfiltered state. In forms keep visible labels. Test empty, filled, reset, keyboard date input, a long selection and a collapsed phone filter with active criteria. After keyboard confirmation immediately press Reset. Check the control, results and route again after deferred blur handlers and network responses settle.

## Small groups inside a larger layout

Inspect the tightest **working container**. A picker inside a dialog may have half the width of the same list on the page. Check the first selectable row, full distinguishing text and the last action before scrolling. On narrow screens, try a stacked label/value layout or fewer fields with reachable details. A page can have no overflow while a short ID wraps into five lines. Keep complete values and test copy and selection.

Read a small label with its control, for example a page size or a unit. Group and size them together before distributing remaining space across the toolbar. Check the gap with the shortest and longest value, including below the fold. For numeric columns compare the actual header and digits, since the boxes can align while the text does not. Preserve meaningful precision, units, missing values and zeros. Only suppress trailing zeros where the domain permits.

## Peer actions

Match affordance, height, alignment, horizontal padding, typography, border and focus treatment for commands with equivalent emphasis. Use the right element for each behavior. An in-page dialog opener can be a button next to a real navigation link. A primary decision, destructive command or inline prose link may intentionally differ. Never infer hierarchy from the HTML tag.

For actions inside tables or panels, [test the visible control before scrolling, then the actual result](recovery.md#action-visibility-and-loading). For repeatable checks use the [optional probes](tools.md). Follow one example through selection, inspection, open, close, filter and reset. Inspect siblings sharing the same component. Record an intentional exception with the reason and the user-visible result.
