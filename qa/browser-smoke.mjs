// Optional developer/CI test. No browser test dependencies are shipped to site visitors.
import {createRequire} from "node:module";
import {createServer} from "node:http";
import {readFile,mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join,dirname} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
const require=createRequire(import.meta.url);
const {chromium}=require("playwright");
const root=dirname(dirname(fileURLToPath(import.meta.url)));
const assets={"/":"index.html","/index.html":"index.html","/style.css":"style.css",
  "/engine.mjs":"engine.mjs","/subjects.mjs":"subjects.mjs","/view-model.mjs":"view-model.mjs",
  "/report.mjs":"report.mjs","/app.mjs":"app.mjs","/favicon.png":"favicon.png",
  "/ble/":"ble/index.html","/see/":"see/index.html","/neb/":"neb/index.html",
  "/guides/calculate-gpa/":"guides/calculate-gpa/index.html",
  "/guides/read-grade-sheet/":"guides/read-grade-sheet/index.html",
  "/guide-theme.mjs":"guide-theme.mjs"};
const server=createServer(async(req,res)=>{
  const file=assets[new URL(req.url,"http://localhost").pathname];
  if(!file){res.writeHead(404).end();return;}
  const type=file.endsWith(".mjs")?"text/javascript":file.endsWith(".css")?"text/css":file.endsWith(".png")?"image/png":"text/html";
  res.writeHead(200,{"Content-Type":type+"; charset=utf-8"}).end(await readFile(join(root,file)));
});
// Check the actual foreground/background contrast of all dropdown options.
async function assertMenuContrast(page, theme){
  const audit=await page.evaluate(()=>{
    const lum=rgb=>{
      const [r,g,b]=rgb.match(/[0-9.]+/g).slice(0,3).map(n=>{
        const c=Number(n)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
      });
      return .2126*r+.7152*g+.0722*b;
    };
    const contrast=(fg,bg)=>{
      const a=lum(fg),b=lum(bg);
      return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    };
    const options=[...document.querySelectorAll("select option,select optgroup")].map(el=>{
      const css=getComputedStyle(el);
      return {label:el.textContent,color:css.color,background:css.backgroundColor,ratio:contrast(css.color,css.backgroundColor)};
    });
    const select=document.querySelector('select[data-field="grade"]');
    const supported=CSS.supports("appearance","base-select")&&CSS.supports("selector(::picker(select))");
    const picker=select&&supported?getComputedStyle(select,"::picker(select)"):null;
    return {options,supported,gradeScheme:select?getComputedStyle(select).colorScheme:null,
      picker:picker?{appearance:picker.appearance,ratio:contrast(picker.color,picker.backgroundColor)}:null};
  });
  assert(audit.options.length>0,"No dropdown options found");
  assert(audit.options.every(o=>o.ratio>=4.5),JSON.stringify(audit.options.filter(o=>o.ratio<4.5)));
  assert(audit.gradeScheme?.includes(theme),"Grade selector must respect the app theme");
  if(audit.supported){
    assert.equal(audit.picker.appearance,"base-select");
    assert(audit.picker.ratio>=4.5,"Grade picker contrast below 4.5:1");
    const grade=page.locator('select[data-field="grade"]').first();
    await grade.click();
    assert(await grade.evaluate(el=>el.matches(":open")),"Grade menu did not open");
    await page.keyboard.press("Escape");
  }
  console.log(theme+" theme dropdown contrast verified across "+audit.options.length+" options.");
}
const temp=await mkdtemp(join(tmpdir(),"gpa-nepal-qa-"));
let browser;
try{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const url="http://127.0.0.1:"+server.address().port;
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
  const context=await browser.newContext({viewport:{width:1280,height:900},colorScheme:"dark",acceptDownloads:true});
  const page=await context.newPage(), errors=[];
  page.on("pageerror",e=>errors.push(String(e)));
  page.on("console",msg=>{if(msg.type()==="error"&&/Content Security Policy/i.test(msg.text()))errors.push(msg.text());});
  page.on("dialog",d=>d.accept());
  await page.goto(url);
  assert.equal(await page.locator("#count").textContent(),"7");
  assert.equal(await page.locator("#result").textContent(),"—");
  assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
  const fullWidth=await page.locator("#choice-fields").evaluate(el=>Math.abs(el.getBoundingClientRect().width-el.firstElementChild.getBoundingClientRect().width)<2);
  assert(fullWidth,"Single BLE choice does not use available width");
  await page.locator('[name="mode"][value="grades"]').check();
  await assertMenuContrast(page,"light");
  const grade=page.locator('select[data-field="grade"]').first();
  await grade.selectOption("A+");
  assert.equal(await grade.inputValue(),"A+");
  assert.match(await page.locator("#progress-label").textContent(),/^1 \/ 14$/);
  await page.locator("#clear").click();
  await page.locator('[name="mode"][value="marks"]').check();
  await page.locator("#example").click();
  assert.match(await page.locator("#result").textContent(),/^\d\.\d\d$/);
  await page.locator('input[name="exam"][value="NEB"]').check();
  assert.equal(await page.locator("#count").textContent(),"6");
  assert.equal(await page.locator("#credits").textContent(),"27");
  await page.locator("#example").click();
  const originalEnglish=await page.locator('[data-uid="s1"] [data-type="TH"][data-field="marks"]').inputValue();
  await page.locator('select[data-choice-index="5"]').selectOption("neb-2241");
  assert.equal(await page.locator('[data-uid="s1"] [data-type="TH"][data-field="marks"]').inputValue(),originalEnglish);
  assert.equal(await page.locator("#result").textContent(),"—");
  await page.locator('[data-uid="s6"] [data-type="TH"][data-field="marks"]').fill("75");
  await page.locator('[data-uid="s6"] [data-type="IN"][data-field="marks"]').fill("25");
  await page.locator("#student-name").fill("Example Student");
  await page.locator("#symbol-number").fill("DEMO-01");
  const pending=page.waitForEvent("download");
  await page.locator("#download").click();
  const pdf=await pending, pdfPath=join(temp,"example.pdf");
  await pdf.saveAs(pdfPath);
  assert.equal((await readFile(pdfPath)).subarray(0,5).toString(),"%PDF-");
  await page.locator('[name="mode"][value="grades"]').check();
  assert.match(await page.locator("#result").textContent(),/^\d\.\d\d$/);
  await page.locator("#clear").click();
  assert.equal(await page.locator("#result").textContent(),"—");
  assert.equal(await page.locator("#student-name").inputValue(),"");
  assert.equal(await page.locator("#symbol-number").inputValue(),"");
  await page.locator("#theme").click();
  assert.equal(await page.locator("html").getAttribute("data-theme"),"dark");
  await assertMenuContrast(page,"dark");
  await page.locator("#theme").click();
  await assertMenuContrast(page,"light");
  await page.locator("#theme").click();
  await page.setViewportSize({width:360,height:800});
  await page.locator('[name="exam"][value="SEE"]').check();
  await page.locator("#example").click();
  assert.equal(await page.locator("#count").textContent(),"7");
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Mobile horizontal overflow");
  // All SEO landing pages must load the same tested calculator with the correct default.
  for(const [slug,exam,count,credits] of [["ble","BLE","7","32"],["see","SEE","7","32"],["neb","NEB","6","27"]]){
    await page.goto(url+"/"+slug+"/");
    await page.locator("#rows .subject-entry").first().waitFor();
    assert.equal(await page.locator('[name="exam"]:checked').inputValue(),exam);
    assert.equal(await page.locator("#count").textContent(),count);
    assert.equal(await page.locator("#credits").textContent(),credits);
    assert.match(await page.locator("h1").textContent(),new RegExp(exam));
    await page.locator("#example").click();
    assert.match(await page.locator("#result").textContent(),/^\d\.\d\d$/);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Mobile overflow on "+slug);
  }
  await page.locator('.brand').click();
  await page.waitForURL(url+"/");
  // Guides are readable, connected by real links and share the saved theme.
  await page.locator('a[href="guides/calculate-gpa/"]').click();
  await page.waitForURL(url+"/guides/calculate-gpa/");
  assert.match(await page.locator("h1").textContent(),/calculate GPA from marks/);
  assert.equal(await page.locator("html").getAttribute("data-theme"),"dark");
  assert.equal(await page.locator("#worked-example tbody tr").count(),6);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Guide mobile overflow");
  await page.locator("#theme").click();
  assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
  await page.locator('a[href="../read-grade-sheet/"]').click();
  await page.waitForURL(url+"/guides/read-grade-sheet/");
  assert.match(await page.locator("h1").textContent(),/read your grade sheet/);
  assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Grade-sheet guide mobile overflow");
  await page.locator(".guide-cta").click();
  await page.waitForURL(url+"/#calculator");
  assert.equal(await page.locator("#count").textContent(),"7");
  // The standalone file must execute under its generated hash-based CSP, even on file://.
  const preview=join(temp,"preview.html");
  execFileSync("python3",[join(root,"build_preview.py"),preview]);
  await page.goto(pathToFileURL(preview).href);
  if(await page.locator("html").getAttribute("data-theme")!=="light")await page.locator("#theme").click();
  await page.locator('[name="mode"][value="grades"]').check();
  await assertMenuContrast(page,"light");
  await page.locator("#example").click();
  assert.match(await page.locator("#result").textContent(),/^\d\.\d\d$/);
  assert.deepEqual(errors,[]);
  console.log("Browser smoke passed: BLE, SEE, NEB, elective changes, grades, PDF, clear, dropdown contrast in both themes, mobile and offline preview.");
}finally{
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
  await rm(temp,{recursive:true,force:true});
}
