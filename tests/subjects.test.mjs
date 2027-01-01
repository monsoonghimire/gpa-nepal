import test from "node:test";
import assert from "node:assert/strict";
import { presets,presetRows,presetTotals,sources } from "../subjects.mjs";
import { calculateGPA,gradeFromMarks } from "../engine.mjs";

for(const p of presets){
  test(p.label+" totals and valid component metadata",()=>{
    const totals=presetTotals(p.id);
    assert.equal(totals.credits,p.exam==="NEB"?27:32);
    assert.equal(totals.subjects,p.exam==="NEB"?6:7);
    assert.equal(totals.full,totals.subjects*100);
    assert.equal(new Set(p.subjects.map(s=>s.id)).size,totals.subjects);
    for(const s of p.subjects){
      assert.equal(s.components.length,2);
      assert.equal(s.components.reduce((sum,c)=>sum+c.full,0),100);
      for(const c of s.components){assert(c.credits>0); assert(c.full>0);}
      for(const key of s.sources) assert(sources[key]);
    }
    for(const key of p.sources) assert(sources[key]);
    if(p.exam==="NEB") assert.equal(new Set(p.subjects.filter(s=>Number.isInteger(s.group)).map(s=>s.group)).size,3);
  });
}
test("Class 12 Science Computer marks: 425/175, 27 credits",()=>{
  const t=presetTotals("neb-science-computer");
  assert.equal(t.theoryFull,425);assert.equal(t.internalFull,175);assert.equal(t.credits,27);
  const computer=presetRows("neb-science-computer").filter(r=>r.subject==="Computer Science");
  assert.deepEqual(computer.map(r=>[r.type,r.full,r.credits]),[["TH",50,2.5],["IN",50,2.5]]);
});
test("Class 12 Science Biology marks: 450/150",()=>{
  const t=presetTotals("neb-science-biology");assert.equal(t.theoryFull,450);assert.equal(t.internalFull,150);
});
test("SEE computer changes the split to 50/50",()=>{
  const t=presetTotals("see-math-computer");assert.equal(t.theoryFull,500);assert.equal(t.internalFull,200);
});
test("SEE optional science CDC worked example 3.66 (weighted 117.2)",()=>{
  const grades=["A","A","A","A","B+","B+","A+","A+","A","A","A+","B+","A+","A"];
  const rows=presetRows("see-math-science").map((r,i)=>({...r,grade:grades[i]}));
  assert.equal(calculateGPA(rows).gpa.toFixed(2),"3.66");
});
test("BLE CDC worked example 3.60 and 350/350 marks",()=>{
  const grades=["A","A+","A","B+","A+","A","A","A+","B+","B+","A","A","A","A"];
  const rows=presetRows("ble-standard").map((r,i)=>({...r,grade:grades[i]}));
  const t=presetTotals("ble-standard");assert.equal(t.theoryFull,350);assert.equal(t.internalFull,350);
  assert.equal(calculateGPA(rows).gpa.toFixed(2),"3.60");
});
test("NEB science example independently calculated",()=>{
  const grades=["A","A+","A","A+","B+","A+","B+","A+","A","A+","A+","A+"];
  const rows=presetRows("neb-science-computer").map((r,i)=>({...r,grade:grades[i]}));
  const expected=(3*3.6+1*4+2.25*3.6+.75*4+3.75*3.2+1.25*4+3.75*3.2+1.25*4+3.75*3.6+1.25*4+2.5*4+2.5*4)/27;
  assert.equal(calculateGPA(rows).gpa.toFixed(2),expected.toFixed(2));
});
test("All A+ across every template equals 4.00",()=>{
  for(const p of presets){const rows=presetRows(p.id).map(r=>({...r,grade:gradeFromMarks(r.full,r.full).grade}));assert.equal(calculateGPA(rows).gpa,4);}
});
test("Bad preset id is rejected",()=>assert.throws(()=>presetRows("not-a-preset")));
