import { bands, validCredits, validFullMarks } from "./engine.mjs";
import { presets, sources, choiceCatalog, getChoiceSlots } from "./subjects.mjs";
import { makeSubject,makeTemplate,makeCatalogSubject,setComponentValue,summarize } from "./view-model.mjs";

import { makeReportData, downloadReport } from "./report.mjs";

const $=selector=>document.querySelector(selector);
const rows=$("#rows");
const classNames={BLE:"Class 8",SEE:"Class 10",NEB:"Class 12"};
let exam="BLE", mode="marks", activePreset="ble-standard", sourcePreset=activePreset;
let subjects=makeTemplate(activePreset), nextId=100, attempted=false, lastSummary;
const openEditors=new Set();
const gradeOptions='<option value="">—</option>'+bands.map(([,g])=>'<option>'+g+'</option>').join("");

function filledEntries(){return subjects.some(s=>["TH","IN"].some(t=>s[t].marks.trim()||s[t].grade));}
function confirmReplace(){return !filledEntries()||window.confirm("Replace the current subjects and entries?");}
function labelFor(type){return type==="TH"?"Theory":"Internal";}
function setTemplate(id){
  activePreset=id; sourcePreset=id;
  subjects=makeTemplate(id);
  openEditors.clear(); attempted=false;
  $("#preset").value=id;
  render(); updateTemplateInfo();
}
function updatePresetOptions(){
  $("#preset").replaceChildren();
  for(const p of presets.filter(p=>p.exam===exam)) $("#preset").add(new Option(p.label,p.id));
  $("#preset").add(new Option("Choose subjects","guided"));
  $("#preset").add(new Option("Custom subjects (manual)",""));
  $("#preset").value=activePreset;
}
function updateTemplateInfo(){
  const p=presets.find(p=>p.id===sourcePreset);
  $("#template-note").textContent=activePreset && p ? p.note : "Custom entry · confirm all required credit-bearing subjects, marks and credits.";
  renderChoices();
  $("#template-note").hidden=!$("#subject-choices").hidden;
  $("#add").hidden=Boolean(activePreset);
  $("#preset-sources").replaceChildren();
  if(!p){$("#preset-sources").textContent="Check your school or municipality's current grade sheet.";return;}
  const selectedSources=subjects.flatMap(s=>choiceCatalog[exam].find(c=>c.id===s.catalogId)?.sources??[]);
  for(const key of new Set([...p.sources,...selectedSources])){
    const link=document.createElement("a");link.href=sources[key].url;link.textContent=sources[key].title+" ↗";link.target="_blank";link.rel="noopener noreferrer";$("#preset-sources").append(link);
  }
}
function renderChoices(){
  const slots=activePreset?getChoiceSlots(exam,subjects.map(s=>s.catalogId)):[];
  $("#subject-choices").hidden=!slots.length;
  $("#choice-fields").replaceChildren();
  const presetNote=presets.find(p=>p.id===sourcePreset)?.note??"Match your registered subjects and credits.";
  const choiceNote=exam==="NEB"?"Select three electives from distinct groups. ":exam==="SEE"?"Choose one from each optional group. Use Custom subjects for other registered options. ":"";
  $("#choice-note").textContent=choiceNote+presetNote;
  for(const slot of slots){
    const label=document.createElement("label"), select=document.createElement("select");
    label.textContent=slot.label;
    select.dataset.choiceIndex=slot.index;
    const groups=new Map();
    for(const item of slot.options){
      const option=new Option(item.name,item.id);
      if(exam==="NEB"&&typeof item.group==="number"){
        if(!groups.has(item.group)){const group=document.createElement("optgroup");group.label="Group "+item.group;groups.set(item.group,group);select.append(group);}
        groups.get(item.group).append(option);
      }else select.append(option);
    }
    select.value=subjects[slot.index].catalogId;
    label.append(select);$("#choice-fields").append(label);
  }
}
$("#choice-fields").addEventListener("change",e=>{
  const select=e.target;if(!select.matches("select[data-choice-index]"))return;
  const index=Number(select.dataset.choiceIndex),old=subjects[index];
  if(!old||old.catalogId===select.value)return;
  const slot=getChoiceSlots(exam,subjects.map(s=>s.catalogId)).find(x=>x.index===index);
  const replacement=slot?.options.find(x=>x.id===select.value);
  if(!replacement){renderChoices();return;}
  if(["TH","IN"].some(type=>old[type].marks.trim()||old[type].grade)&&!window.confirm("Replace "+old.name+"? Only its entered scores will be cleared.")){select.value=old.catalogId;return;}
  subjects[index]=makeCatalogSubject(old.uid,replacement);
  openEditors.delete(old.uid);activePreset="guided";$("#preset").value=activePreset;attempted=false;
  render();updateTemplateInfo();
  $("#choice-fields").querySelector('[data-choice-index="'+index+'"]')?.focus();
});
function markCustom(){
  if(activePreset){activePreset="";$("#preset").value="";updateTemplateInfo();}
}
function scoreMarkup(type,enabled){
  const cellClass=type==="TH"?"theory-cell":"internal-cell";
  return '<div class="'+cellClass+'"><span class="part-label">'+labelFor(type)+'</span>'+
    (enabled?'<div class="score-field" data-part="'+type+'">'+(mode==="marks"
      ?'<input type="number" min="0" step="any" inputmode="decimal" placeholder="—" data-type="'+type+'" data-field="marks"><span class="max"></span>'
      :'<select data-type="'+type+'" data-field="grade">'+gradeOptions+'</select>')+
      '</div><div class="component-hint" data-hint="'+type+'"></div>':'<div class="excluded">Not included</div>')+'</div>';
}
function editComponentMarkup(type){
  return '<div class="edit-component"><label class="include"><input type="checkbox" data-type="'+type+'" data-field="enabled"> Include '+labelFor(type)+'</label><label>Full marks<input type="number" min="1" max="10000" step="any" data-type="'+type+'" data-field="full"></label><label>Credits<input type="number" min="0.01" max="100" step="any" data-type="'+type+'" data-field="credits"></label></div>';
}
function rowElement(s){
  const entry=document.createElement("div");entry.className="subject-entry";entry.dataset.uid=s.uid;
  entry.innerHTML='<div class="subject-row"><div class="subject-name"><span class="subject-name-text"></span><span class="subject-meta"></span></div>'+
  scoreMarkup("TH",s.TH.enabled)+scoreMarkup("IN",s.IN.enabled)+'<div class="subject-gp">—</div><div class="subject-actions"><button type="button" class="settings" aria-label="Edit subject" title="Edit subject settings" aria-expanded="false">⋯</button></div></div>'+
  '<div class="edit-panel" hidden><label>Subject name<input type="text" maxlength="100" data-field="name" placeholder="Subject name"></label><div class="edit-grid">'+editComponentMarkup("TH")+editComponentMarkup("IN")+'</div><button class="remove" type="button">Remove subject</button></div>';
  for(const input of entry.querySelectorAll("[data-field]")){
    const {type,field}=input.dataset;
    if(type){
      if(field==="enabled") input.checked=s[type].enabled;
      else input.value=s[type][field];
      if(field==="marks"||field==="grade") input.setAttribute("aria-label",s.name+" "+labelFor(type)+" "+field);
    }else input.value=s[field];
  }
  entry.querySelector(".edit-panel").hidden=!openEditors.has(s.uid);
  entry.querySelector(".settings").setAttribute("aria-expanded",String(openEditors.has(s.uid)));
  return entry;
}
function render(){
  rows.replaceChildren(...subjects.map(rowElement));
  refresh();
}
function formatCredits(value){return Number(value.toFixed(4)).toString();}
function refresh(){
  lastSummary=summarize(subjects,mode);
  const result=lastSummary;
  for(const s of subjects){
    const el=rows.querySelector('[data-uid="'+s.uid+'"]');
    if(!el)continue;
    const detail=result.details.find(d=>d.uid===s.uid);
    el.querySelector(".subject-name-text").textContent=s.name.trim()||"New subject";
    const credits=["TH","IN"].filter(t=>s[t].enabled).reduce((sum,t)=>sum+(validCredits(Number(s[t].credits))?Number(s[t].credits):0),0);
    el.querySelector(".subject-meta").textContent=formatCredits(credits)+" credit hours";
    el.querySelector(".settings").setAttribute("aria-label","Edit "+(s.name||"new subject")+" settings");
    for(const type of ["TH","IN"]){
      const part=el.querySelector('[data-part="'+type+'"]');
      if(!part)continue;
      const info=detail.parts[type], hint=el.querySelector('[data-hint="'+type+'"]');
      const score=part.querySelector("[data-field]");
      score.setAttribute("aria-label",(s.name||"New subject")+" "+labelFor(type)+" "+score.dataset.field);
      if(mode==="marks"){part.querySelector(".max").textContent=s[type].full?"/ "+s[type].full:"";if(s[type].full) score.max=s[type].full;else score.removeAttribute("max");}
      const below=info.state==="valid"&&(info.points===null||(type==="IN"&&info.points<2));
      const hasInvalid=info.state==="invalid"||(attempted&&info.state==="empty");
      part.classList.toggle("invalid",hasInvalid||below);
      score.setAttribute("aria-invalid",String(hasInvalid||below));
      hint.classList.toggle("error",hasInvalid||below);
      hint.textContent=below?info.grade+" · Below minimum":hasInvalid?info.message:info.state==="valid"&&mode==="marks"?info.grade:"";
    }
    const gp=el.querySelector(".subject-gp");
    gp.textContent=detail.warnings.length?"NG":detail.gpa!==null?detail.gpa.toFixed(2):"—";
    gp.classList.toggle("invalid",detail.warnings.length>0);
    gp.title="Weighted grade point for this subject";
  }
  $("#result-exam").textContent=exam+" · "+classNames[exam];
  $("#count").textContent=subjects.length;
  $("#credits").textContent=formatCredits(result.credits??0);
  $("#progress-label").textContent=result.filled+" / "+result.required;
  $("#completion").max=Math.max(1,result.required);$("#completion").value=result.filled;
  $("#completion").textContent=result.filled+" of "+result.required;
  updateDownloadAvailability();
  $("#warnings").hidden=result.state!=="ng";
  $("#warnings").textContent=result.state==="ng"?result.warnings.join("; ")+".": "";
  $("#result").textContent=result.state==="complete"?result.gpa.toFixed(2):result.state==="ng"?"NG":"—";
  $("#status").textContent=result.state==="complete"?"Weighted across "+formatCredits(result.credits)+" credit hours.":result.state==="ng"?"Numeric GPA withheld: minimum grade not met.":attempted?result.errors[0]?.message??"Complete your subject entries.":"Complete your subject entries to see your GPA.";
}

