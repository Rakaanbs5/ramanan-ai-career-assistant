const KEY="ramanan_ai_jobs_v1";
const $=s=>document.querySelector(s);
let jobs=JSON.parse(localStorage.getItem(KEY)||"[]");
const dialog=$("#jobDialog"), form=$("#jobForm");

function save(){
 localStorage.setItem(KEY,JSON.stringify(jobs));
 render();
}

function render(){
 const q=$("#search").value.toLowerCase();
 const st=$("#statusFilter").value;

 $("#totalCount").textContent=jobs.length;
 $("#reviewCount").textContent=jobs.filter(j=>["To review","Ready to apply"].includes(j.status)).length;
 $("#appliedCount").textContent=jobs.filter(j=>j.status==="Applied").length;
 $("#interviewCount").textContent=jobs.filter(j=>j.status==="Interview").length;

 const filtered=jobs.filter(j=>
  (!st||j.status===st)&&
  [j.company,j.title,j.location,j.jobid].join(" ").toLowerCase().includes(q)
 );

 $("#jobs").innerHTML=filtered.length
 ?filtered.map(j=>`
  <article class="job">
   <div>
    <h4>${esc(j.title)} · ${esc(j.company)}</h4>
    <p>${esc(j.location||"Location not listed")} ${j.salary?" · "+esc(j.salary):""} ${j.jobid?" · ID "+esc(j.jobid):""}</p>
    <p>Status: ${esc(j.status)}${j.notes?" · "+esc(j.notes):""}</p>
   </div>
   <div class="job-actions">
    ${j.url?`<a class="open-link" href="${safeUrl(j.url)}" target="_blank" rel="noopener">Open job ↗</a>`:""}
    <button class="secondary" onclick="changeStatus('${j.id}')">Change status</button>
    <button class="delete" onclick="removeJob('${j.id}')">Delete</button>
   </div>
  </article>
 `).join("")
 :`<div class="empty"><div class="empty-icon">⌕</div><h4>No matching jobs</h4><p>Add a vacancy or change your search.</p></div>`;
}

function esc(s=""){
 return String(s).replace(/[&<>"']/g,c=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
 }[c]));
}

function safeUrl(s){
 try{
  const u=new URL(s);
  return ["http:","https:"].includes(u.protocol)?esc(u.href):"#";
 }catch{return "#"}
}

function openDialog(){
 form.reset();
 dialog.showModal();
}

$("#addJob").onclick=openDialog;
$("#addJobTop").onclick=openDialog;
$("#closeDialog").onclick=()=>dialog.close();
$("#cancelDialog").onclick=()=>dialog.close();

form.addEventListener("submit",e=>{
 e.preventDefault();
 const d=Object.fromEntries(new FormData(form));
 jobs.unshift({...d,id:crypto.randomUUID()});
 save();
 dialog.close();
});

$("#search").addEventListener("input",render);
$("#statusFilter").addEventListener("change",render);

window.removeJob=id=>{
 if(confirm("Delete this job from this device?")){
  jobs=jobs.filter(j=>j.id!==id);
  save();
 }
};

window.changeStatus=id=>{
 const j=jobs.find(x=>x.id===id);
 const choices=["To review","Ready to apply","Applied","Interview","Rejected","Offer"];
 const next=prompt("Enter status:\n"+choices.join(", "),j.status);
 if(choices.includes(next)){
  j.status=next;
  save();
 }
};

$("#exportBtn").onclick=()=>{
 const cols=["company","title","location","salary","url","jobid","status","notes"];
 const csv=[
  cols.join(","),
  ...jobs.map(j=>cols.map(k=>'"'+String(j[k]||"").replace(/"/g,'""')+'"').join(","))
 ].join("\n");

 const a=document.createElement("a");
 a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
 a.download="Ramanan-AI-Job-Tracker.csv";
 a.click();
 URL.revokeObjectURL(a.href);
};

// Import vacancies from the repository's jobs.json file
const importBtn=document.createElement("button");
importBtn.textContent="Import Jobs";
importBtn.className="secondary";
importBtn.id="importJobs";
$("#addJobTop").insertAdjacentElement("afterend",importBtn);

importBtn.onclick=async()=>{
 importBtn.disabled=true;
 importBtn.textContent="Importing...";

 try{
  const response=await fetch("./jobs.json?updated="+Date.now(),{cache:"no-store"});
  if(!response.ok) throw new Error("Could not load jobs.json");

  const data=await response.json();
  if(!Array.isArray(data.jobs)) throw new Error("Invalid jobs.json format");

  let added=0;

  for(const item of data.jobs){
   if(!item.company||!item.title) continue;

   const duplicate=jobs.some(j=>
    (item.jobid&&j.jobid===item.jobid)||
    (item.url&&j.url===item.url)||
    (j.company===item.company&&j.title===item.title)
   );

   if(!duplicate){
    jobs.unshift({
     ...item,
     id:item.id||crypto.randomUUID(),
     status:item.status||"To review"
    });
    added++;
   }
  }

  save();
  alert(added+" new job(s) imported.");

 }catch(error){
  alert("Import failed: "+error.message);
 }finally{
  importBtn.disabled=false;
  importBtn.textContent="Import Jobs";
 }
};

render();
     
