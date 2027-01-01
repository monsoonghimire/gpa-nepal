import test from "node:test";
import assert from "node:assert/strict";
import { gradeFromMarks, calculateGPA } from "../engine.mjs";
for (const [mark,grade] of [[100,"A+"],[90,"A+"],[89.99,"A"],[80,"A"],[70,"B+"],[60,"B"],[50,"C+"],[40,"C"],[35,"D"],[34.99,"NG"],[0,"NG"]]) {
  test("Boundary "+mark,()=>assert.equal(gradeFromMarks(mark,100).grade,grade));
}
test("Scaled marks",()=>assert.equal(gradeFromMarks(60,75).grade,"A"));
test("Invalid marks",()=>{for(const args of [[76,75],[-1,75],[0,0],[NaN,75],["60",75]]) assert.throws(()=>gradeFromMarks(...args));});
const r=(grade,credits,type="TH")=>({grade,credits,type,subject:"Example"});
test("Weighted GPA",()=>assert.equal(calculateGPA([r("A",3.75),r("A+",1.25,"IN")]).gpa,3.7));
test("Theory NG",()=>assert.equal(calculateGPA([r("NG",3.75),r("A+",1.25,"IN")]).gpa,null));
test("Internal D is below certificate minimum",()=>assert.equal(calculateGPA([r("A+",3.75),r("D",1.25,"IN")]).gpa,null));
test("Minimum grades",()=>assert.equal(calculateGPA([r("D",1),r("C",1,"IN")]).gpa,1.8));
test("Invalid credits and missing grades",()=>{for(const rows of [[],[r("A",0)],[r("",1)],[r("X",1)],[r("A",NaN)]]) assert.throws(()=>calculateGPA(rows));});
test("CDC companion booklet Grade 8 worked example",()=>{
  const pairs=[["A","A+",2.5],["A","B+",2.5],["A+","A",2.5],["A","A+",2.5],["B+","B+",2.5],["A","A",1.5],["A","A",2]];
  const x=calculateGPA(pairs.flatMap(([a,b,c])=>[r(a,c),r(b,c,"IN")]));
  assert.equal(x.credits,32); assert.equal(x.gpa.toFixed(2),"3.60");
});

test("Extreme custom full marks and credit hours are rejected safely",()=>{
  assert.throws(()=>gradeFromMarks(1e300,1e308));
  assert.throws(()=>calculateGPA([r("A+",1e308)]));
  assert.throws(()=>calculateGPA([r("A+",0.00001)]));
});
test("Independent synthetic 27-credit GPA regression",()=>{
  // Synthetic grades; no real student's grades or identifiers are included.
  const rows=[r("A",2.25),r("B+",.75,"IN"),r("B+",3),r("B+",1,"IN"),
    r("B",3.75),r("B+",1.25,"IN"),r("B+",3.75),r("B+",1.25,"IN"),
    r("B+",2.5),r("B+",2.5,"IN"),r("B+",3.75),r("B+",1.25,"IN")];
  const result=calculateGPA(rows);
  assert.equal(result.credits,27);
  assert.equal(result.gpa.toFixed(2),"3.18");
});
