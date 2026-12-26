# Chinese typography and dense content

Use actual localized strings. Translate the layout assumptions as well as the labels.

- Compare two records that share a long prefix and differ at the end. Keep the distinguishing part visible at decision time. A full name in a tooltip alone is inadequate on touch. Allow wrapping or surface a **known** distinguishing field. Never infer a legal entity by splitting a string.
- Test Chinese mixed with Latin, punctuation, dates, full-width brackets, units, a long unbroken identifier, an empty value and zero. Start with normal line breaking. Use targeted overflow wrapping for identifiers. Avoid breaking every word or forcing a whole toolbar to one line.
- Inspect actual line endings at narrow widths and with the fallback font. Check a short name in the narrowest detail column, including nested dialogs. Avoid a leading closing bracket, orphan unit or a two-character place name split awkwardly. Group just the short meaningful fragment when possible. Keep full copy available for selection.
- Align comparable values on a common edge, use tabular digits when supported and label precision, time range and currency. Do not assume a missing measurement equals zero. Mark missing segments in charts. Never rely on red and green alone to express direction or status.
- When an action repeats across rows, make the target identifiable with its row context, including to keyboard and assistive technology users. Preserve a meaningful heading order and visible focus.
- For writing and forms, respect IME composition. Do not submit on a candidate-confirmation Enter or overwrite text after a delayed response. Keep the draft through errors, distinguish temporary local state from remote persistence and avoid stealing the caret. Desktop emulation cannot prove real IME or virtual keyboard behavior.

## Example

“东屿精密传动设备制造有限公司嘉定分公司” and “东屿精密传动设备制造有限公司松江分公司” can collapse to the same prefix. With structured fields, lead with 嘉定分公司 or 松江分公司, retain the company on a quieter line and keep the exact full name in details. With only the raw strings, wrap them and inspect the actual breaks. Compare narrow and intermediate widths, not only desktop.
