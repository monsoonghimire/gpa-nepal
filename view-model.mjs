import { bands, gradeFromMarks, calculateGPA, validCredits, validFullMarks } from "./engine.mjs";
import { presets } from "./subjects.mjs";

// UI data model. Each subject shows a theory and internal component side by side.
export function makeComponent(data = {}) {
  return { enabled: data.enabled ?? true, credits: String(data.credits ?? ""), full: String(data.full ?? ""), marks:"", grade:"" };
}
export function makeSubject(uid, name = "", components = {}) {
  return { uid, name, TH:makeComponent(components.TH), IN:makeComponent(components.IN) };
}
export function makeCatalogSubject(uid,s) {
  return {...makeSubject(uid,s.name,Object.fromEntries(s.components.map(c=>[c.type,c]))),catalogId:s.id};
}
export function makeTemplate(id) {
  const preset = presets.find(p=>p.id===id);
  if(!preset) throw new Error("Unknown template");
  return preset.subjects.map((s,i)=>makeCatalogSubject("s"+(i+1),s));
}
export function inputGrade(component,mode){
  if(!component.enabled) return {state:"excluded"};
  if(!String(component.credits).trim() || !validCredits(Number(component.credits)))
    return {state:"invalid",message:"Enter credit hours between 0.01 and 100."};
  if(mode==="marks"){
    if(!String(component.full).trim() || !validFullMarks(Number(component.full))) return {state:"invalid",message:"Enter full marks between 1 and 10000."};
    if(!String(component.marks).trim()) return {state:"empty",message:"Enter marks."};
    try {const grade=gradeFromMarks(Number(component.marks),Number(component.full)); return {state:"valid",...grade};}
    catch {return {state:"invalid",message:"Marks must be between 0 and full marks."};}
  }
  if(!component.grade) return {state:"empty",message:"Select a grade."};
  const band=bands.find(([,g])=>g===component.grade);
  return band?{state:"valid",grade:band[1],points:band[2]}:{state:"invalid",message:"Invalid grade."};
}
export function setComponentValue(component,field,value,mode){
  component[field]=value;
  if(field==="marks" || field==="full"){
    try{
      component.grade=String(component.marks).trim()&&String(component.full).trim()
        ?gradeFromMarks(Number(component.marks),Number(component.full)).grade:"";
    }catch{component.grade="";}
  } else if(field==="grade" && mode==="grades") {
    // Letter grades don't uniquely determine marks. Retain previous marks only when consistent.
    try{if(!String(component.marks).trim() || gradeFromMarks(Number(component.marks),Number(component.full)).grade!==value) component.marks="";}
    catch{component.marks="";}
  }
}
export function summarize(subjects,mode){
  const components=[], errors=[], details=[];
  let filled=0, required=0, totalCredits=0;
  for(const s of subjects){
    const local=[], parts={};
    if(!s.name.trim() || s.name.trim().length>100) errors.push({uid:s.uid,field:"name",message:"Enter a subject name (1–100 characters)."});
    const enabled=["TH","IN"].filter(type=>s[type].enabled);
    if(!enabled.length) errors.push({uid:s.uid,field:"enabled",message:"Enable at least one component."});
    for(const type of ["TH","IN"]){
      const c=s[type], info=inputGrade(c,mode);
      parts[type]=info;
      if(info.state==="excluded") continue;
      required++;
      if(validCredits(Number(c.credits))) totalCredits+=Number(c.credits);
      if(info.state!=="valid") {errors.push({uid:s.uid,field:type,message:info.message});continue;}
      filled++;
      const row={subject:s.name,type,credits:Number(c.credits),grade:info.grade};
      local.push(row); components.push(row);
    }
    let localGPA=null, warnings=[];
    if(local.length&&enabled.length===local.length){ const r=calculateGPA(local); localGPA=r.gpa; warnings=r.warnings; }
    details.push({uid:s.uid,parts,gpa:localGPA,warnings});
  }
  if(!subjects.length || !required) errors.push({uid:null,field:"subject",message:"Add a credit-bearing subject."});
  if(errors.length) return {state:"incomplete",gpa:null,required,filled,credits:totalCredits,details,errors,warnings:[]};
  const result=calculateGPA(components);
  return {state:result.gpa===null?"ng":"complete",required,filled,details,errors:[],...result};
}
