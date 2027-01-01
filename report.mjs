import { summarize } from "./view-model.mjs";
import { choiceCatalog } from "./subjects.mjs";

// Export only complete, validated input, never infer marks from letter grades.
export function makeReportData(subjects,mode,name,exam,date=new Date(),symbolNumber=""){
  name=String(name).trim();
  symbolNumber=String(symbolNumber).trim();
  if(!name||name.length>100)throw new Error("Enter a student name (1–100 characters).");
  if(symbolNumber.length>32 || /[\x00-\x1f\x7f]/.test(symbolNumber))throw new Error("Enter a valid optional symbol number (up to 32 characters).");
  if(!["BLE","SEE","NEB"].includes(exam)||!["marks","grades"].includes(mode))throw new Error("Invalid examination or input method.");
  const result=summarize(subjects,mode);
  if(result.state==="incomplete")throw new Error("Complete all subject entries first.");
  const examNames={BLE:"BLE · Class 8",SEE:"SEE · Class 10",NEB:"NEB · Class 12"};
  const rows=subjects.map((s,i)=>{
    const detail=result.details[i];
    const parts=Object.fromEntries(["TH","IN"].map(type=>{
      const c=s[type],info=detail.parts[type];
      return [type,c.enabled?{grade:info.grade,marks:mode==="marks"?Number(c.marks):null,full:mode==="marks"?Number(c.full):null,credits:Number(c.credits)}:null];
    }));
    // A renamed/manual subject cannot inherit a different subject's official code.
    const known=choiceCatalog[exam].find(c=>c.id===s.catalogId&&c.name===s.name.trim());
    return {number:i+1,name:s.name.trim(),code:known?.code??null,parts,credits:(parts.TH?.credits??0)+(parts.IN?.credits??0),
      gp:detail.warnings.length?"NG":detail.gpa.toFixed(2)};
  });
  const marksSummary=mode==="marks"?Object.fromEntries(["TH","IN","total"].map(type=>{
    const parts=rows.flatMap(row=>type==="total"?Object.values(row.parts):[row.parts[type]]).filter(Boolean);
    return [type, parts.length?{
      obtained:parts.reduce((sum,p)=>sum+p.marks,0),full:parts.reduce((sum,p)=>sum+p.full,0)
    }:null];
  })):null;
  return {
    name,symbolNumber,exam:examNames[exam],mode,date:new Intl.DateTimeFormat("en-NP",{dateStyle:"medium",timeZone:"Asia/Kathmandu"}).format(date),
    result:result.state==="ng"?"NG":result.gpa.toFixed(2),credits:result.credits,rows,marksSummary,
    disclaimer:"Unofficial estimate based on self-reported entries. Not an official examination result, certificate or academic transcript.",
    watermark:"Grade calculator by Monsoon"
  };
}

// A minimal PDF writer: each canvas-rendered A4 page is embedded as a JPEG XObject.
// All offsets are byte offsets, not string-character counts.
export function buildImagePdf(pages){
  if(!pages.length)throw new Error("No PDF pages.");
  const encoder=new TextEncoder(), chunks=[], offsets=[0];
  let pos=0;
  function put(data){const b=typeof data==="string"?encoder.encode(data):data;chunks.push(b);pos+=b.length;}
  function obj(id,contents){offsets[id]=pos;put(id+" 0 obj\n");for(const part of contents)put(part);put("\nendobj\n");}
  put("%PDF-1.4\n");
  obj(1,["<< /Type /Catalog /Pages 2 0 R >>"]);
  obj(2,["<< /Type /Pages /Count "+pages.length+" /Kids ["+pages.map((_,i)=>(3+3*i)+" 0 R").join(" ")+"] >>"]);
  for(const [i,page] of pages.entries()){
    const id=3+3*i, imageId=id+1, contentId=id+2;
    if(!page.bytes?.length||!Number.isInteger(page.width)||!Number.isInteger(page.height)||page.width<1||page.height<1)throw new Error("Invalid PDF image.");
    obj(id,["<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 "+imageId+" 0 R >> >> /Contents "+contentId+" 0 R >>"]);
    obj(imageId,["<< /Type /XObject /Subtype /Image /Width "+page.width+" /Height "+page.height+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+page.bytes.length+" >>\nstream\n",page.bytes,"\nendstream"]);
    const commands="q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n";
    obj(contentId,["<< /Length "+encoder.encode(commands).length+" >>\nstream\n"+commands+"endstream"]);
  }
  const xref=pos;
  put("xref\n0 "+offsets.length+"\n0000000000 65535 f \n");
  for(let i=1;i<offsets.length;i++)put(String(offsets[i]).padStart(10,"0")+" 00000 n \n");
  put("trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n");
  const bytes=new Uint8Array(pos);let cursor=0;
  for(const chunk of chunks){bytes.set(chunk,cursor);cursor+=chunk.length;}
  return bytes;
}

