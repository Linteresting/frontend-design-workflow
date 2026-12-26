const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const {
  layout,
  checkSelection,
} = require("../skills/frontend-design-workflow/scripts/probe.cjs");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const p = await b.newPage({
      offline: true,
      viewport: { width: 1440, height: 780 },
    });
    await p.setContent(`<!doctype html><style>
 body{font:16px system-ui;margin:0}
 .filters,.row,article{display:flex;gap:8px}
 .filters{flex-wrap:wrap}
 .filters input{width:25%;height:36px}
 .filters .date{margin-left:60%}
 .row{margin-top:850px}
 section{width:300px;border:1px solid #ddd}
 article{align-items:center}.peer{box-sizing:border-box;display:inline-flex;align-items:center;font:inherit;border:1px solid grey;background:white;color:black;border-radius:7px;height:36px;padding:0 14px}
 .row.bad{align-items:start}
 dialog{display:none}
 </style>
 <main><button data-key="one">One</button><button data-key="two">Two</button>
 <output>one</output><a id="open" href="#one">Open</a></main>
 <div class="filters"><input><input><input class="date"><button>Clear</button></div>
 <article><button class="peer">Inspect</button><a href="#open">Open</a></article>
 <div class="row bad"><section>Settings</section><section>Activity<br>One<br>Two</section></div>
 <script>
 for(const button of document.querySelectorAll('main button'))button.onclick=()=>{
 document.querySelector('main').dataset.selected=button.dataset.key
 if(document.body.classList.contains('ready')){
 document.querySelector('output').value=button.dataset.key
 document.querySelector('#open').hash=button.dataset.key
 }else document.querySelector('main').hidden=true
 }
 </script>`);
    const choose = async () => {
      await p.getByText("Two", { exact: true }).first().click();
      const values = await p.evaluate(() => ({
        selected: document.querySelector("main").dataset.selected,
        preview: document.querySelector("output").value,
        open: document.querySelector("#open").hash.slice(1),
        stayed: !document.querySelector("main").hidden,
      }));
      return checkSelection({ expected: "two", ...values });
    };
    assert.deepEqual(await choose(), ["left-list", "preview", "open-target"]);
    const groups = [
      {
        name: "dashboard",
        selector: ".row section",
        count: 2,
        match: ["top", "bottom"],
      },
      {
        name: "peers",
        within: "article",
        selector: "a,button",
        count: 2,
        match: ["appearance", "height"],
      },
      {
        name: "filters",
        selector: ".filters > *",
        count: 4,
        match: ["centerY"],
      },
    ];
    const { issues } = await layout(p, groups);
    for (const issue of [
      "bottom:dashboard",
      "appearance:peers[0]",
      "height:peers[0]",
      "centerY:filters",
    ])
      assert(issues.includes(issue), issue);
    await p.evaluate(() => {
      document.body.className = "ready";
      document.querySelector("main").hidden = false;
      document.querySelector(".row").classList.remove("bad");
      document.querySelector("article a").className = "peer";
      document.querySelector(".date").style.margin = "0";
    });
    assert.deepEqual(await choose(), []);
    assert.deepEqual((await layout(p, groups)).issues, []);
    assert.deepEqual(
      (
        await layout(p, [
          { name: "missing", within: "footer", selector: "a", match: ["top"] },
        ])
      ).issues,
      ["absent-group:missing"],
    );
    assert.deepEqual(
      (
        await layout(p, [
          {
            name: "sibling",
            selector: "article a",
            count: 2,
            match: ["height"],
          },
        ])
      ).issues,
      ["count:sibling"],
    );
    await assert.rejects(
      layout(p, [{ name: "bad", selector: "a", match: ["x"] }]),
      /match keys/,
    );
    console.log(
      "PASS C10-C13 · default activation, stale inspector, below-fold alignment, filter tail and mixed actions",
    );
  } finally {
    await b.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