rows.addEventListener("input",e=>{
  const input=e.target;
  if(!input.matches("[data-field]")||input.dataset.field==="enabled")return;
  const entry=input.closest(".subject-entry"),s=subjects.find(x=>x.uid===entry.dataset.uid);
  const {field,type}=input.dataset;
  if(type){setComponentValue(s[type],field,input.value,mode);if(field==="credits"||field==="full")markCustom();}
  else {s[field]=input.value;markCustom();}
  refresh();
});
rows.addEventListener("change",e=>{
  const input=e.target;
  if(!input.matches('[data-field="enabled"]'))return;
  const s=subjects.find(x=>x.uid===input.closest(".subject-entry").dataset.uid);
  s[input.dataset.type].enabled=input.checked;markCustom();render();
  rows.querySelector('[data-uid="'+s.uid+'"] .edit-panel [data-type="'+input.dataset.type+'"][data-field="enabled"]').focus();
});
rows.addEventListener("click",e=>{
  const button=e.target.closest("button");if(!button)return;
  const entry=button.closest(".subject-entry"), uid=entry.dataset.uid;
  if(button.classList.contains("settings")){
    const open=!openEditors.has(uid);
    if(open)openEditors.add(uid);else openEditors.delete(uid);
    entry.querySelector(".edit-panel").hidden=!open;button.setAttribute("aria-expanded",String(open));
  }else if(button.classList.contains("remove")){
    subjects=subjects.filter(s=>s.uid!==uid);openEditors.delete(uid);markCustom();render();$("#add").focus();
  }
});
$("#add").addEventListener("click",()=>{
  const s=makeSubject("custom"+nextId++);
  subjects.push(s);openEditors.add(s.uid);markCustom();render();
  rows.querySelector('[data-uid="'+s.uid+'"] [data-field="name"]').focus();
});
$("#clear").addEventListener("click",()=>{
  for(const s of subjects)for(const type of ["TH","IN"]){s[type].marks="";s[type].grade="";}
  $("#student-name").value="";$("#symbol-number").value="";
  attempted=false;render();
});
$("#preset").addEventListener("change",()=>{
  const selected=$("#preset").value;
  if(!selected){markCustom();return;}
  if(selected==="guided"){
    if(activePreset){activePreset="guided";updateTemplateInfo();return;}
    if(!confirmReplace()){$("#preset").value=activePreset;return;}
    setTemplate(presets.find(x=>x.exam===exam).id);
    activePreset="guided";$("#preset").value="guided";updateTemplateInfo();return;
  }
  if(!confirmReplace()){$("#preset").value=activePreset;return;}
  setTemplate(selected);
});
document.querySelectorAll('[name="exam"]').forEach(input=>input.addEventListener("change",()=>{
  if(input.value===exam)return;
  if(!confirmReplace()){$('[name="exam"][value="'+exam+'"]').checked=true;return;}
  exam=input.value;
  const p=presets.find(x=>x.exam===exam);
  activePreset=p.id;updatePresetOptions();setTemplate(p.id);
}));
document.querySelectorAll('[name="mode"]').forEach(input=>input.addEventListener("change",()=>{
  mode=input.value;attempted=false;render();
}));
$("#example").addEventListener("click",()=>{
  if(!confirmReplace())return;
  const p=presets.find(x=>x.id===sourcePreset&&x.exam===exam)||presets.find(x=>x.exam===exam);
  if(activePreset==="guided"){attempted=false;}else setTemplate(p.id);
  for(const [i,s] of subjects.entries()){
    for(const type of ["TH","IN"]){
      const c=s[type], percent=type==="TH"?[.86,.79,.83,.9,.76,.92,.84][i%7]:.96;
      setComponentValue(c,"marks",String(Math.round(Number(c.full)*percent*100)/100),"marks");
    }
  }
  attempted=true;render();
});
$("#gpa-form").addEventListener("submit",e=>{
  e.preventDefault();attempted=true;refresh();
  if(lastSummary.state==="incomplete"){
    const err=lastSummary.errors[0];
    if(!err.uid){$("#add").focus();return;}
    const entry=rows.querySelector('[data-uid="'+err.uid+'"]');
    if(err.field==="name"||err.field==="enabled"){
      openEditors.add(err.uid);entry.querySelector(".edit-panel").hidden=false;entry.querySelector(".settings").setAttribute("aria-expanded","true");
      entry.querySelector(err.field==="name"?'[data-field="name"]':'[data-field="enabled"]').focus();return;
    }
    const s=subjects.find(x=>x.uid===err.uid),c=s[err.field],needSettings=!validCredits(Number(c.credits))||(mode==="marks"&&!validFullMarks(Number(c.full)));
    if(needSettings){openEditors.add(err.uid);entry.querySelector(".edit-panel").hidden=false;entry.querySelector(".settings").setAttribute("aria-expanded","true");entry.querySelector('[data-type="'+err.field+'"][data-field="'+(!validCredits(Number(c.credits))?"credits":"full")+'"]').focus();}
    else entry.querySelector('[data-part="'+err.field+'"] [data-field]').focus();
  }else if(window.matchMedia("(max-width:780px)").matches){document.querySelector(".result-panel").scrollIntoView({block:"start"});}
});
function updateDownloadAvailability(){
  const ready=lastSummary?.state==="complete"||lastSummary?.state==="ng";
  const name=$("#student-name").value.trim();
  $("#download").disabled=!ready||!name;
  $("#download-status").textContent=!ready?"Complete the calculator to download your PDF.":!name?"Enter your name to download your PDF.":"Unofficial, watermarked PDF · generated on this device.";
}
$("#student-name").addEventListener("input",updateDownloadAvailability);
$("#download").addEventListener("click",()=>{
  try{
    const data=makeReportData(subjects,mode,$("#student-name").value,exam,new Date(),$("#symbol-number").value);
    downloadReport(data);
    $("#download-status").textContent="PDF download initiated.";
  }catch(error){
    $("#download-status").textContent="Unable to create the report. "+error.message;
  }
});
function setTheme(theme){
  document.documentElement.dataset.theme=theme;
  $("#theme-icon").textContent=theme==="dark"?"☀":"☾";
  $("#theme").setAttribute("aria-label","Switch to "+(theme==="dark"?"light":"dark")+" mode");
  try{localStorage.setItem("gpa-nepal-theme",theme);}catch{}
}
$("#theme").addEventListener("click",()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
try{setTheme(localStorage.getItem("gpa-nepal-theme")==="dark"?"dark":"light");}catch{setTheme("light");}
for(const [i,[min,grade,point]] of bands.entries()){
  const tr=document.createElement("tr");
  const range=i===0?"90–100%":grade==="NG"?"Below 35%":min+"–<"+bands[i-1][0]+"%";
  for(const value of [range,grade,point===null?"—":point.toFixed(1)]){const td=document.createElement("td");td.textContent=value;tr.append(td);}
  $("#grade-scale").append(tr);
}
updatePresetOptions();updateTemplateInfo();render();
