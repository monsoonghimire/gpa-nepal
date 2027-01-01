// Retain the calculator's theme preference on static reading pages.
const button=document.querySelector("#theme");
const icon=document.querySelector("#theme-icon");
function setTheme(theme){
  document.documentElement.dataset.theme=theme;
  icon.textContent=theme==="dark"?"☀":"☾";
  button.setAttribute("aria-label","Switch to "+(theme==="dark"?"light":"dark")+" mode");
  try{localStorage.setItem("gpa-nepal-theme",theme);}catch{}
}
button.addEventListener("click",()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
try{setTheme(localStorage.getItem("gpa-nepal-theme")==="dark"?"dark":"light");}catch{setTheme("light");}
