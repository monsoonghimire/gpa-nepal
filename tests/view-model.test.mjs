import test from "node:test";
import assert from "node:assert/strict";
import { makeSubject,makeTemplate,inputGrade,setComponentValue,summarize } from "../view-model.mjs";
import { presets } from "../subjects.mjs";

const fill=(subjects,grade="A+")=>{for(const s of subjects){for(const type of ["TH","IN"]){s[type].grade=grade;}}return subjects;};
test("Every template groups two components per subject",()=>{
  for(const preset of presets){const s=makeTemplate(preset.id);assert.equal(s.length,preset.exam==="NEB"?6:7);assert.equal(summarize(s,"marks").required,s.length*2);}
});
test("Blank form never displays zero GPA",()=>{
  const r=summarize(makeTemplate("neb-science-computer"),"marks");assert.equal(r.state,"incomplete");assert.equal(r.filled,0);assert.equal(r.required,12);assert.equal(r.gpa,null);assert.equal(r.credits,27);
});
test("Incomplete grade form never calculates a partial GPA",()=>{
  const s=fill(makeTemplate("see-math-computer"));s[0].TH.grade="";const r=summarize(s,"grades");assert.equal(r.filled,13);assert.equal(r.gpa,null);
});
test("Every template gets 4.00 when all components have A+",()=>{
  for(const p of presets){const r=summarize(fill(makeTemplate(p.id)),"grades");assert.equal(r.state,"complete");assert.equal(r.gpa,4);}
});
test("Marks mode reproduces grade-mode results",()=>{
  const s=makeTemplate("neb-science-computer");for(const row of s)for(const type of ["TH","IN"])setComponentValue(row[type],"marks",String(Number(row[type].full)*(type==="TH"?.8:1)),"marks");
  const a=summarize(s,"marks"),b=summarize(s,"grades");assert.equal(a.gpa,b.gpa);assert.equal(a.gpa.toFixed(2),"3.72");
});
test("Marks convert to a letter grade without rounding percentage",()=>{
  const c=makeTemplate("neb-science-computer")[0].TH;
  setComponentValue(c,"marks","53","marks");assert.equal(c.grade,"B+");
  setComponentValue(c,"marks","67.49","marks");assert.equal(c.grade,"A");
});
test("Grade changes cannot fabricate marks; consistent previous marks retained",()=>{
  const c=makeTemplate("neb-science-computer")[0].TH;setComponentValue(c,"marks","60","marks");
  setComponentValue(c,"grade","A","grades");assert.equal(c.marks,"60");
  setComponentValue(c,"grade","B+","grades");assert.equal(c.marks,"");assert.equal(c.grade,"B+");
});
test("Marks out of range and nonpositive credit hours rejected",()=>{
  const c=makeTemplate("neb-science-computer")[0].TH;setComponentValue(c,"marks","76","marks");
  assert.equal(inputGrade(c,"marks").state,"invalid");c.credits="0";assert.equal(inputGrade(c,"grades").state,"invalid");
});
test("NG and minimum internal grade prevent full GPA",()=>{
  const s=fill(makeTemplate("ble-standard"));s[0].IN.grade="D";
  let r=summarize(s,"grades");assert.equal(r.state,"ng");assert.equal(r.gpa,null);assert.equal(r.details[0].warnings.length,1);
  s[0].IN.grade="A+";s[0].TH.grade="NG";r=summarize(s,"grades");assert.equal(r.state,"ng");
});
test("Custom single-component subject allowed if explicitly selected",()=>{
  const s=makeSubject("x","Custom",{TH:{credits:3,full:100},IN:{enabled:false}});s.TH.grade="A";
  const r=summarize([s],"grades");assert.equal(r.state,"complete");assert.equal(r.required,1);assert.equal(r.gpa,3.6);assert.equal(r.credits,3);
});
test("Subject with no enabled components is rejected",()=>{
  const s=makeSubject("x","Custom",{TH:{enabled:false},IN:{enabled:false}});assert.equal(summarize([s],"grades").state,"incomplete");
});
test("Missing custom subject name is rejected",()=>{
  const s=makeSubject("x","",{TH:{credits:3,full:75},IN:{credits:1,full:25}});fill([s]);
  assert.equal(summarize([s],"grades").state,"incomplete");
});
test("No subjects never calculate GPA",()=>assert.equal(summarize([],"grades").state,"incomplete"));
test("Official BLE 3.60 and SEE 3.66 samples preserved",()=>{
  for(const [id,grades,expected] of [
      ["ble-standard",["A","A+","A","B+","A+","A","A","A+","B+","B+","A","A","A","A"],"3.60"],
      ["see-math-science",["A","A","A","A","B+","B+","A+","A+","A","A","A+","B+","A+","A"],"3.66"]
  ]){
    const s=makeTemplate(id);s.forEach((row,i)=>{row.TH.grade=grades[i*2];row.IN.grade=grades[i*2+1]});assert.equal(summarize(s,"grades").gpa.toFixed(2),expected);
  }
});

test("Extreme custom credit and full-mark values produce actionable errors rather than an invalid GPA",()=>{
  const s=makeTemplate("neb-science-computer");
  s[0].TH.credits="1e308";
  assert.equal(inputGrade(s[0].TH,"grades").state,"invalid");
  assert.equal(summarize(s,"grades").state,"incomplete");
  s[0].TH.credits="3";s[0].TH.full="1e308";
  assert.equal(inputGrade(s[0].TH,"marks").state,"invalid");
});
