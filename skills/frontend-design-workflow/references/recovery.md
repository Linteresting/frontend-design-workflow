# What must survive this action?

Use the relevant section before wiring an editor, filter, list return or lazy page. Start from a failure someone could make during ordinary work. Specify the intended record, operation, visible result, saved result and what must be discarded. Reuse the checks in review. A beautiful empty form or a successful first save tells little about recovery.

Use synthetic records and an isolated store. Simulate failures only in a controlled test client. A request to critique or an instruction to use this skill grants no additional write access. If only screenshots are available, describe what still needs an interaction test.

## Concurrent edits

1. Open the same revision twice. A changes one value and saves. B changes an unrelated note and tries to save. Follow the actual recovery button all the way through a **second save and independent readback**. A warning on the first attempt proves only that the first write was stopped.
2. For a merge, compare each editable field in the original snapshot, local input and latest record. Keep the latest value where the user made no change. Keep a local edit when the remote field did not change. Accept equal edits. If both sides changed the same field differently, show the original and both alternatives with units and require an explicit choice. Make discarding a draft distinct from combining edits.
3. Match line items by stable key, even when sorted differently. Handle deletion versus editing as a conflict. Treat coupled fields, such as a unit and its quantity, as one decision when mixing them is invalid. Recompute affected totals. Recheck eligibility and version on write. A locked or replaced record may require copying the draft to a safe place and starting again.
4. Keep save, finalize, file upload with implicit save and keyboard shortcuts consistent while unresolved. Test one more change after review. Keep version checks on the server. A product with exclusive editing can demonstrate that the second writer is blocked and their input is recoverable.

The optional [concurrent edit check](tools.md#check-a-saved-merge) compares flat test projections. Validate permission changes, line membership and derived results separately.

## Draft boundaries and dismissal

Define the lifetime by editor instance, record and operation. Use a distinct synthetic marker for each abandoned action. Try the following transitions.

| Transition | Inspect after the transition |
|---|---|
| Fill A, cancel, start B on the same object | Prior note, reason, attachments, hidden permissions and validation errors are absent. Check B's request and what the next authorized reader sees. |
| Fill a new record, cancel, reopen for a different parent | Defaults and any manual-override flag are fresh. A manually edited title can still survive a parent change inside the same deliberate edit. |
| Submit and receive a validation error | The same attempt retains input. Cancel ends it. Explicit duplication or saved drafts should be labeled and recoverable. |
| Edit a drawer, then try Escape, close icon, backdrop, keyboard Back and in-product navigation separately | A dirty editor offers a safe way to continue or discard. A disabled backdrop may stay inert. Continuing preserves field values and useful focus. Reopening after discard reads the last saved state. A clean close needs no extra confirmation. |

Send only the fields belonging to the selected operation. When dismissal happens during a save, prevent an old response from closing or updating a newer editor.

## Filter truth and return paths

- **Applied scope.** Apply filter A. Type B and activate Export or a bulk command before pressing Enter, then during refresh. Synchronize the command with the new result, or disable it and explain what is pending. Compare stable row keys in the downloaded file or preview with the applied scope, including another page. Equal counts can conceal a swap. Keep the original scope and schema with an in-flight export.
- **Reason for a match.** Filter a parent by a later child date or a secondary field. Show the matching child and value in the collapsed result. Keep summary context when it matters. Clear the filter to recover the ordinary summary.
- **Origin.** Follow a standard row, quick resume and a related-record drawer. Step next, close, open the source, use both the visible return and browser Back. Preserve applied filters, ordering, page or loaded count, selection, scroll anchor and useful focus. Restore the origin through intermediate URL updates. A fresh shared link must not invent a return path. Scope memory to the signed-in user.
- **Keyboard.** Open an overlay, move to the last or first page so the active control becomes disabled, then press Escape once. Move focus to a surviving in-panel target before disabling or replacing the trigger. Return focus to the opener on dismissal. An inner picker may consume the first Escape while it is open.

## Action visibility and loading

For mobile emulation, check the viewport declaration and compare the layout viewport with the intended device width in CSS pixels. A desktop layout scaled down on a phone can hide failures.

Measure the actual content width with rails open and folded, at both sides of the layout switch and one intermediate width. Measure before focus or automation can scroll a hidden control into view. Compare visible and total width inside clipping ancestors, check the pointer target and then operate the command. Try a long label and filtered results. Shift space from secondary columns, wrap meaningful text or reflow locally. Keep critical actions and the identity they act on together. Preserve intentional horizontal comparison and a discoverable scroll affordance for genuine matrices.

On a cold navigation, hold the destination module pending, then separately fail its load and its data read. Observe the address, old actions, transition feedback, local-language recovery and the final record. Avoid stale writes, technical error dumps and automatic replay of uncertain mutations. Retry a safe read independently. Preserve drafts or confirm departure before a page reload. Report simulated interruptions separately from observed outages.

For reusable evidence see [the casebook](cases.md). Record width, state, actual outcome and a passing control. Keep private identifiers and input values out of shared lessons.
