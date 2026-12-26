// Optional, offline. No installs, external sites or persistent browser profiles.
const { chromium } = require("playwright-core");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const skill = path.resolve(__dirname, "../skills/frontend-design-workflow");
const { measure, inspect, checkpoint, compare } = require(
  path.join(skill, "scripts/probe.cjs"),
);

const boardFile = path.join(skill, "scripts/board.py");
const pageHTML = (
  recipe,
) => `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<title>Repair desk</title>
<style>
*{box-sizing:border-box}body{margin:0;font:16px/1.4 system-ui;color:#183237;background:#f2f5f4}
header,main{max-width:1080px;margin:auto;padding:18px 26px}
header{display:flex;align-items:center;gap:16px}header strong{color:#12665d}
header span{margin-left:auto}h1{font-size:28px;margin:0 0 22px}
.row{display:flex;align-items:center;gap:14px;padding:14px;background:white;border-bottom:1px solid #dee5e3;min-height:68px}
.row span{margin-left:auto;font-size:14px;color:#617170}
.row:first-child{border-left:4px solid #c66a25}
.row button{font:inherit;font-size:14px;background:#e2f1eb;border:0;color:#135945;padding:8px 18px;border-radius:6px}
.row button:focus{outline:3px solid #026d6d}
.row b{min-width:0}aside{padding:22px;background:#173f3d;color:#fff}aside p{color:#b1d7cb}
aside:empty{display:none}.split{display:grid;grid-template-columns:1.65fr 1fr;gap:20px;align-items:start}
</style>
<header><strong>REPAIR / 修复台</strong><span>周四 · 午班</span></header><main><h1>待修设备</h1>
<div class="${recipe}"><section>${Array.from({ length: 14 }, (_, i) => `<div class="row" data-id="job-${i + 1}"><b>R-${241 + i}　${["装订机 · 东区", "装订机 · 西区", "压印机", "打孔机"][i % 4]}</b><span>${i ? "待复核" : "延误 2 天"}</span><button>查看</button></div>`).join("")}</section>
<aside>${recipe === "split" ? "<b>R-241　装订机 · 东区</b><p>延误 2 天</p>更换齿轮后需要复查装订位置。" : ""}</aside></div></main></html>`;

