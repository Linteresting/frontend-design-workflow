// Fully synthetic controls. No application login, routes, or live submissions.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const {
  layout,
  measure,
  inspect,
} = require("../skills/frontend-design-workflow/scripts/probe.cjs");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
  });
  try {
    const page = await browser.newPage({
      offline: true,
      viewport: { width: 960, height: 660 },
    });
    await page.setContent(`<!doctype html><html lang="zh-CN">
 <style>
 body{font:16px/1.5 sans-serif}
 footer{display:flex;align-items:center;justify-content:space-between;gap:8px}
 .ok footer{justify-content:flex-end}
 .id{display:block;min-height:24px;width:2ch;overflow-wrap:anywhere}
 .ok .id{width:auto}
 </style>
 <button id="view">Inspect sample</button><button id="create">New sample</button>
 <form hidden><input name="name"><input type="hidden" name="note"><button>Preview</button></form>
 <output></output>
 <aside><span class="id">SMP-123456</span></aside>
 <footer><span>Show</span><select><option>50</option></select></footer>
 <script>
 const form=document.querySelector("form")
 document.querySelector("#view").onclick=()=>{
   form.elements.name.value="Existing sample"
   form.elements.note.value="Sample-only instructions"
 }
 document.querySelector("#create").onclick=()=>{
   form.hidden=false
   if(document.body.classList.contains("ok")){form.reset();form.elements.note.value=""}
   else form.elements.name.value=""
 }
 form.onsubmit=e=>{
   e.preventDefault()
   document.querySelector("output").value=JSON.stringify(Object.fromEntries(new FormData(form)))
 }
 </script></html>`);
    const group = {
      name: "page-size",
      selector: "footer>*",
      count: 2,
      match: ["centerY"],
      maxGap: 12,
    };
    const check = async () => (await layout(page, [group])).issues;
    assert.deepEqual(
      (await layout(page, [{ ...group, maxGap: undefined }])).issues,
      [],
    );
    assert.deepEqual(await check(), ["gap:page-size[0]"]);
    await assert.rejects(layout(page, [{ ...group, maxGap: -1 }]), /gap limit/);
    await page.setViewportSize({ width: 320, height: 660 });
    const read = () => measure(page, { labels: { code: ".id" } });
    const limits = { maxLines: { code: 2 } };
    const bad = await read();
    assert.deepEqual(inspect(bad), []);
    assert.deepEqual(inspect(bad, limits), ["lines:code[0]"]);
    assert.throws(
      () => inspect(bad, { maxLines: { unknown: 1 } }),
      /measured label/,
    );
    const draft = async (fromExisting) => {
      if (fromExisting) await page.click("#view");
      await page.click("#create");
      assert.equal(await page.inputValue("form input[name=name]"), "");
      await page.fill("form input[name=name]", "Fresh");
      await page.click("form button");
      return JSON.parse(await page.locator("output").innerText());
    };
    const fresh = await draft(false);
    assert.deepEqual(fresh, { name: "Fresh", note: "" });
    assert.notDeepEqual(await draft(true), fresh);
    await page.evaluate(() => (document.body.className = "ok"));
    assert.deepEqual(await draft(true), fresh);
    assert.deepEqual(inspect(await read(), limits), []);
    assert.deepEqual(await check(), []);
    await page.evaluate(() => (document.querySelector("footer").dir = "rtl"));
    assert.deepEqual(await check(), []);
    await page.evaluate(
      () => (document.querySelector("footer").style.flexDirection = "column"),
    );
    assert((await check()).includes("gap:page-size[0]"));
    await page.evaluate(() => (document.querySelector(".id").textContent = ""));
    assert.deepEqual(inspect(await read(), limits), ["lines:code[0]"]);
    // Drive readiness and responses by hand. Avoid timing-dependent sleeps.
    for (const safe of [false, true]) {
      await page.setContent(`<!doctype html><button>First</button><button>Second</button><button>Leave</button>
      <h1></h1><output></output><script>
      {
        const title=document.querySelector("h1"),body=document.querySelector("output")
        let ready=false,current=""
        const pending={}
        const render=()=>{if(ready) title.textContent=current}
        window.mount=()=>{ready=true;if(${safe})render()}
        window.finish=key=>pending[key]()
        for(const button of document.querySelectorAll("button"))button.onclick=()=>{
          const key=button.textContent
          current=key
          render()
          if(${safe})body.textContent=""
          if(key!=="Leave")pending[key]=()=>{if(!${safe}||key===current)body.textContent=key}
        }
      }
      </script>`);
      const open = (name) => page.getByRole("button", { name }).click();
      await open("First");
      await page.evaluate(() => window.mount());
      assert.equal(await page.locator("h1").innerText(), safe ? "First" : "");
      await open("Second");
      await page.evaluate(() => {
        window.finish("Second");
        window.finish("First");
      });
      assert.equal(await page.locator("h1").innerText(), "Second");
      assert.equal(
        await page.locator("output").innerText(),
        safe ? "Second" : "First",
      );
      await open("First");
      assert.equal(
        await page.locator("output").innerText(),
        safe ? "" : "First",
      );
      await open("Leave");
      await page.evaluate(() => window.finish("First"));
      assert.equal(
        await page.locator("output").innerText(),
        safe ? "" : "First",
      );
    }
    console.log(
      "PASS C14-C17 · detached control, fragmented identifier, hidden carryover, cold and stale details",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
