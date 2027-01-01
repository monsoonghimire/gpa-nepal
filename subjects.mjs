// GPA Nepal v0.2 — source-backed, editable subject presets.
// Marks and component credits are distinct; never assume all subjects use 75/25.
export const sources = Object.freeze({
  neb2083: {
    title: "NEB Butwal, Grade 11–12 subject-code, full-mark and credit-hour tables (July 2026)",
    url: "https://butwal.neb.gov.np/get-file/downloads/Downloads-202607241641052900.pdf",
    locator: "PDF pp. 23–30, general education subject groups",
  },
  nebStructure: {
    title: "NEB curriculum structure and subject groups",
    url: "https://surkhet.neb.gov.np/neb-notice-file/Notices-202508301214059778.pdf#page=59",
    locator: "PDF p. 59; three optional subjects from distinct groups; extra non-credit subject",
  },
  nebMath: {
    title: "CDC Mathematics curriculum 2078 (alternative to social studies)",
    url: "https://moecdc.gov.np/storage/gallery/1672286726.pdf",
    locator: "p. 1, 5 credits",
  },
  cdcCompanion: {
    title: "CDC Letter Grading Companion Booklet, Grade 4–8 and 9–10",
    url: "https://moecdc.gov.np/storage/gallery/1675395534.pdf",
    locator: "printed p. 15 (BLE), pp. 20–21 (SEE); use with current grading directive",
  },
  seeComputer: {
    title: "CDC Computer Science curriculum, Grade 9–10",
    url: "https://moecdc.gov.np/storage/gallery/1726386456.pdf",
    locator: "p. 2: 4 credits and 50% external/50% internal",
  },
  seeOptionalMath: {
    title: "CDC Grade 10 Optional Mathematics specification and sample",
    url: "https://moecdc.gov.np/storage/gallery/1704349792.pdf",
    locator: "sample exam: 75 theory marks",
  },
  seeOptionalScience: {
    title: "CDC Secondary Education Curriculum, optional subjects",
    url: "https://moecdc.gov.np/storage/gallery/1672128861.pdf#page=153",
    locator: "optional science, 4 credits, 25% internal",
  },
  seeCodes: {
    title: "NEB SEE subject codes, 2080 (Optional I and II)",
    url: "https://www.see.gov.np/uploads/news/t7cvMwuziVdXVvji.pdf",
    locator: "pp. 1–2",
  },
  seeMarks2082: {
    title: "SEE 2082 marks-entry notice (CollegeNP reproduction of NEB notice)",
    url: "https://www.collegenp.com/news/see-2082-internal-assessment-marks-entry-notice",
    locator: "general optional subject theory and internal full marks; secondary source",
  },
  bleFramework: {
    title: "NEB updated draft BLE assessment framework",
    url: "https://neb.gov.np/download-notice-file/Notices-202610011501406408.pdf#page=12",
    locator: "draft: local governments manage BLE; 50% internal assessment (supporting evidence only)",
  },
});

function subject(id, name, total, thMarks, thCredits, refs, extra = {}) {
  return {
    id, name, sources: refs, ...extra,
    components: [
      { type: "TH", full: thMarks, credits: thCredits },
      { type: "IN", full: 100-thMarks, credits: total-thCredits }
    ]
  };
}

const neb = (code, name, credits, thMarks, group) =>
  subject("neb-"+code, name, credits, thMarks, credits*thMarks/100,
    ["neb2083"], { code, group });

const english = neb("0041","English",4,75,"compulsory");
const nepali = neb("0021","Nepali",3,75,"compulsory");
const mathematics = neb("0081","Mathematics",5,75,"compulsory-alternative");
const social = neb("0061","Social Studies & Life Skills",5,75,"compulsory-alternative");
const physics = neb("1021","Physics",5,75,1);
const chemistry = neb("3021","Chemistry",5,75,3);
const computer = neb("4281","Computer Science",5,50,2);
const biology = neb("2021","Biology",5,75,2);
const accounting = neb("1041","Accounting",5,75,1);
const business = neb("2161","Business Studies",5,75,2);
const economics = neb("3041","Economics",5,75,3);
const history = neb("1221","History",5,75,1);
const sociology = neb("2121","Sociology",5,75,2);

const ble = (id,name,credits,extra) =>
  subject("ble-"+id,name,credits,50,credits/2,["cdcCompanion"],extra);
const bleSubjects = [
  ble("nepali","Nepali",5),
  ble("english","English",5),
  ble("math","Mathematics",5),
  ble("science","Science & Technology",5),
  ble("social","Social Studies & Human Values",5),
  ble("health","Health, Physical & Creative Arts",3),
  ble("local","Local Subject / Mother Tongue / Sanskrit",4,{localConfirmation:true})
];

const see = (id,name,credits,thMarks,refs=["cdcCompanion"]) =>
  subject("see-"+id,name,credits,thMarks,credits*thMarks/100,refs);
