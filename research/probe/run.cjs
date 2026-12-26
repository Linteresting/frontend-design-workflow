// Local demonstration only. Requires playwright-core and a Chromium executable.
const path=require('node:path'), fs=require('node:fs'), {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 try {
 const results={browser:browser.version(),playwright:require('playwright-core/package.json').version,platform:process.platform,rows:[]};
 for(const mode of ['ellipsis','wrap','branch'])for(const width of [320,390,768]){
  const page=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:1,offline:true});
  await page.goto(pathToFileURL(path.join(__dirname,'fixture.html')).href+'#'+mode);
  await page.evaluate(()=>document.fonts.ready);
  const data=await page.evaluate(()=>({
   distinctButtons:new Set([...document.querySelectorAll('article button')].map(b=>b.getAttribute('aria-label')||b.innerText)).size,
   overflow:document.documentElement.scrollWidth-innerWidth,
   clipped:[...document.querySelectorAll('.name')].filter(n=>n.scrollWidth>n.clientWidth+1 || n.scrollHeight>n.clientHeight+1).length,
   listHeight:Math.round(document.querySelector('section').getBoundingClientRect().height)
  }));
  if(width===390) await page.screenshot({path:path.join(__dirname,mode+'.png'),clip:{x:0,y:0,width,height:410}});
  const trigger=page.locator('article button').nth(1);
  await trigger.focus();
  await page.keyboard.press('Enter');
  await page.locator('dialog[open]').waitFor({timeout:2000});
  const correct=await page.locator('dialog p').evaluate(p=>p.innerText.endsWith('松江分公司'));
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({state:'hidden',timeout:2000});
  const restored=await trigger.evaluate(el=>el===document.activeElement);
  results.rows.push({mode,width,...data,correct,restored});
  await page.close();
 }
 fs.writeFileSync(path.join(__dirname,'measurements.json'),JSON.stringify(results,null,2)+'\n');
 console.table(results.rows);
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
