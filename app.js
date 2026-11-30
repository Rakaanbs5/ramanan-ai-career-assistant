const KEY = "ramanan_ai_jobs_v1";
const API = "https://ramanan-ai-job-search.ramanank333.workers.dev";
const $ = s => document.querySelector(s);

let jobs = JSON.parse(localStorage.getItem(KEY) || "[]");
const dialog = $("#jobDialog"), form = $("#jobForm");

// Exclude employers where applications were already submitted.
const EXCLUDED = [
 "HCLTech","Flex","Cognizant","Standard Chartered",
 "TVS Electronics","Accenture","Capgemini","TP",
 "Gradiant","DHL","IBM","EXL","Wipro","CMA CGM",
 "Maersk","EY","GEODIS","Asbri","Alldigi","DLF",
 "Willware"
];

const CITIES = ["Chennai","Bengaluru","Coimbatore","Puducherry"];

const SEARCH_TERMS = [
 "Accounts Payable",
 "Procure to Pay",
 "P2P",
 "Invoice Processing",
 "Finance Operations",
 "Accounts Assistant",
 "Junior Accountant",
 "Vendor Payments",
 "SAP Finance"
];

function save(){
 localStorage.setItem(KEY, JSON.stringify(jobs));
 render();
}

function esc(s=""){
 return String(s).replace(/[&<>"']/g,c=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
 }[c]));
}

function safeUrl(s){
 try{
  const u = new URL(s);
  return ["http:","https:"].includes(u.protocol) ? esc(u.href) : "#";
 }catch{return "#";}
}

function render(){
 const q = $("#search").value.toLowerCase();
 const st = $("#statusFilter").value;

 $("#totalCount").textContent = jobs.length;
 $("#reviewCount").textContent = jobs.filter(j=>["To review","Ready to apply"].includes(j.status)).length;
 $("#appliedCount").textContent = jobs.filter(j=>j.status==="Applied").length;
 $("#interviewCount").textContent = jobs.filter(j=>j.status==="Interview").length;

 const filtered = jobs.filter(j=>(!st || j.status===st) &&
  [j.company,j.title,j.location,j.jobid].join(" ").toLowerCase().includes(q));

 $("#jobs").innerHTML = filtered.length ? filtered.map(j=>`
  <article class="job">
   <div>
    <h4>${esc(j.title)} · ${esc(j.company)}</h4>
    <p>${esc(j.location||"Location not listed")}${j.salary?" · "+esc(j.salary):""}${j.jobid?" · ID "+esc(j.jobid):""}</p>
    <p>Status: ${esc(j.status)}${j.notes?" · "+esc(j.notes):""}</p>
   </div>
   <div class="job-actions">
    ${j.url?`<a class="open-link" href="${safeUrl(j.url)}" target="_blank" rel="noopener">Open job ↗</a>`:""}
    <button class="secondary" onclick="changeStatus('${j.id}')">Change status</button>
    <button class="delete" onclick="removeJob('${j.id}')">Delete</button>
   </div>
  </article>
 `).join("") : `<div class="empty"><div class="empty-icon">⌕</div><h4>No matching jobs</h4><p>Add a vacancy or change your search.</p></div>`;
}

function openDialog(){
 form.reset();
 dialog.showModal();
}

$("#addJob").onclick = openDialog;
$("#addJobTop").onclick = openDialog;
$("#closeDialog").onclick = ()=>dialog.close();
$("#cancelDialog").onclick = ()=>dialog.close();

form.addEventListener("submit",e=>{
 e.preventDefault();
 const d = Object.fromEntries(new FormData(form));
 jobs.unshift({...d,id:crypto.randomUUID()});
 save();
 dialog.close();
});

$("#search").addEventListener("input",render);
$("#statusFilter").addEventListener("change",render);

window.removeJob = id=>{
 if(confirm("Delete this job from this device?")){
  jobs = jobs.filter(j=>j.id!==id);
  save();
 }
};

window.changeStatus = id=>{
 const j = jobs.find(x=>x.id===id);
 const choices = ["To review","Ready to apply","Applied","Interview","Rejected","Offer"];
 const next = prompt("Enter status:\n"+choices.join(", "),j.status);
 if(choices.includes(next)){
  j.status = next;
  save();
 }
};