const seeCore = [
  {...see("nepali","Nepali",5,75,["cdcCompanion","seeCodes"]),code:"1021"},
  {...see("english","English",5,75,["cdcCompanion","seeCodes"]),code:"1011"},
  {...see("math","Mathematics",5,75,["cdcCompanion","seeCodes"]),code:"1031"},
  {...see("science","Science & Technology",5,75,["cdcCompanion","seeCodes"]),code:"1041"},
  {...see("social","Social Studies",4,75,["cdcCompanion","seeCodes"]),code:"1051"}
];
const optionalMath = {...see("opt-math","Optional Mathematics",4,75,["cdcCompanion","seeOptionalMath","seeCodes"]),code:"2021"};
const optionalComputer = {...see("opt-computer","Computer Science",4,50,["seeComputer","seeCodes"]),code:"3031"};
const optionalScience = {...see("opt-science","Optional Science",4,75,["cdcCompanion","seeOptionalScience","seeCodes"]),code:"3061"};

const preset = (id, exam, label, subjects, note, refs) =>
  ({id,exam,label,subjects,note,sources:refs});
const nebNote = "General education example; compare registered subjects and credit hours. Exclude non-credit subjects.";
const seeNote = "Check both optional subjects on your grade sheet and edit if needed.";
const bleNote = "CDC standard 50/50 structure. Confirm the local subject, marks and credits with your municipality or school.";

export const presets = Object.freeze([
  preset("neb-science-computer","NEB","Science · Computer Science",[english,nepali,physics,chemistry,mathematics,computer],nebNote,["neb2083","nebStructure","nebMath"]),
  preset("neb-science-biology","NEB","Science · Biology",[english,nepali,physics,chemistry,mathematics,biology],nebNote,["neb2083","nebStructure","nebMath"]),
  preset("neb-management-social","NEB","Management · Social Studies",[english,nepali,social,accounting,business,economics],nebNote,["neb2083","nebStructure"]),
  preset("neb-management-math","NEB","Management · Mathematics",[english,nepali,mathematics,accounting,business,economics],nebNote,["neb2083","nebStructure","nebMath"]),
  preset("neb-humanities","NEB","Humanities · History / Sociology / Economics",[english,nepali,social,history,sociology,economics],nebNote,["neb2083","nebStructure"]),
  preset("see-math-computer","SEE","Optional Mathematics + Computer Science",[...seeCore,optionalMath,optionalComputer],seeNote,["cdcCompanion","seeComputer","seeOptionalMath"]),
  preset("see-math-science","SEE","Optional Mathematics + Optional Science",[...seeCore,optionalMath,optionalScience],seeNote,["cdcCompanion","seeOptionalMath","seeOptionalScience"]),
  preset("ble-standard","BLE","Standard seven subjects",[...bleSubjects],bleNote,["cdcCompanion","bleFramework"])
]);

// Flatten each subject into two independently graded rows.
export function presetRows(id) {
  const found = presets.find(p => p.id === id);
  if (!found) throw new Error("Unknown subject preset");
  return found.subjects.flatMap(s => s.components.map(c => ({
    subject: s.name, type:c.type, credits:c.credits, full:c.full
  })));
}

export function presetTotals(id) {
  const rows = presetRows(id);
  return {
    subjects:rows.length/2,
    credits:rows.reduce((sum,row) => sum+row.credits,0),
    full:rows.reduce((sum,row) => sum+row.full,0),
    theoryFull:rows.filter(row=>row.type==="TH").reduce((sum,row)=>sum+row.full,0),
    internalFull:rows.filter(row=>row.type==="IN").reduce((sum,row)=>sum+row.full,0)
  };
}

