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
  "/report.mjs":"report.mjs","/app.mjs":"app.mjs"};
const server=createServer(async(req,res)=>{
  const file=assets[new URL(req.url,"http://localhost").pathname];
  if(!file){res.writeHead(404).end();return;}
  const type=file.endsWith(".mjs")?"text/javascript":file.endsWith(".css")?"text/css":"text/html";
  res.writeHead(200,{"Content-Type":type+"; charset=utf-8"}).end(await readFile(join(root,file)));
});
const temp=await mkdtemp(join(tmpdir(),"gpa-nepal-qa-"));
let browser;
try{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const url="http://127.0.0.1:"+server.address().port;
  browser=await chromium.launch({headless:true});
  const context=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true});
  const page=await context.newPage(), errors=[];
  page.on("pageerror",e=>errors.push(String(e)));
  page.on("console",msg=>{if(msg.type()==="error"&&/Content Security Policy/i.test(msg.text()))errors.push(msg.text());});
  page.on("dialog",d=>d.accept());
  await page.goto(url);
  assert.equal(await page.locator("#count").textContent(),"7");
  assert.equal(await page.locator("#result").textContent(),"—");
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
  await page.setViewportSize({width:360,height:800});
  await page.locator('[name="exam"][value="SEE"]').check();
  await page.locator("#example").click();
  assert.equal(await page.locator("#count").textContent(),"7");
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Mobile horizontal overflow");
  // The standalone file must execute under its generated hash-based CSP, even on file://.
  const preview=join(temp,"preview.html");
  execFileSync("python3",[join(root,"build_preview.py"),preview]);
  await page.goto(pathToFileURL(preview).href);
  await page.locator("#example").click();
  assert.match(await page.locator("#result").textContent(),/^\d\.\d\d$/);
  assert.deepEqual(errors,[]);
  console.log("Browser smoke passed: BLE, SEE, NEB, elective changes, grades, PDF, clear, theme, mobile and offline preview.");
}finally{
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
  await rm(temp,{recursive:true,force:true});
}
