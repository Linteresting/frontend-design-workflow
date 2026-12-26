"use strict";
// Bring your own trusted Playwright Page. No navigation, clicks, I/O or installs.
function selector(value) {
  if (typeof value !== "string" || !value.trim())
    throw new TypeError("Expected a nonempty CSS selector");
  return value;
}

async function measure(
  page,
  { rows, targets = {}, labels = {}, containers = {} } = {},
) {
  for (const group of [targets, labels, containers]) {
    if (!group || typeof group !== "object" || Array.isArray(group))
      throw new TypeError("Expected a named selector map");
    Object.values(group).forEach(selector);
  }
  if (rows !== undefined) selector(rows);
  return page.evaluate(
    ({ rows, targets, labels, containers }) => {
      const doc = document.documentElement;
      const w = doc.clientWidth,
        h = doc.clientHeight;
      const round = (n) => Math.round(n * 10) / 10;
      const visible = (el) => {
        if (
          !el.getClientRects().length ||
          getComputedStyle(el).visibility !== "visible"
        )
          return false;
        for (let p = el; p; p = p.parentElement)
          if (+getComputedStyle(p).opacity === 0) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };
      function bounds(el) {
        const r = el.getBoundingClientRect();
        let left = Math.max(0, r.left),
          right = Math.min(w, r.right),
          top = Math.max(0, r.top),
          bottom = Math.min(h, r.bottom);
        for (let p = el.parentElement; p && p !== doc; p = p.parentElement) {
          const s = getComputedStyle(p),
            b = p.getBoundingClientRect();
          if (s.overflowX !== "visible") {
            left = Math.max(left, b.left + p.clientLeft);
            right = Math.min(right, b.left + p.clientLeft + p.clientWidth);
          }
          if (s.overflowY !== "visible") {
            top = Math.max(top, b.top + p.clientTop);
            bottom = Math.min(bottom, b.top + p.clientTop + p.clientHeight);
          }
        }
        const width = Math.max(0, right - left),
          height = Math.max(0, bottom - top);
        return {
          x: round(r.x),
          y: round(r.y),
          width: round(r.width),
          height: round(r.height),
          visibleWidth: round(width),
          visibleHeight: round(height),
          aboveOrBelow: r.bottom <= 0 || r.top >= h,
          clippedX: width < r.width - 1,
          clippedY: height < r.height - 1,
        };
      }
      const identifiers = new Map();
      for (const { id } of document.querySelectorAll("[id]")) {
        if (id) identifiers.set(id, (identifiers.get(id) || 0) + 1);
      }
      function target(el) {
        const b = bounds(el),
          r = el.getBoundingClientRect();
        const points = [
          [0.5, 0.5],
          [0.15, 0.5],
          [0.85, 0.5],
          [0.5, 0.2],
          [0.5, 0.8],
        ];
        const hits = points.map(([x, y]) =>
          el.contains(
            document.elementFromPoint(
              r.left + x * r.width,
              r.top + y * r.height,
            ),
          ),
        );
        const disabled =
          el.matches(":disabled") ||
          !!el.closest('[inert],[aria-disabled="true"]');
        return {
          ...b,
          disabled,
          duplicateId: !!el.id && identifiers.get(el.id) > 1,
          centerHit: hits[0],
          hits: hits.filter(Boolean).length,
          fullyHit:
            !disabled && !b.clippedX && !b.clippedY && hits.every(Boolean),
        };
      }
      const matches = (q) =>
        Array.from(document.querySelectorAll(q)).filter(visible);
      const groups = (mapping, fn) =>
        Object.fromEntries(
          Object.entries(mapping).map(([key, q]) => [key, matches(q).map(fn)]),
        );
      const boxes = rows ? matches(rows).map(bounds) : [];
      // Plain horizontal labels only. Count rows without returning any text.
      function textLines(el) {
        const range = document.createRange();
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const centers = [];
        while (walker.nextNode()) {
          const node = walker.currentNode;
          if (!node.textContent.trim() || !visible(node.parentElement))
            continue;
          range.selectNodeContents(node);
          for (const r of range.getClientRects()) {
            if (r.width && r.height) centers.push(r.top + r.height / 2);
          }
        }
        centers.sort((a, b) => a - b);
        return centers.filter((v, i) => i === 0 || v - centers[i - 1] > 1)
          .length;
      }
      const scroll = (el) => ({
        excessX: Math.max(0, el.scrollWidth - el.clientWidth),
        excessY: Math.max(0, el.scrollHeight - el.clientHeight),
        overflowX: getComputedStyle(el).overflowX,
      });
      return {
        viewport: { width: w, height: h, dpr: devicePixelRatio },
        document: scroll(doc),
        rows: rows
          ? {
              rendered: boxes.length,
              complete: boxes.filter((b) => !b.clippedX && !b.clippedY).length,
              first: boxes[0] || null,
            }
          : null,
        targets: groups(targets, target),
        labels: groups(labels, (el) => ({
          ...bounds(el),
          ...scroll(el),
          lines: textLines(el),
        })),
        containers: groups(containers, scroll),
      };
    },
    { rows, targets, labels, containers },
  );
}