// Guided subject selection: each dropdown is a registered subject slot, not an extra credit.
const nebElectiveRows = {
  1: [
    ["1021","Physics",75],["1041","Accounting",75],["1061","Rural Development",75],
    ["1101","Nepalese Legal System",75],["1121","Painting",50],["1181","Instructional Pedagogy and Evaluation",75],
    ["1201","Psychology",75],["1221","History",75],["1241","Gender Studies",75],
    ["1261","Hospitality Management",50],["1281","Agronomy",50],["1301","Naturopathy",50],["1321","Human Value Education",75]
  ],
  2: [
    ["2021","Biology",75],["2041","Education and Development",75],["2061","Geography",75],
    ["2101","Legal Drafting",50],["2121","Sociology",75],["2141","Ayurveda",50],
    ["2161","Business Studies",75],["2181","Linguistics",75],["2201","Political Science",75],
    ["2221","Philosophy",75],["2241","Population Studies",75],["2261","Horticulture",75],
    ["2281","Food and Nutrition",75],["2301","Dance",50],["2321","History of Arts",75],["4281","Computer Science",50]
  ],
  3: [
    ["3021","Chemistry",75],["3041","Economics",75],["3061","Tourism and Mountaineering Studies",50],
    ["3081","Marketing",75],["3101","Gerontology and Care Taking Education",75],["3121","Yoga",50],
    ["3141","Vocal / Instrumental",50],["3161","Sewing and Knitting",75],["3201","Civil and Criminal Law and Justice",75],
    ["3221","Culinary Arts",50],["3241","Culture",75],["3261","Fashion Designing",50],
    ["3281","Film and Documentary",75],["3301","Livestock, Poultry and Fish Farming",50],
    ["3321","Nepali (elective)",75],["3341","English (elective)",75],["3361","Maithili",75],["3381","Newari",75],
    ["3401","Hindi",75],["3421","Chinese",75],["3441","German",75],["3461","Japanese",75],
    ["3481","Korean",75],["3501","Urdu",75],["3521","Bhojpuri",75],["3541","French",75],
    ["3561","Hebrew",75],["3581","Arabic",75],["3601","Sanskrit",75],["3621","Applied Arts",50]
  ],
  4: [
    ["4021","Mathematics",75],["4041","Applied Mathematics",75],["4061","Business Mathematics",75],
    ["4081","Human Rights",75],["4101","Library and Information Science",75],["4121","Home Science",75],
    ["4141","Environmental Science",75],["4161","General Law",75],["4181","Finance",75],
    ["4201","Cooperative Management",75],["4221","Buddhist Studies",75],["4241","Sculpture",75],
    ["4261","Singing",50],["4301","Sericulture and Bee Keeping",50],["4321","Beautician and Hair Dressing",50],
    ["4341","Medicinal Herbals",50],["4361","Plumbing and Wiring",50],["4381","Interior Decoration",75],
    ["4401","Hotel Management",50],["4421","Mass Communication",75],["4441","Health and Physical Education",75],
    ["4461","Sports Science",50],["4481","Social Studies & Life Skills",75]
  ]
};
const nebElectives = Object.entries(nebElectiveRows).flatMap(([group,items]) =>
  items.map(([code,name,th])=>neb(code,name,5,th,Number(group))));
const seeExtra=(code,name,th,group)=>({...see(code,name,4,th,["cdcCompanion","seeCodes","seeMarks2082"]),code,group});
const seeElectives=[
  {...optionalMath,group:1,code:"2021"},
  ...[["2011","Economics",75],["2031","Population Education",75],["2041","Environmental Science",75],
      ["2051","Geography",75],["2061","History",75],["2071","Civics",75],["2081","Sociology",75]]
    .map(([code,name,th])=>seeExtra(code,name,th,1)),
  {...optionalComputer,group:2,code:"3031"}, {...optionalScience,group:2,code:"3061"},
  ...[["3011","Office Management & Account",75],["3021","Education",75],["3041","Health & Physical Education",50],
      ["3051","Agriculture",50],["3071","Home Science",75],["3081","Auditing",75],["3111","Journalism",75],
      ["3181","Food Science",50]].map(([code,name,th])=>seeExtra(code,name,th,2))
];
const bleLocals = [bleSubjects.at(-1),...[
  ["local-named","Local Subject"],["mother-tongue","Mother Tongue"],["sanskrit","Sanskrit"]
].map(([id,name])=>ble(id,name,4,{localConfirmation:true}))];
export const choiceCatalog = Object.freeze({
  NEB:[english,nepali,mathematics,social,...nebElectives],
  SEE:[...seeCore,...seeElectives],
  BLE:[...bleSubjects.slice(0,-1),...bleLocals]
});
export function getChoiceSlots(exam, ids) {
  const catalog=choiceCatalog[exam];
  if(!catalog)return [];
  const current=ids.map(id=>catalog.find(x=>x.id===id));
  const slots=[];
  for(let i=0;i<current.length;i++){
    const item=current[i];
    if(!item)continue;
    let label, options;
    if(exam==="BLE" && item.localConfirmation){label="Local subject";options=bleLocals;}
    if(exam==="SEE" && item.group){label="Optional "+(item.group===1?"I":"II");options=seeElectives.filter(x=>x.group===item.group);}
    if(exam==="NEB" && item.group==="compulsory-alternative"){
      label="Compulsory choice";
      options=[mathematics,social].filter(x=>!current.some((other,j)=>j!==i&&other?.name===x.name));
    }
    if(exam==="NEB" && typeof item.group==="number"){
      const otherGroups=new Set(current.filter((x,j)=>j!==i&&x&&typeof x.group==="number").map(x=>x.group));
      const otherNames=new Set(current.filter((x,j)=>j!==i&&x).map(x=>x.name));
      options=nebElectives.filter(x=>!otherGroups.has(x.group)&&!otherNames.has(x.name));
      label="Elective "+(current.slice(0,i+1).filter(x=>typeof x?.group==="number").length);
    }
    if(options)slots.push({index:i,label,options});
  }
  return slots;
}