$("#exportBtn").onclick = ()=>{
 const cols = ["company","title","location","salary","url","jobid","status","notes"];
 const csv = [cols.join(","),...jobs.map(j=>cols.map(k=>'"'+String(j[k]||"").replace(/"/g,'""')+'"').join(","))].join("\n");
 const a = document.createElement("a");
 a.href = URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
 a.download = "Ramanan-AI-Job-Tracker.csv";
 a.click();
 URL.revokeObjectURL(a.href);
};

// Live search across multiple job titles and employers.
const searchPanel = document.createElement("section");
searchPanel.id = "liveJobSearch";
searchPanel.innerHTML = `
 <h3>Live Job Search – Adzuna</h3>
 <p>Search AP, P2P, invoice processing and finance operations jobs across employers.</p>
 <select id="liveCity">
  ${CITIES.map(c=>`<option>${c}</option>`).join("")}
 </select>
 <select id="liveRole">
  <option value="All relevant roles">All relevant roles</option>
  <option>Accounts Payable</option>
  <option>Procure to Pay</option>
  <option>Invoice Processing</option>
  <option>Finance Operations</option>
  <option>SAP Finance</option>
  <option>Accounts Assistant</option>
 </select>
 <select id="postedWithin">
  <option value="24">Posted in last 24 hours</option>
  <option value="168" selected>Posted in last 7 days</option>
 </select>
 <button id="liveSearchBtn" type="button">Search live jobs</button>
 <p id="liveMessage" role="status"></p>
 <div id="liveResults"></div>
`;

$("#jobs").parentElement.insertBefore(searchPanel,$("#jobs"));

function suitable(job){
 const title = (job.title||"").toLowerCase();
 const company = (job.company||"").toLowerCase();

 if(EXCLUDED.some(x=>company.includes(x.toLowerCase()))) return false;

 const relevant = /account payable|accounts payable|\bap\b|procure to pay|\bp2p\b|\bptp\b|invoice|finance operation|sap finance|accounts assistant|junior accountant|vendor payment/.test(title);

 const senior = /senior|sr\.?\b|manager|team lead|director|head of|vice president|lead consultant|principal/.test(title);

 return relevant && !senior;
}

function duplicate(job){
 return jobs.some(j=>
  (job.jobid && String(j.jobid)===String(job.jobid)) ||
  (job.url && j.url===job.url) ||
  (j.company===job.company && j.title===job.title)
 );
}

function addJob(job){
 if(duplicate(job)) return false;
 jobs.unshift({...job,id:crypto.randomUUID(),status:"To review"});
 return true;
}

$("#liveSearchBtn").onclick = async()=>{
 const btn = $("#liveSearchBtn");
 const message = $("#liveMessage");
 const results = $("#liveResults");

 const city = $("#liveCity").value;
 const selectedRole = $("#liveRole").value;

 const terms = selectedRole === "All relevant roles"
  ? SEARCH_TERMS
  : [selectedRole];

 btn.disabled = true;
 message.textContent = "Searching multiple job titles across employers...";
 results.innerHTML = "";

 try{
  const responses = await Promise.all(terms.map(async term=>{
   const url = API+"/search?q="+encodeURIComponent(term)+
    "&where="+encodeURIComponent(city);

   const response = await fetch(url);

   if(!response.ok){
    throw new Error("Search service error: "+response.status);
   }

   return response.json();
  }));

  const allJobs = responses.flatMap(data=>data.jobs||[]);

  const uniqueJobs = [...new Map(
   allJobs.map(j=>[
    j.jobid||j.url||(j.company+"|"+j.title),
    j
   ])
  ).values()];

  const hours = Number($("#postedWithin").value||168);
  const now = Date.now();
  const cutoff = now-hours*60*60*1000;

  const matches = uniqueJobs.filter(j=>{
   const posted = Date.parse(j.created||"");

   return suitable(j) &&
    Number.isFinite(posted) &&
    posted<=now &&
    posted>=cutoff;
  }).sort((a,b)=>Date.parse(b.created)-Date.parse(a.created));

  if(!matches.length){
   message.textContent = "No matching recent vacancies found. Try another city or date range.";
   return;
  }

  message.textContent = matches.length+
   " matching jobs found across "+terms.length+
   " search terms. Review each vacancy before applying.";

  results.innerHTML = matches.map((j,i)=>`
   <article class="job">
    <div>
     <h4>${esc(j.title)} · ${esc(j.company)}</h4>
     <p>${esc(j.location||"Location not listed")} · ${esc(j.salary||"Not disclosed")}</p>
     <p>${esc(j.created||"")}</p>
     <p>Experience: ${esc(j.experienceLabel||"Not specified – verify")}</p>
     ${j.url?`<a class="open-link" href="${safeUrl(j.url)}" target="_blank" rel="noopener">View vacancy ↗</a>`:""}
    </div>
    <button type="button" class="secondary" data-import="${i}">Add to tracker</button>
   </article>
  `).join("");

  results.querySelectorAll("[data-import]").forEach(button=>{
   button.onclick=()=>{
    const job=matches[Number(button.dataset.import)];

    if(addJob(job)){
     save();
     button.textContent="Added";
     button.disabled=true;
    }else{
     button.textContent="Already added";
     button.disabled=true;
    }
   };
  });

 }catch(error){
  message.textContent = "Search failed: "+error.message+
   ". Try again in a moment.";
 }finally{
  btn.disabled=false;
 }
};

// Import vacancies from jobs.json.
const importBtn = document.createElement("button");
importBtn.textContent = "Import Jobs";
importBtn.className = "secondary";
importBtn.id = "importJobs";

$("#addJobTop").insertAdjacentElement("afterend",importBtn);

importBtn.onclick = async()=>{
 importBtn.disabled=true;
 importBtn.textContent="Importing...";

 try{
  const response=await fetch("./jobs.json?updated="+Date.now(),{cache:"no-store"});

  if(!response.ok) throw new Error("Could not load jobs.json");

  const data=await response.json();

  if(!Array.isArray(data.jobs)){
   throw new Error("Invalid jobs.json format");
  }

  let added=0;

  for(const item of data.jobs){
   if(!item.company||!item.title) continue;
   if(addJob(item)) added++;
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
  