async function run() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fdw-check-"));
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
  });
  try {
    const p = await b.newPage({
      offline: true,
      viewport: { width: 1200, height: 760 },
    });
    p.setDefaultTimeout(2500);
    const errors = [];
    p.on("pageerror", (err) => errors.push(err.message));
    const test = async (css, html, options) => {
      await p.setContent(
        "<!doctype html><style>body{margin:0}button{width:90px;height:36px}" +
          css +
          "</style>" +
          html,
      );
      return measure(p, options);
    };
    const target = { targets: { open: "button" } };
    // C01: document width passes, local scroll and overlay do not.
    const table =
      '<div class="area"><div class="item"><button>Open</button></div></div>';
    for (const width of [1024, 1180, 1280, 1366, 1440]) {
      await p.setViewportSize({ width, height: 720 });
      const outcome = await test(
        ".area{margin-left:220px;overflow:auto}.item{width:1110px;text-align:right}",
        table,
        { ...target, containers: { table: ".area" } },
      );
      assert.equal(outcome.document.excessX, 0);
      assert.equal(
        outcome.containers.table[0].excessX,
        Math.max(0, 1330 - width),
      );
      assert.equal(inspect(outcome).includes("clipped:open[0]"), width < 1330);
      const pass = await test(
        ".area{margin-left:220px;overflow:auto}.item{text-align:right}",
        table,
        target,
      );
      assert.deepEqual(inspect(pass), []);
    }
    assert(
      inspect(
        await test("i{position:fixed;inset:0}", table + "<i></i>", target),
      ).includes("hit-test:open[0]"),
    );
    assert(
      inspect(await test("button{display:none}", table, target)).includes(
        "absent:open",
      ),
    );
    assert(
      inspect(
        await test("", "<button disabled>Open</button>", target),
      ).includes("disabled:open[0]"),
    );
    const duplicate = await test(
      "",
      '<svg hidden><symbol id="back"></symbol></svg><button id="back">Back</button>',
      target,
    );
    assert(duplicate.targets.open[0].fullyHit);
    assert.deepEqual(inspect(duplicate), ["duplicate-id:open[0]"]);
    await p.evaluate(() =>
      document
        .getElementById("back")
        .addEventListener(
          "click",
          () => (document.body.dataset.didReturn = "true"),
        ),
    );
    await p.locator("button").click();
    assert.equal(await p.locator("body").getAttribute("data-did-return"), null);
    const safe = await test(
      "",
      '<svg hidden><symbol id="icon-back"></symbol></svg><button id="back">Back</button>',
      target,
    );
    assert.deepEqual(inspect(safe), []);
    await p.evaluate(() =>
      document
        .getElementById("back")
        .addEventListener(
          "click",
          () => (document.body.dataset.didReturn = "true"),
        ),
    );
    await p.locator("button").click();
    assert.equal(
      await p.locator("body").getAttribute("data-did-return"),
      "true",
    );
    console.log("PASS C09 · hidden symbol collision and actual click outcome");
    const truncated = await test(
      "div{width:45px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      "<div>装订机 · 西区工场</div>",
      { labels: { name: "div" } },
    );
    assert.deepEqual(inspect(truncated), ["check-label:name[0]"]);
    console.log(
      "PASS C01 and C04 · 5 intermediate widths, clipped targets, overlay, absent, disabled and truncation",
    );

    await p.setViewportSize({ width: 1200, height: 760 });
    const render = async (recipe) => {
      await p.setContent(pageHTML(recipe));
      await p.evaluate(() => document.fonts.ready);
    };
    await render("queue");
    const state = async (scope = "repairs/overdue") =>
      checkpoint(p, { rows: ".row", scope, anchor: "job-10" });
    const focus = async () =>
      p.locator('[data-id="job-10"] button').evaluate((el) => {
        el.scrollIntoView({ block: "center" });
        el.focus();
      });
    await focus();
    const initial = await state();
    assert.deepEqual(compare(initial, await state()), []);
    assert.deepEqual(
      compare(initial, await state("repairs/all"), { mode: "population" }),
      ["scope"],
    );
    await p.evaluate(
      () => (document.querySelector(".row").dataset.id = "other"),
    );
    assert.deepEqual(compare(initial, await state(), { mode: "population" }), [
      "membership",
    ]);
    await p.evaluate(
      () => (document.querySelector(".row").dataset.id = "job-2"),
    );
    await assert.rejects(state(), /distinct/);
    await render("queue");
    await focus();
    await p.evaluate(() => document.activeElement.blur());
    assert.deepEqual(compare(initial, await state()), ["focus"]);
    await p.evaluate(() =>
      document.querySelectorAll(".row").forEach((el, i) => {
        if (i >= 6) el.remove();
      }),
    );
    const lost = compare(initial, await state());
    for (const field of [
      "loaded-order",
      "anchor",
      "visibility",
      "focus",
      "position",
    ])
      assert(lost.includes(field));
    await render("queue");
    await focus();
    assert.deepEqual(compare(initial, await state()), []);
    await p.evaluate(() => window.scrollTo(0, 0));
    const results = await measure(p, {
      rows: ".row",
      targets: { open: ".row:first-child button" },
    });
    assert.deepEqual(inspect(results, { minRows: 3 }), []);
    assert(inspect(results, { minRows: 14 }).includes("row-budget"));
    console.log(
      "PASS C02 and C03 · scope, same-size swap, duplicate key, row ten, scroll, focus, restoration and density",
    );

    // M3.1, M3.2, M3.4: create a self-contained offline study.
    for (const file of ["current", "queue", "split"]) {
      await render(file);
      if (file === "current")
        await p.addStyleTag({
          content:
            ".row:first-child{order:1} section{display:flex;flex-direction:column}",
        });
      await p.screenshot({ path: path.join(dir, file + ".png") });
    }
    const spec = JSON.parse(
      fs.readFileSync(path.join(skill, "assets/board.example.json")),
    );
    const manifest = path.join(dir, "study.json");
    function board(name, body) {
      fs.writeFileSync(manifest, JSON.stringify(body));
      execFileSync(
        process.env.PYTHON || "python3",
        ["-B", boardFile, manifest, path.join(dir, name)],
        { stdio: "pipe" },
      );
    }
    board("board.html", spec);
    assert.throws(() => board("board.html", spec));
    for (const patch of [
      { structure: spec.cards[2].structure },
      { state: "different data" },
      { image: "../out.png" },
      { image: "study.json" },
      { image: "https://invalid.example/image.png" },
    ]) {
      const bad = structuredClone(spec);
      Object.assign(bad.cards[1], patch);
      assert.throws(() => board("bad.html", bad));
    }
    const adversarial = structuredClone(spec);
    adversarial.cards[0].source =
      '<img src=x onerror="window.sideEffect=true">';
    board("quoted.html", adversarial);
    await p.goto(pathToFileURL(path.join(dir, "quoted.html")).href);
    assert.equal(await p.locator("main img").count(), 3);
    assert.equal(await p.evaluate(() => window.sideEffect), undefined);
    await p.selectOption("#kind", "option");
    assert.equal(await p.locator("article:visible").count(), 2);
    for (const mode of ["small", "clean", "mono", "grid", "native"])
      await p.locator('[data-mode="' + mode + '"]').click();
    assert.equal(
      await p.locator("main").evaluate((el) => el.classList.contains("small")),
      false,
    );
    assert.equal(await p.locator("dl:visible").count(), 0);
    assert.equal(
      await p
        .locator("main img")
        .first()
        .evaluate((el) => getComputedStyle(el).filter),
      "grayscale(1)",
    );
    await p.locator("article:visible button").first().click();
    await p.locator("#zoom").click();
    assert.equal(
      await p.locator("dialog img").evaluate((el) => el.offsetWidth),
      2400,
    );
    await p.keyboard.press("Escape");
    assert.equal(await p.locator("dialog[open]").count(), 0);
    assert.deepEqual(errors, []);
    if (process.env.FDW_BOARD)
      fs.copyFileSync(
        path.join(dir, "board.html"),
        process.env.FDW_BOARD,
        fs.constants.COPYFILE_EXCL,
      );
    console.log(
      "PASS board · input boundaries, escaping, matched alternatives, modes and zoom",
    );
  } finally {
    await b.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
