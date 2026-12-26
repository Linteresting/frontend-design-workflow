// Offline synthetic library. Capture actual actions and rendered identities.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const {
  measure,
  compareJourney,
  compare,
  checkpoint,
} = require("../skills/frontend-design-workflow/scripts/probe.cjs");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const p = await b.newPage({
      offline: true,
      viewport: { width: 390, height: 600 },
    });
    async function attempt(compact) {
      await p.setContent(`<!doctype html><style>
 body{font:16px/1.5 sans-serif;margin:14px}article{padding:10px;border-bottom:1px solid}
 .help{padding:14px;background:#eee}button{min-height:34px}
 </style><main>
 <button id="filter">Can lend</button>
 ${compact ? '<div class="help">Check the copy before lending.</div>' : ""}
 ${["A", "B", "C", "D", "E", "F"]
   .map(
     (id, i) =>
       '<article data-key="' +
       id +
       '"><b>Atlas · copy ' +
       id +
       "</b> " +
       (i === 1 ? "Reserved" : "Available") +
       (compact
         ? ""
         : '<div class="help">Check the copy before lending.</div>') +
       '<button class="inspect">Inspect</button><button class="lend" ' +
       (i === 1 ? "disabled" : "") +
       ">Lend</button></article>",
   )
   .join("")}
 </main><dialog><output></output><button id="close">Close</button>${compact ? '<button id="next">Next</button>' : ""}</dialog>`);
      await p.evaluate((compact) => {
        const rows = [...document.querySelectorAll("article")],
          modal = document.querySelector("dialog"),
          out = document.querySelector("output");
        let index;
        window.actions = [];
        document.addEventListener("click", (e) => {
          if (e.target.matches("button"))
            window.actions.push(e.target.textContent);
        });
        function open(i) {
          index = i;
          out.value = rows[i].dataset.key;
          if (!modal.open) modal.showModal();
        }
        rows.forEach(
          (el, i) => (el.querySelector(".inspect").onclick = () => open(i)),
        );
        document.querySelector("#close").onclick = () => modal.close();
        if (compact)
          document.querySelector("#next").onclick = () => open(index + 1);
        document.querySelector("#filter").onclick = () =>
          rows.forEach((el, i) => {
            el.hidden = compact ? el.querySelector(".lend").disabled : i === 2;
          });
      }, compact);
      const m = await measure(p, { rows: "article" });
      const projection = () =>
        checkpoint(p, {
          rows: "article:not([hidden])",
          scope: "lendable",
          key: "data-key",
        });
      const original = await projection();
      const visits = [];
      for (let i = 0; i < 3; i++) {
        if (i && !compact) await p.click("#close");
        if (i && compact) await p.click("#next");
        else await p.locator(".inspect").nth(i).click();
        visits.push(await p.locator("output").innerText());
      }
      const actions = await p.evaluate(() => window.actions);
      await p.click("#close");
      const expected = await p
        .locator("article:has(.lend:enabled)")
        .evaluateAll((els) => els.map((e) => e.dataset.key));
      assert.equal(
        await p
          .locator("article:has(.lend:disabled)")
          .innerText()
          .then((t) => t.includes("Reserved")),
        true,
      );
      await p.click("#filter");
      const filtered = await projection();
      assert.equal(expected.length, filtered.ids.length);
      assert.deepEqual(
        compare({ ...filtered, ids: expected }, filtered, {
          mode: "population",
        }),
        compact ? [] : ["membership"],
      );
      return {
        count: m.rows.complete,
        original,
        journey: {
          start: "all copies",
          finish: visits.at(-1),
          actions,
          visits,
        },
      };
    }
    const old = await attempt(false),
      now = await attempt(true);
    assert(now.count > old.count);
    assert.deepEqual(now.original.ids, old.original.ids);
    assert.deepEqual(now.journey.visits, ["A", "B", "C"]);
    assert.deepEqual(compareJourney(old.journey, now.journey), {
      issues: [],
      saved: 2,
    });
    assert.deepEqual(
      compareJourney(old.journey, { ...now.journey, visits: ["A", "A", "C"] }),
      { issues: ["visit-order"], saved: null },
    );
    assert.deepEqual(
      compareJourney(
        { ...old.journey, decisions: ["identify", "confirm"] },
        { ...now.journey, decisions: ["confirm", "identify"] },
        { required: ["identify", "confirm"] },
      ),
      { issues: ["required:after"], saved: null },
    );
    assert.throws(
      () => compareJourney(old.journey, { ...now.journey, visits: [] }),
      /nonempty/,
    );
    console.log(
      "PASS C18–C20 · shared instructions, ordered visits and equal-count eligibility swap",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
