// Synthetic class registration desk. Offline pages share an in-memory revision.
const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const { chromium } = require("playwright-core");
const {
  checkConcurrentEdit,
  checkpoint,
  compare,
  measure,
  inspect,
} = require("../skills/frontend-design-workflow/scripts/probe.cjs");

function fieldChecks() {
  const sample = {
    base: { open: false, note: "" },
    mine: { open: true, note: "0" },
    latest: { open: false, note: "A" },
    saved: { open: true, note: "A" },
  };
  assert.deepEqual(checkConcurrentEdit(sample), ["unresolved:note"]);
  assert.deepEqual(
    checkConcurrentEdit({ ...sample, choices: { note: "latest" } }),
    [],
  );
  assert.deepEqual(
    checkConcurrentEdit({ ...sample, choices: { note: "mine" } }),
    ["decision-lost:note"],
  );
  assert.deepEqual(
    checkConcurrentEdit({
      ...sample,
      choices: { note: "latest" },
      saved: { ...sample.saved, open: false },
    }),
    ["local-lost:open"],
  );
  assert.deepEqual(
    checkConcurrentEdit({ ...sample, latest: sample.mine, saved: sample.mine }),
    [],
  );
  assert.deepEqual(
    checkConcurrentEdit({
      base: { a: null },
      mine: { a: null },
      latest: { a: null },
      saved: { a: 0 },
    }),
    ["unexpected-change:a"],
  );
  assert.deepEqual(
    checkConcurrentEdit({
      base: { a: "" },
      mine: { a: "" },
      latest: { a: 0 },
      saved: { a: "" },
    }),
    ["remote-lost:a"],
  );
  assert.throws(() =>
    checkConcurrentEdit({ ...sample, choices: { note: "both" } }),
  );
  assert.throws(() =>
    checkConcurrentEdit({ ...sample, saved: { open: true } }),
  );
  assert.throws(() =>
    checkConcurrentEdit({ ...sample, mine: { open: false, note: [] } }),
  );
  assert.throws(() =>
    checkConcurrentEdit({ base: {}, mine: {}, latest: {}, saved: {} }),
  );
}

async function edit(browser, repair) {
  let entry = { rev: 1, values: { seats: "12", note: "" } };
  const open = async () => {
    const p = await browser.newPage({ offline: true });
    await p.exposeFunction("writeRevision", ({ rev, values }) => {
      if (rev !== entry.rev) return { conflict: entry };
      entry = { rev: rev + 1, values };
      return { ok: true };
    });
    await p.setContent(
      '<input id="seats"><input id="note"><button>Save</button><button hidden>Review</button><output></output>',
    );
    await p.evaluate(
      ({ base, repair }) => {
        let rev = base.rev,
          remote;
        const [save, review] = document.querySelectorAll("button"),
          out = document.querySelector("output");
        const inputs = Array.from(document.querySelectorAll("input"));
        for (const field of inputs) field.value = base.values[field.id];
        save.onclick = async () => {
          const values = Object.fromEntries(inputs.map((f) => [f.id, f.value]));
          const reply = await window.writeRevision({ rev, values });
          if (reply.conflict) {
            remote = reply.conflict;
            out.value = "Review conflict";
            save.disabled = true;
            review.hidden = false;
          } else out.value = "Saved";
        };
        review.onclick = () => {
          if (repair)
            for (const field of inputs) {
              if (field.value === base.values[field.id])
                field.value = remote.values[field.id];
            }
          rev = remote.rev;
          review.hidden = true;
          save.disabled = false;
        };
      },
      { base: entry, repair },
    );
    return p;
  };
  const base = entry.values,
    a = await open(),
    b = await open();
  try {
    await a.fill("#seats", "8");
    await b.fill("#note", "Bring a sketchbook");
    const mine = await b
      .locator("input")
      .evaluateAll((xs) => Object.fromEntries(xs.map((x) => [x.id, x.value])));
    await a.getByText("Save", { exact: true }).click();
    await a.getByText("Saved", { exact: true }).waitFor();
    const latest = entry.values;
    await b.getByText("Save", { exact: true }).click();
    await b.getByText("Review conflict", { exact: true }).waitFor();
    assert.equal(entry.rev, 2);
    await b.getByText("Review", { exact: true }).click();
    await b.getByText("Save", { exact: true }).click();
    await b.getByText("Saved", { exact: true }).waitFor();
    assert.equal(entry.rev, 3);
    assert.deepEqual(
      checkConcurrentEdit({ base, mine, latest, saved: entry.values }),
      repair ? [] : ["remote-lost:seats"],
    );
  } finally {
    await a.close();
    await b.close();
  }
}