// Only use for actions expected to be usable in the current viewport.
function inspect(
  metrics,
  { required = Object.keys(metrics.targets), minRows = 0, maxLines = {} } = {},
) {
  const issues = [];
  if (metrics.document.excessX > 1) issues.push("document-overflow");
  if (minRows > 0 && (metrics.rows?.complete ?? 0) < minRows)
    issues.push("row-budget");
  for (const key of required) {
    const hits = metrics.targets[key] || [];
    if (!Array.isArray(hits)) throw new TypeError("Expected a named target");
    if (!hits.length) issues.push("absent:" + key);
    hits.forEach((item, i) => {
      const name = key + "[" + i + "]";
      if (item.duplicateId) issues.push("duplicate-id:" + name);
      if (item.disabled) issues.push("disabled:" + name);
      if (item.clippedX || item.clippedY) issues.push("clipped:" + name);
      if (item.hits < 5) issues.push("hit-test:" + name);
    });
  }
  for (const [key, limit] of Object.entries(maxLines)) {
    if (
      !Object.hasOwn(metrics.labels, key) ||
      !Number.isInteger(limit) ||
      limit < 1
    )
      throw new TypeError(
        "Expected a measured label and a positive line limit",
      );
    metrics.labels[key].forEach((item, i) => {
      if (!item.lines || item.lines > limit)
        issues.push("lines:" + key + "[" + i + "]");
    });
  }
  for (const [key, items] of Object.entries(metrics.labels)) {
    if (!items.length) issues.push("absent-label:" + key);
    items.forEach((x, i) => {
      if (x.clippedX || x.excessX > 1 || x.excessY > 1)
        issues.push("check-label:" + key + "[" + i + "]");
    });
  }
  return issues;
}

// The caller owns navigation. Read stable keys, never ticket text or field values.
async function checkpoint(
  page,
  { rows, key = "data-id", scope, anchor, scrollRoot },
) {
  selector(rows);
  if (typeof key !== "string" || !key.trim())
    throw new TypeError("Supply a stable key attribute");
  if (typeof scope !== "string" || !scope.trim())
    throw new TypeError(
      "Supply observed scope, including active filters and ordering",
    );
  if (scrollRoot !== undefined) selector(scrollRoot);
  if (anchor !== undefined && (typeof anchor !== "string" || !anchor.trim()))
    throw new TypeError("Supply a nonempty anchor key");
  return page.evaluate(
    ({ rows, key, scope, anchor, scrollRoot }) => {
      const root = scrollRoot
        ? document.querySelector(scrollRoot)
        : document.scrollingElement;
      if (!root) throw new Error("Missing scroll root");
      const items = [...document.querySelectorAll(rows)].filter(
        (el) =>
          el.getClientRects().length &&
          getComputedStyle(el).visibility === "visible",
      );
      const ids = items.map((el) => el.getAttribute(key));
      if (ids.some((id) => !id?.trim()) || new Set(ids).size !== ids.length)
        throw new Error("Use distinct and stable row keys");
      const node = items[ids.indexOf(anchor)];
      const rect = node?.getBoundingClientRect();
      const boundary = scrollRoot
        ? root.getBoundingClientRect()
        : { top: 0, bottom: innerHeight };
      const y = rect
        ? (Math.max(rect.top, 0, boundary.top) +
            Math.min(rect.bottom, innerHeight, boundary.bottom)) /
          2
        : null;
      const x = rect
        ? (Math.max(rect.left, 0) + Math.min(rect.right, innerWidth)) / 2
        : null;
      return {
        scope,
        ids,
        scroll: Math.round(root.scrollTop),
        anchor: anchor ?? null,
        found: !!node,
        top: rect ? Math.round(rect.top) : null,
        visible:
          !!rect &&
          y >= rect.top &&
          y < rect.bottom &&
          y >= boundary.top &&
          y < boundary.bottom &&
          node.contains(document.elementFromPoint(x, y)),
        focused: !!node && node.contains(document.activeElement),
      };
    },
    { rows, key, scope, anchor, scrollRoot },
  );
}