// A deliberately distinct personal-study report, not a replica of a school transcript.
function renderReportPage(data,pageRows,pageIndex,pageCount){
  const width=1240,height=1754,canvas=document.createElement("canvas");
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext("2d");
  if(!ctx)throw new Error("PDF rendering is unavailable in this browser.");
  const ink="#172d3c", muted="#4e6471", blue="#256080", soft="#eaf5fa", edge="#cbdde7", left=72, right=1168;
  const font=(size,weight,serif=false)=>(weight>=600?"bold":"normal")+" "+size+"px "+(serif?"Georgia, serif":"Arial, sans-serif");
  const text=(str,x,y,size=24,weight=400,color=ink,maxWidth,serif=false)=>{
    ctx.font=font(size,weight,serif);ctx.fillStyle=color;
    ctx.fillText(String(str),x,y,maxWidth??Math.ceil(ctx.measureText(String(str)).width+1));
  };
  const fit=(str,x,y,maxWidth,size=26,weight=600,color=ink,serif=false)=>{
    ctx.font=font(size,weight,serif);
    while(ctx.measureText(String(str)).width>maxWidth&&size>18){size--;ctx.font=font(size,weight,serif);}
    text(str,x,y,size,weight,color,maxWidth,serif);
  };
  const subjectLabel=(name,x,y,maxWidth)=>{
    // Wrap longer curriculum names into two legible lines instead of shrinking immediately.
    ctx.font=font(25,600);
    if(ctx.measureText(name).width<=maxWidth){text(name,x,y+49,25,600);return;}
    const words=name.split(/\s+/);let first="",i=0;
    for(;i<words.length;i++){
      const next=first?first+" "+words[i]:words[i];
      if(first&&ctx.measureText(next).width>maxWidth)break;
      first=next;
    }
    if(i===words.length){fit(name,x,y+49,maxWidth,25,600);return;}
    fit(first,x,y+32,maxWidth,25,600);
    fit(words.slice(i).join(" "),x,y+61,maxWidth,25,600);
  };
  const line=(y,color=edge)=>{ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();};
  const rightText=(str,x,y,size,weight,color,maxWidth)=>{ctx.textAlign="right";text(str,x,y,size,weight,color,maxWidth);ctx.textAlign="left";};
  const compact=n=>Number(n.toFixed(4)).toString();
  const markText=part=>part?compact(part.obtained)+" / "+compact(part.full):"—";
  ctx.fillStyle="#fff";ctx.fillRect(0,0,width,height);
  ctx.fillStyle=soft;ctx.fillRect(0,0,width,320);
  ctx.fillStyle="#4286a8";ctx.fillRect(0,0,width,16);
  text("G.",left,95,51,800,blue);text("GPA Nepal",left+80,93,42,700,ink);
  rightText("UNOFFICIAL · PERSONAL ESTIMATE",right,91,23,700,blue,570);
  text("Grade report",left,168,55,700,ink,900,true);
  text("STUDENT NAME",left,218,18,700,muted);
  fit(data.name,left,257,625,36,700);
  text("EXAMINATION / GRADE",765,218,18,700,muted);
  fit(data.exam,765,257,403,28,600);
  if(data.symbolNumber){
    fit("Symbol no. (self-reported): "+data.symbolNumber,left,298,660,22,500,muted);
  }else text("Self-reported entries",left,298,22,500,muted);
  rightText("Report issue date: "+data.date,right,298,22,500,muted,400);
  text(data.mode==="marks"?"Marks and letter grades":"Letter grades · marks not provided",left,373,27,700);
  // A compact, open table rather than the official grade sheet's form grid.
  const top=406,rowHeight=86,headHeight=64;
  ctx.fillStyle=soft;ctx.fillRect(left,top,right-left,headHeight);
  const heads=[["S.N.",left+12],["Code¹",left+92],["Subject",left+218],["Theory",left+515],["Internal",left+710],["CH",left+908],["GP",left+1010]];
  for(const [label,x] of heads)text(label,x,top+39,22,700,blue);
  pageRows.forEach((row,i)=>{
    const y=top+headHeight+i*rowHeight;
    if(i%2===1){ctx.fillStyle="#f7fafc";ctx.fillRect(left,y,right-left,rowHeight);}
    text(row.number,left+12,y+49,25,500,muted);
    text(row.code??"—",left+92,y+49,25,600,ink);
    subjectLabel(row.name,left+218,y,285);
    const printPart=(part,x)=>{
      if(!part){text("—",x,y+49,24,500,muted);return;}
      if(data.mode==="marks"){
        fit(compact(part.marks)+" / "+compact(part.full),x,y+34,180,26,600,ink);
        text("Grade "+part.grade,x,y+62,21,400,muted);
      }else text(part.grade,x,y+49,27,650,ink);
    };
    printPart(row.parts.TH,left+515);printPart(row.parts.IN,left+710);
    fit(compact(row.credits),left+908,y+49,90,24,500);
    fit(row.gp,left+1010,y+49,80,25,700);
    line(y+rowHeight);
  });
  const tableEnd=top+headHeight+pageRows.length*rowHeight;
  // Visible on the table, and baked into every exported page.
  ctx.save();ctx.translate(width/2,top+headHeight+pageRows.length*rowHeight/2);
  ctx.rotate(pageRows.length<=2?0:-Math.PI/9);ctx.textAlign="center";
  text("UNOFFICIAL GPA ESTIMATE",0,0,pageRows.length<=2?38:61,800,"rgba(37,96,128,0.11)",1100);ctx.restore();
  let footerY=tableEnd+24;
  if(pageIndex===pageCount-1){
    const summaryTop=tableEnd+20,summaryHeight=150;
    ctx.fillStyle=soft;ctx.fillRect(left,summaryTop,right-left,summaryHeight);
    text("RESULT SUMMARY",left+22,summaryTop+30,18,700,blue);
    text("Theory marks",left+22,summaryTop+72,21,500,muted);
    text("Internal marks",left+238,summaryTop+72,21,500,muted);
    text("Total marks",left+454,summaryTop+72,21,500,muted);
    text("Credit hours",left+670,summaryTop+72,21,500,muted);
    const marks=data.marksSummary;
    fit(marks?markText(marks.TH):"—",left+22,summaryTop+112,200,29,700);
    fit(marks?markText(marks.IN):"—",left+238,summaryTop+112,200,29,700);
    fit(marks?markText(marks.total):"—",left+454,summaryTop+112,200,29,700);
    text(compact(data.credits),left+670,summaryTop+112,29,700);
    ctx.fillStyle="#d5eaf5";ctx.fillRect(left+875,summaryTop+17,200,116);
    text("Estimated GPA",left+892,summaryTop+61,21,600,blue,170);
    fit(data.result+(data.result==="NG"?"":" / 4.00"),left+892,summaryTop+106,168,34,700,ink);
    footerY=summaryTop+summaryHeight+28;
  }
  text("¹ Theory reference code; — means unavailable or unverified. Confirm codes for your exam year.",left,footerY+21,20,400,muted,1090);
  text("CH = credit hours · GP = weighted subject grade point",left,footerY+50,20,400,muted,1090);
  line(footerY+69);
  text("NOT AN OFFICIAL RESULT",left,footerY+108,26,700,blue);
  text("Self-reported estimate for personal use. Not an academic transcript, certificate or verified result.",left,footerY+142,20,500,muted,1096);
  text(data.watermark,left,footerY+190,23,700,blue);
  rightText("Page "+(pageIndex+1)+" / "+pageCount,right,footerY+190,20,500,muted);
  const raw=atob(canvas.toDataURL("image/jpeg",0.94).split(",")[1]);
  return {bytes:Uint8Array.from(raw,c=>c.charCodeAt(0)),width,height};
}
export function downloadReport(data){
  const pages=[];
  const count=Math.ceil(data.rows.length/8);
  for(let i=0;i<count;i++)pages.push(renderReportPage(data,data.rows.slice(i*8,i*8+8),i,count));
  const blob=new Blob([buildImagePdf(pages)],{type:"application/pdf"});
  const url=URL.createObjectURL(blob),link=document.createElement("a");
  link.href=url;link.download="GPA-Nepal-Unofficial-Report.pdf";document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