async function panel(p, repair) {
  await p.setContent(`<button id="change">Change room</button><button id="send">Send reminder</button>
    <section hidden><input id="reason"><button id="cancel">Cancel</button><button id="submit">Submit</button>
    <button id="discard" hidden>Discard</button><button id="resume" hidden>Continue</button>
    <button id="next">Next</button><button id="prev" disabled>Previous</button><span id="number" tabindex="-1">1</span></section>`);
  await p.evaluate((repair) => {
    const $ = (id) => document.getElementById(id),
      panel = document.querySelector("section");
    let owner;
    const close = () => {
      panel.hidden = true;
      owner.focus();
    };
    for (const id of ["change", "send"])
      $(id).onclick = () => {
        owner = $(id);
        panel.hidden = false;
        if (repair) $("reason").value = "";
        $("reason").focus();
      };
    $("cancel").onclick = close;
    $("submit").onclick = () => {
      window.sent = { action: owner.id, note: $("reason").value };
      close();
    };
    panel.onkeydown = (e) => {
      if (e.key !== "Escape") return;
      if (repair && $("reason").value) {
        $("resume").hidden = $("discard").hidden = false;
        $("resume").focus();
      } else close();
    };
    $("resume").onclick = () => {
      $("resume").hidden = $("discard").hidden = true;
      $("reason").focus();
    };
    $("discard").onclick = () => {
      $("reason").value = "";
      close();
    };
    function go(second) {
      if (repair) $("number").focus();
      $("prev").disabled = !second;
      $("next").disabled = second;
      $("number").textContent = second ? "2" : "1";
    }
    $("prev").onclick = () => go(false);
    $("next").onclick = () => go(true);
  }, repair);
  await p.click("#change");
  await p.fill("#reason", "Private setup");
  await p.click("#cancel");
  await p.click("#send");
  await p.click("#submit");
  assert.deepEqual(await p.evaluate(() => window.sent), {
    action: "send",
    note: repair ? "" : "Private setup",
  });
  await p.click("#change");
  await p.fill("#reason", "Room 4");
  await p.keyboard.press("Escape");
  assert.equal(await p.isVisible("section"), repair);
  if (repair) {
    await p.click("#resume");
    assert.equal(await p.inputValue("#reason"), "Room 4");
    assert.equal(await p.evaluate(() => document.activeElement.id), "reason");
    await p.keyboard.press("Escape");
    await p.click("#discard");
  }
  await p.click("#send");
  await p.click("#next");
  await p.click("#prev");
  await p.keyboard.press("Escape");
  assert.equal(await p.isHidden("section"), repair);
  assert.equal(
    await p.evaluate(() => document.activeElement.id === "send"),
    repair,
  );
}

async function scope(p, repair) {
  await p.setContent(`<input value="Mon"><button>Export</button>
  <div id="A" data-days="Mon Wed">Sketching · Mon</div>
  <div id="B" data-days="Tue Fri" hidden>Storytelling · Tue</div>`);
  await p.evaluate((repair) => {
    const input = document.querySelector("input"),
      rows = Array.from(document.querySelectorAll("div"));
    const labels = rows.map((row) => row.textContent);
    function apply() {
      rows.forEach((row, i) => {
        row.hidden =
          !!input.value && !row.dataset.days.split(" ").includes(input.value);
        row.textContent =
          labels[i] +
          (repair && !row.hidden && input.value
            ? " · matched " + input.value
            : "");
      });
    }
    input.onkeydown = (e) => {
      if (e.key === "Enter") apply();
    };
    document.querySelector("button").onclick = () => {
      if (repair) apply();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([
          rows
            .filter((x) => !x.hidden)
            .map((x) => x.id)
            .join("\n"),
        ]),
      );
      a.download = "classes.csv";
      a.click();
    };
  }, repair);
  await p.fill("input", "Fri");
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    p.click("button"),
  ]);
  const keys = (await readFile(await file.path(), "utf8")).split("\n");
  assert.deepEqual(keys, repair ? ["B"] : ["A"]);
  assert.deepEqual(
    await p.locator("div:visible").evaluateAll((rows) => rows.map((r) => r.id)),
    keys,
  );
  // Applying the condition explicitly should make both fixtures show B.
  await p.press("input", "Enter");
  assert.equal(await p.locator("div:visible").getAttribute("id"), "B");
  assert.equal(
    (await p.locator("div:visible").innerText()).includes("Fri"),
    repair,
  );
  await p.fill("input", "");
  await p.press("input", "Enter");
  assert.equal(await p.locator("div:visible").count(), 2);
  assert.equal(await p.innerText("#B"), "Storytelling · Tue");
}