function compare(
  before,
  after,
  { mode = "return", tolerance = 8, focus = true, allowEmpty = false } = {},
) {
  if (
    !["return", "population"].includes(mode) ||
    !Number.isFinite(tolerance) ||
    tolerance < 0
  )
    throw new TypeError("Bad comparison options");
  const issues = [];
  if (before.scope !== after.scope) issues.push("scope");
  if (!allowEmpty && (!before.ids.length || !after.ids.length))
    issues.push("empty-sample");
  const ids = (x) => (mode === "population" ? [...x.ids].sort() : x.ids);
  if (JSON.stringify(ids(before)) !== JSON.stringify(ids(after)))
    issues.push(mode === "population" ? "membership" : "loaded-order");
  if (mode === "return") {
    if (
      !before.anchor ||
      before.anchor !== after.anchor ||
      !before.found ||
      !after.found
    )
      issues.push("anchor");
    if (!before.visible || !after.visible) issues.push("visibility");
    if (focus && !after.focused) issues.push("focus");
    if (
      Math.abs(before.scroll - after.scroll) > tolerance ||
      (before.found &&
        after.found &&
        Math.abs(before.top - after.top) > tolerance)
    )
      issues.push("position");
  }
  return issues;
}
module.exports = { measure, inspect, checkpoint, compare };

// Declare only relationships expected to hold at this particular breakpoint.
// No text, field values or identifying attributes leave the page.
async function layout(page, groups, { tolerance = 1 } = {}) {
  const edges = [
    "top",
    "bottom",
    "left",
    "right",
    "width",
    "height",
    "centerY",
  ];
  const styles = [
    "borderTopWidth",
    "borderTopStyle",
    "borderTopColor",
    "borderRadius",
    "backgroundColor",
    "color",
    "fontSize",
    "fontWeight",
    "paddingInlineStart",
    "paddingInlineEnd",
    "boxShadow",
  ];
  if (
    !Array.isArray(groups) ||
    !groups.length ||
    !Number.isFinite(tolerance) ||
    tolerance < 0
  )
    throw new TypeError("Supply layout groups and a nonnegative tolerance");
  for (const g of groups) {
    selector(g.selector);
    if (g.within !== undefined) selector(g.within);
    if (
      !g.name ||
      !Array.isArray(g.match) ||
      !g.match.length ||
      g.match.some((k) => !edges.includes(k) && k !== "appearance")
    )
      throw new TypeError("Provide a named group and valid match keys");
    if (g.maxGap !== undefined && (!Number.isFinite(g.maxGap) || g.maxGap < 0))
      throw new TypeError("Expected a nonnegative horizontal gap limit");
    if (g.count !== undefined && (!Number.isInteger(g.count) || g.count < 2))
      throw new TypeError("Expected at least two elements");
  }
  return page.evaluate(
    ({ groups, tolerance, styles }) => {
      const results = [],
        issues = [];
      const visible = (root, selector) =>
        [...root.querySelectorAll(selector)].filter((el) => {
          const box = el.getBoundingClientRect();
          if (
            !box.width ||
            !box.height ||
            getComputedStyle(el).visibility !== "visible"
          )
            return false;
          for (let p = el; p; p = p.parentElement)
            if (+getComputedStyle(p).opacity === 0) return false;
          return true;
        });
      for (const group of groups) {
        const parents = group.within
          ? visible(document, group.within)
          : [document];
        if (!parents.length) issues.push("absent-group:" + group.name);
        parents.forEach((parent, i) => {
          const key = group.within ? group.name + "[" + i + "]" : group.name;
          const members = visible(parent, group.selector);
          const row = {
            name: key,
            count: members.length,
            spread: {},
            styles: [],
          };
          results.push(row);
          if (
            members.length < 2 ||
            (group.count !== undefined && group.count !== members.length)
          ) {
            issues.push("count:" + key);
            return;
          }
          const rects = members.map((n) => n.getBoundingClientRect());
          if (group.maxGap !== undefined) {
            const sorted = rects.slice().sort((a, b) => a.left - b.left);
            row.gaps = sorted.slice(1).map((r, j) => {
              const prev = sorted[j];
              const gap = r.left - prev.right;
              const separate = r.top >= prev.bottom || r.bottom <= prev.top;
              if (
                separate ||
                gap < -tolerance ||
                gap > group.maxGap + tolerance
              )
                issues.push("gap:" + key + "[" + j + "]");
              return Math.round(gap * 100) / 100;
            });
          }
          for (const field of group.match) {
            if (field === "appearance") {
              const computed = members.map((el) => getComputedStyle(el));
              row.styles = styles.filter((property) =>
                computed.some(
                  (style) => style[property] !== computed[0][property],
                ),
              );
              if (row.styles.length) issues.push("appearance:" + key);
            } else {
              const values = rects.map((r) =>
                field === "centerY" ? r.top + r.height / 2 : r[field],
              );
              const delta = Math.max(...values) - Math.min(...values);
              row.spread[field] = Math.round(delta * 100) / 100;
              if (delta > tolerance) issues.push(field + ":" + key);
            }
          }
        });
      }
      return { results, issues };
    },
    { groups, tolerance, styles },
  );
}

