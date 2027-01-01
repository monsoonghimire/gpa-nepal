import test from "node:test";
import assert from "node:assert/strict";
import { makeTemplate,makeSubject } from "../view-model.mjs";
import { makeReportData,buildImagePdf } from "../report.mjs";
const filled=(mode="marks")=>makeTemplate("neb-science-computer").map(s=>{
  for(const t of ["TH","IN"]){s[t].marks=s[t].full;s[t].grade="A+";}
  return s;
});
test("Report includes name, exact marks, GPA and mandatory watermark",()=>{
  const report=makeReportData(filled(),"marks"," Example Student ","NEB",new Date("2027-01-01T00:00:00Z"));
  assert.equal(report.name,"Example Student");assert.equal(report.result,"4.00");assert.equal(report.credits,27);
  assert.equal(report.rows[0].parts.TH.marks,75);
  assert.equal(report.rows[5].parts.TH.full,50);
  assert.match(report.disclaimer,/not an official/i);assert.equal(report.watermark,"Grade calculator by Monsoon");
});
test("Grade mode never exports inferred or previous marks",()=>{
  const report=makeReportData(filled(),"grades","Example","NEB");
  for(const r of report.rows)for(const type of ["TH","IN"]){assert.equal(r.parts[type].marks,null);assert.equal(r.parts[type].full,null);}
});
test("Incomplete and missing-name downloads rejected",()=>{
  assert.throws(()=>makeReportData(makeTemplate("ble-standard"),"marks","Example","BLE"));
  assert.throws(()=>makeReportData(filled(),"marks","  ","NEB"));
});
test("NG report contains no numeric GPA",()=>{
  const s=filled();s[1].IN.grade="D";
  const report=makeReportData(s,"grades","Example","NEB");
  assert.equal(report.result,"NG");assert.equal(report.rows[1].gp,"NG");
});
test("Report indicates excluded components without fake grades",()=>{
  const s=makeSubject("x","Custom",{TH:{credits:3,full:100},IN:{enabled:false}});s.TH.grade="A";
  assert.equal(makeReportData([s],"grades","Example","SEE").rows[0].parts.IN,null);
});
test("PDF contains correct byte offsets, xref and page list",()=>{
  const fake={bytes:new Uint8Array([255,216,0,255,217]),width:1240,height:1754};
  const pdf=buildImagePdf([fake,fake]);
  const str=Buffer.from(pdf).toString("latin1");
  const xref=Number(str.match(/startxref\n(\d+)/)[1]);assert.equal(str.slice(xref,xref+4),"xref");
  const lines=str.slice(xref).split("\n");assert.equal(lines[1],"0 9");
  for(let i=1;i<=8;i++){const offset=Number(lines[i+2].slice(0,10));assert(str.startsWith(i+" 0 obj",offset));}
  assert.match(str,/\/Count 2/);
});

test("Report uses verified class 12 codes, serial numbers and mark totals",()=>{
  const r=makeReportData(filled(),"marks","Example","NEB",new Date("2027-01-01T00:00:00Z"),"DEMO-012");
  assert.deepEqual(r.rows.map(x=>x.code),["0041","0021","1021","3021","0081","4281"]);
  assert.deepEqual(r.rows.map(x=>x.number),[1,2,3,4,5,6]);
  assert.deepEqual(r.marksSummary,{TH:{obtained:425,full:425},IN:{obtained:175,full:175},total:{obtained:600,full:600}});
  assert.equal(r.symbolNumber,"DEMO-012");
});
test("SEE report codes include standard core and both optional subjects",()=>{
  const s=makeTemplate("see-math-computer");
  for(const row of s)for(const t of ["TH","IN"])row[t].grade="A";
  const r=makeReportData(s,"grades","Example","SEE");
  assert.deepEqual(r.rows.map(x=>x.code),["1021","1011","1031","1041","1051","2021","3031"]);
  assert.equal(r.marksSummary,null);
});
test("No invented BLE or custom renamed subject codes",()=>{
  const s=makeTemplate("ble-standard");
  for(const row of s)for(const t of ["TH","IN"])row[t].grade="A";
  assert(makeReportData(s,"grades","Example","BLE").rows.every(x=>x.code===null));
  const renamed=filled();renamed[0].name="Another subject";
  assert.equal(makeReportData(renamed,"grades","Example","NEB").rows[0].code,null);
});
test("Symbol number remains optional; control characters rejected",()=>{
  assert.equal(makeReportData(filled(),"marks","Example","NEB").symbolNumber,"");
  assert.throws(()=>makeReportData(filled(),"marks","Example","NEB",new Date(),"A\nB"));
});