async function navigation(p, repair) {
  await p.setViewportSize({ width: 980, height: 540 });
  await p.setContent(`<style>main{width:670px;overflow:auto}article{display:flex;justify-content:space-between;width:${repair ? "100%" : "760px"};height:40px}button{width:80px}</style>
  <main data-scope="evening"><article data-id="A">Weaving<button>Enter</button></article>
  <article data-id="B">Guitar<button>Enter</button></article></main><section hidden><button>Return</button></section>`);
  await p.evaluate((repair) => {
    const list = document.querySelector("main"),
      panel = document.querySelector("section");
    let trigger;
    list.onclick = (e) => {
      trigger = e.target;
      panel.hidden = false;
      list.hidden = true;
    };
    panel.onclick = () => {
      panel.hidden = true;
      list.hidden = false;
      if (!repair) list.dataset.scope = "all";
      trigger.focus();
    };
  }, repair);
  for (const width of [850, 760, 730, 670]) {
    await p
      .locator("main")
      .evaluate((el, w) => (el.style.width = w + "px"), width);
    const metrics = await measure(p, {
      targets: { open: "article:last-child button" },
    });
    assert.equal(metrics.document.excessX, 0);
    assert.equal(
      inspect(metrics).includes("clipped:open[0]"),
      !repair && width < 760,
    );
  }
  const read = async () =>
    checkpoint(p, {
      rows: "article",
      key: "data-id",
      anchor: "B",
      scope: await p.getAttribute("main", "data-scope"),
    });
  const before = await read();
  await p.locator("article").last().locator("button").click();
  await p.click("section button");
  assert.deepEqual(compare(before, await read()), repair ? [] : ["scope"]);
}

async function fault(p, repair) {
  await p.setContent(
    '<button id="open">Open</button><button id="commit">Commit</button><output></output><button hidden id="retry">Retry</button>',
  );
  await p.evaluate((repair) => {
    const out = document.querySelector("output"),
      retry = document.querySelector("#retry");
    document.querySelector("#open").onclick = () => {
      if (repair) {
        document.querySelector("#commit").disabled = true;
        out.value = "Loading";
      }
      new Promise((_, reject) => {
        window.interrupt = reject;
      }).catch(() => {
        out.value = repair
          ? "Could not open this class"
          : "Unhandled load failure";
        retry.hidden = !repair;
      });
    };
    retry.onclick = () => {
      out.value = "Guitar";
      retry.hidden = true;
    };
  }, repair);
  await p.click("#open");
  assert.equal(await p.isDisabled("#commit"), repair);
  await p.evaluate(() => {
    window.interrupt();
  });
  assert.equal(await p.isVisible("#retry"), repair);
  if (repair) {
    await p.click("#retry");
    assert.equal(await p.innerText("output"), "Guitar");
  }
}

(async () => {
  fieldChecks();
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
  });
  try {
    for (const repair of [false, true]) {
      await edit(browser, repair);
      for (const check of [panel, scope, navigation, fault]) {
        const p = await browser.newPage({ offline: true });
        try {
          p.setDefaultTimeout(3500);
          await check(p, repair);
        } finally {
          await p.close();
        }
      }
    }
    console.log("PASS C01, C03, C21–C27 · synthetic regressions and controls");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
