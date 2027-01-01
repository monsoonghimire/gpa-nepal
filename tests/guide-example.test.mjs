import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gradeFromMarks,calculateGPA} from "../engine.mjs";
import {presets} from "../subjects.mjs";

test("Published Class 12 guide example agrees with prescribed marks, credits and the calculator engine",()=>{
  const html=readFileSync(new URL("../guides/calculate-gpa/index.html",import.meta.url),"utf8");
  const table=html.match(/<table[^>]+id="worked-example">[\s\S]+?<\/table>/)[0];
  const body=table.match(/<tbody>([\s\S]+?)<\/tbody>/)[1];
  const regex=/<tr><th scope="row">([^<]+)<\/th><td>(\d+)\/(\d+) · ([A-Z+]+)<\/td><td>(\d+)\/(\d+) · ([A-Z+]+)<\/td><td>([\d.]+) \/ ([\d.]+)<\/td><td>([\d.]+)<\/td><\/tr>/g;
  const rows=[...body.matchAll(regex)];
  const preset=presets.find(p=>p.id==="neb-science-computer");
  assert.equal(rows.length,preset.subjects.length);
  const components=[];
  let total=0;
  for(const [,name,tm,tf,tg,im,inf,ig,tc,ic,subtotal] of rows){
    const subject=preset.subjects.find(s=>s.name===name);
    assert(subject,name);
    const [theory,internal]=subject.components;
    assert.equal(+tf,theory.full);assert.equal(+inf,internal.full);
    assert.equal(+tc,theory.credits);assert.equal(+ic,internal.credits);
    const t=gradeFromMarks(+tm,+tf),i=gradeFromMarks(+im,+inf);
    assert.equal(t.grade,tg);assert.equal(i.grade,ig);
    const weighted=t.points*(+tc)+i.points*(+ic);
    assert.equal(weighted.toFixed(2),subtotal);
    total+=weighted;
    components.push({subject:name,type:"TH",credits:+tc,grade:tg},{subject:name,type:"IN",credits:+ic,grade:ig});
  }
  const result=calculateGPA(components);
  assert.equal(result.credits,27);
  assert.equal(total.toFixed(2),"98.70");
  assert.equal(result.gpa.toFixed(2),"3.66");
  assert.match(table,/<td>27 credits<\/td><td>98\.70<\/td>/);
  assert.match(html,/<strong>3\.66 <small>\/ 4\.00<\/small>/);
});