// Use observed opaque keys. Navigation and clicks stay under the caller's control.
function checkSelection({ expected, selected, preview, open, stayed }) {
  if (typeof expected !== "string" || !expected.trim())
    throw new TypeError("Expected a stable selected key");
  const issues = [];
  if (stayed !== true) issues.push("left-list");
  if (expected !== selected) issues.push("selection");
  if (expected !== preview) issues.push("preview");
  if (expected !== open) issues.push("open-target");
  return issues;
}
module.exports.layout = layout;
module.exports.checkSelection = checkSelection;

// Compare observed steps only after checking the same task and required decisions.
// Keys are caller-supplied stable, opaque identifiers. Do not pass customer text.
function compareJourney(before, after, { required = [] } = {}) {
  const strings = (xs) =>
    Array.isArray(xs) && xs.every((v) => typeof v === "string" && v.trim());
  if (!strings(required))
    throw new TypeError("Expected required decision keys");
  for (const run of [before, after]) {
    if (
      !run ||
      !strings([run.start, run.finish]) ||
      !strings(run.visits) ||
      !run.visits.length ||
      !strings(run.actions) ||
      !run.actions.length ||
      !strings(run.decisions ?? [])
    )
      throw new TypeError(
        "Expected a start, finish and nonempty visit and action lists",
      );
  }
  const issues = [];
  if (before.start !== after.start) issues.push("start");
  if (before.finish !== after.finish) issues.push("finish");
  if (JSON.stringify(before.visits) !== JSON.stringify(after.visits))
    issues.push("visit-order");
  for (const [name, run] of [
    ["before", before],
    ["after", after],
  ]) {
    let at = 0;
    for (const step of run.decisions ?? []) if (step === required[at]) at++;
    if (at !== required.length) issues.push("required:" + name);
  }
  return {
    issues,
    saved: issues.length ? null : before.actions.length - after.actions.length,
  };
}
module.exports.compareJourney = compareJourney;

// Compare a small, caller-selected set of editable scalar fields on one record.
// Do not read form values, infer intent from the saved result or perform writes.
function checkConcurrentEdit({ base, mine, latest, saved, choices = {} }) {
  const flat = (row) =>
    row !== null &&
    typeof row === "object" &&
    [null, Object.prototype].includes(Object.getPrototypeOf(row));
  const samples = [base, mine, latest, saved];
  if (!samples.every(flat) || !flat(choices))
    throw new TypeError("Expected four field maps and optional decisions");
  const fields = Object.keys(base);
  if (
    fields.length === 0 ||
    samples.some(
      (row) =>
        Object.keys(row).length !== fields.length ||
        fields.some((key) => {
          const value = row[key];
          return (
            !key.trim() ||
            !Object.hasOwn(row, key) ||
            !(
              value === null ||
              ["string", "boolean"].includes(typeof value) ||
              Number.isFinite(value)
            )
          );
        }),
    )
  )
    throw new TypeError(
      "Use identical nonempty scalar fields, with stable aliases",
    );
  if (
    Object.entries(choices).some(
      ([key, side]) =>
        !fields.includes(key) || !["mine", "latest"].includes(side),
    )
  )
    throw new TypeError(
      "Each decision needs a sampled field and mine or latest",
    );

  const issues = [];
  for (const key of fields) {
    const changedHere = mine[key] !== base[key];
    const changedThere = latest[key] !== base[key];
    const collision = changedHere && changedThere && mine[key] !== latest[key];
    if (collision && !Object.hasOwn(choices, key)) {
      issues.push("unresolved:" + key);
      continue;
    }
    if (!collision && Object.hasOwn(choices, key))
      issues.push("unexpected-choice:" + key);
    const keepLocal = collision ? choices[key] === "mine" : changedHere;
    const expected = keepLocal ? mine[key] : latest[key];
    if (saved[key] === expected) continue;
    const reason = collision
      ? "decision-lost:"
      : keepLocal
        ? "local-lost:"
        : changedThere
          ? "remote-lost:"
          : "unexpected-change:";
    issues.push(reason + key);
  }
  return issues;
}

module.exports.checkConcurrentEdit = checkConcurrentEdit;
