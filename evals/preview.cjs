const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 try{
 for(const [width,height] of [[1280,720],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},offline:true,locale:'zh-CN',timezoneId:'Asia/Shanghai',reducedMotion:'reduce'});
   const errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
   await page.evaluate(()=>document.fonts.ready);
   await page.waitForTimeout(500);
   await page.screenshot({path:path.join(__dirname,width+'.png'),animations:'disabled'});
   console.log(JSON.stringify({width,height,errors,overflow:await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)}));
   await page.close();
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
