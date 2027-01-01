import test from "node:test";
import assert from "node:assert/strict";
import { choiceCatalog,getChoiceSlots,presets,sources } from "../subjects.mjs";
import { makeTemplate,makeCatalogSubject,summarize } from "../view-model.mjs";
const slots=(exam,id)=>getChoiceSlots(exam,makeTemplate(id).map(s=>s.catalogId));
test("Every catalog entry has positive marks and credits with cited data",()=>{
  for(const catalog of Object.values(choiceCatalog)){
    assert.equal(new Set(catalog.map(s=>s.id)).size,catalog.length);
    for(const s of catalog){
      assert.equal(s.components.reduce((a,c)=>a+c.full,0),100);
      for(const c of s.components){assert(c.full>0);assert(c.credits>0);}
      for(const key of s.sources)assert(sources[key]);
    }
  }
});
test("Every standard preset's selected option is valid in its dropdown",()=>{
  for(const p of presets){
    const rows=makeTemplate(p.id);
    const supported=getChoiceSlots(p.exam,rows.map(s=>s.catalogId));
    assert.equal(supported.length,p.exam==="NEB"?4:p.exam==="SEE"?2:1);
    for(const slot of supported)assert(slot.options.some(c=>c.id===rows[slot.index].catalogId));
  }
});
test("NEB group 2 has Population Studies and computer with different marks splits",()=>{
  const population=choiceCatalog.NEB.find(s=>s.id==="neb-2241");
  assert.equal(population.group,2);
  assert.deepEqual(population.components.map(c=>[c.full,c.credits]),[[75,3.75],[25,1.25]]);
  assert.deepEqual(choiceCatalog.NEB.find(s=>s.id==="neb-4281").components.map(c=>[c.full,c.credits]),[[50,2.5],[50,2.5]]);
});
test("NEB choices exclude occupied elective groups and compulsory duplicate names",()=>{
  const list=slots("NEB","neb-science-computer");
  const group1=list.find(s=>s.index===2);
  assert(group1.options.some(c=>c.group===4));
  assert(group1.options.every(c=>[1,4].includes(c.group)));
  assert(!group1.options.some(c=>c.id==="neb-4021"));
});
test("Changing to group 4 blocks its duplicate and frees old group",()=>{
  const students=makeTemplate("neb-science-computer");
  const applied=choiceCatalog.NEB.find(c=>c.id==="neb-4041");
  students[2]=makeCatalogSubject(students[2].uid,applied);
  const list=getChoiceSlots("NEB",students.map(s=>s.catalogId));
  const group3=list.find(s=>s.index===3);
  assert(group3.options.some(c=>c.group===1));
  assert(group3.options.every(c=>c.group!==4));
  assert.equal(summarize(students,"marks").credits,27);
});
test("SEE separates optional I Population and optional II Computer and Accounts",()=>{
  const [first,second]=slots("SEE","see-math-computer");
  assert(first.options.some(c=>c.name==="Population Education"));
  assert(first.options.every(c=>c.group===1));
  assert(second.options.some(c=>c.name==="Office Management & Account"));
  assert(second.options.every(c=>c.group===2));
});
test("BLE offers local subjects with confirmation",()=>{
  assert(slots("BLE","ble-standard")[0].options.every(c=>c.localConfirmation));
});
test("Replacing a catalog subject does not carry old scores",()=>{
  const students=makeTemplate("see-math-computer");
  students[0].TH.marks="70";students[5].TH.marks="65";
  const chosen=choiceCatalog.SEE.find(s=>s.name==="Population Education");
  students[5]=makeCatalogSubject(students[5].uid,chosen);
  assert.equal(students[5].TH.marks,"");
  assert.equal(students[0].TH.marks,"70");
  assert.equal(summarize(students,"marks").credits,32);
});
