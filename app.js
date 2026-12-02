// RAMANAN AI – CAREER ASSISTANT | VERSION 2.1.0
// Adds experience-text review, transparent resume keyword match estimates,
// and employer official-careers discovery links. Does not auto-apply.


const KEY = "ramanan_ai_jobs_v1";
const API = "https://ramanan-ai-job-search.ramanank333.workers.dev";
const TOKEN_KEY = "ramanan_ai_session";
const $ = s => document.querySelector(s);

let jobs = [];
let authToken = sessionStorage.getItem(TOKEN_KEY) || "";

try {
  const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
  jobs = Array.isArray(saved) ? saved : [];
} catch {
  jobs = [];
}

const EXCLUDED = [
  "HCLTech", "HCL Technologies", "Flex",
  "Cognizant", "Standard Chartered",
  "TVS Electronics", "Accenture", "Capgemini",
  "Teleperformance", "Gradiant", "DHL", "IBM",
  "EXL", "Wipro", "CMA CGM", "Maersk", "EY",
  "GEODIS", "Asbri", "Alldigi", "DLF",
  "Willware", "White House Business Solutions",
  "GoGoX"
];

const CITIES = [
  "Chennai", "Bengaluru", "Coimbatore", "Puducherry"
];

const SEARCH_TERMS = [
  "Accounts Payable",
  "Procure to Pay",
  "P2P",
  "Invoice Processing",
  "Finance Operations",
  "Accounts Assistant",
  "Junior Accountant",
  "Vendor Payments",
  "SAP Finance",
  "Finance Executive"
];

function save() {
  localStorage.setItem(KEY, JSON.stringify(jobs));
  render();
}

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

function safeUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol)
      ? esc(url.href)
      : "#";
  } catch {
    return "#";
  }
}

function newId() {
  return globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// AUTHENTICATION

function clearLogin() {
  authToken = "";
  sessionStorage.removeItem(TOKEN_KEY);
}

async function login() {
  const password = prompt("Enter your Ramanan AI app password:");

  if (!password) {
    throw new Error("Login cancelled.");
  }

  const response = await fetch(`${API}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify({ password })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.token) {
    throw new Error(data.error || "Login failed.");
  }

  authToken = data.token;
  sessionStorage.setItem(TOKEN_KEY, authToken);

  return authToken;
}

async function getToken() {
  if (authToken) return authToken;
  return login();
}

async function authorizedFetch(url, options = {}) {
  let token = await getToken();

  const sendRequest = () => fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
      Accept: "application/json"
    }
  });

  let response = await sendRequest();

  if (response.status === 401) {
    clearLogin();
    token = await login();
    response = await sendRequest();
  }

  return response;
}

// JOB TRACKER

function render() {
  const searchInput = $("#search");
  const statusFilter = $("#statusFilter");
  const jobsContainer = $("#jobs");

  if (!searchInput || !statusFilter || !jobsContainer) return;

  const query = searchInput.value.toLowerCase();
  const status = statusFilter.value;

  $("#totalCount").textContent = jobs.length;

  $("#reviewCount").textContent =
    jobs.filter(j =>
      ["To review", "Ready to apply"].includes(j.status)
    ).length;

  $("#appliedCount").textContent =
    jobs.filter(j => j.status === "Applied").length;

  $("#interviewCount").textContent =
    jobs.filter(j => j.status === "Interview").length;

  const filtered = jobs.filter(j =>
    (!status || j.status === status) &&
    [j.company, j.title, j.location, j.jobid]
      .join(" ")
      .toLowerCase()
      .includes(query)
  );

  jobsContainer.innerHTML = filtered.length
    ? filtered.map(j => `
      <article class="job">
        <div>
          <h4>${esc(j.title)} · ${esc(j.company)}</h4>
          <p>
          
            ${esc(j.location || "Location not listed")}
            ${j.salary ? " · " + esc(j.salary) : ""}
            ${j.jobid ? " · ID " + esc(j.jobid) : ""}
          </p>
          <p>
            Status: ${esc(j.status || "To review")}
            ${j.notes ? " · " + esc(j.notes) : ""}
          </p>
        </div>

        <div class="job-actions">
          ${j.url ? `
            <a class="open-link"
              href="${safeUrl(j.url)}"
              target="_blank"
              rel="noopener">
              Open job ↗
            </a>
          ` : ""}

          <button class="secondary"
            onclick="changeStatus('${esc(j.id)}')">
            Change status
          </button>

          <button class="delete"
            onclick="removeJob('${esc(j.id)}')">
            Delete
          </button>
        </div>
      </article>
    `).join("")
    : `
      <div class="empty">
        <div class="empty-icon">⌕</div>
        <h4>No matching jobs</h4>
        <p>Add a vacancy or change your search.</p>
      </div>
    `;
}

// ADD JOB

function openDialog() {
  const dialog = $("#jobDialog");
  const form = $("#jobForm");

  if (!dialog || !form) return;

  form.reset();
  dialog.showModal();
}

$("#addJob").onclick = openDialog;
$("#addJobTop").onclick = openDialog;
$("#closeDialog").onclick = () => $("#jobDialog").close();
$("#cancelDialog").onclick = () => $("#jobDialog").close();

$("#jobForm").addEventListener("submit", event => {
  event.preventDefault();

  const data = Object.fromEntries(
    new FormData(event.currentTarget)
  );

  jobs.unshift({
    ...data,
    id: newId(),
    status: data.status || "To review"
  });

  save();
  $("#jobDialog").close();
});

$("#search").addEventListener("input", render);
$("#statusFilter").addEventListener("change", render);

// CHANGE STATUS

window.changeStatus = id => {
  const job = jobs.find(item => String(item.id) === String(id));
  if (!job) return;

  const choices = [
    "To review",
    "Ready to apply",
    "Applied",
    "Interview",
    "Rejected",
    "Offer"
  ];

  const next = prompt(
    "Enter status:\n" + choices.join(", "),
    job.status || "To review"
  );

  if (choices.includes(next)) {
    job.status = next;
    save();
  }
};

// DELETE JOB

window.removeJob = id => {
  if (confirm("Delete this job from this device?")) {
    jobs = jobs.filter(job => String(job.id) !== String(id));
    save();
  }
};

// EXPORT CSV

$("#exportBtn").onclick = () => {
  const columns = [
    "company", "title", "location", "salary",
    "url", "jobid", "status", "notes"
  ];

  const csv = [
    columns.join(","),
    ...jobs.map(job =>
      columns.map(key =>
        '"' + String(job[key] || "").replace(/"/g, '""') + '"'
      ).join(",")
    )
  ].join("\n");

  const blobUrl = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" })
  );

  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = "Ramanan-AI-Job-Tracker.csv";
  link.click();

  URL.revokeObjectURL(blobUrl);
};

// LIVE JOB SEARCH PANEL

const searchPanel = document.createElement("section");
searchPanel.id = "liveJobSearch";

searchPanel.innerHTML = `
  <h3>Live Job Search – Adzuna</h3>
  <p>Search AP, P2P, invoice processing and finance jobs.</p>

  <select id="liveCity" aria-label="Choose city">
    ${CITIES.map(city =>
      `<option>${esc(city)}</option>`
    ).join("")}
  </select>

  <select id="liveRole" aria-label="Choose role">
    <option value="All relevant roles">All relevant roles</option>
    <option>Accounts Payable</option>
    <option>Procure to Pay</option>
    <option>Invoice Processing</option>
    <option>Finance Operations</option>
    <option>SAP Finance</option>
    <option>Accounts Assistant</option>
    <option>Junior Accountant</option>
    <option>Vendor Payments</option>
    <option>Finance Executive</option>
  </select>

  <select id="postedWithin" aria-label="Posted date">
    <option value="24">Posted in last 24 hours</option>
    <option value="168">Posted in last 7 days</option>
    <option value="720" selected>Posted in last 30 days</option>
  </select>

  <select id="salaryFilter" aria-label="Salary filter">
    <option value="any">Any salary</option>
    <option value="250000">₹2.5 LPA+ (include undisclosed)</option>
    <option value="300000">₹3 LPA+ (include undisclosed)</option>
    <option value="350000">₹3.5 LPA+ (include undisclosed)</option>
  </select>

  <select id="experienceFilter" aria-label="Experience filter">
    <option value="any">Experience: verify / any</option>
    <option value="0-2">0–2 years only (where disclosed)</option>
  </select>

  <button id="liveSearchBtn" type="button">
    Search live jobs
  </button>

  <p id="liveMessage" role="status" aria-live="polite"></p>
  <div id="liveResults"></div>
`;

$("#jobs").parentElement.insertBefore(searchPanel, $("#jobs"));

// MULTI-PLATFORM SEARCH SHORTCUTS

const platformSearch = document.createElement("section");
platformSearch.id = "platformSearch";

platformSearch.innerHTML = `
  <h3>Search Other Job Platforms</h3>
  <p>
    Search links open the selected platform or official employer career pages.
    These are discovery links, not direct portal API integrations.
    Verify each vacancy on its original website.
  </p>
  <div id="platformLinks"></div>
`;

searchPanel.appendChild(platformSearch);

function updatePlatformLinks() {
  const city = $("#liveCity").value;

  const role = $("#liveRole").value === "All relevant roles"
    ? "Accounts Payable OR P2P OR Invoice Processing OR Finance"
    : $("#liveRole").value;

  const query = `${role} ${city} fresher OR 0-2 years`;

  const platforms = [
    { name: "LinkedIn", domain: "site:linkedin.com/jobs" },
    { name: "Naukri", domain: "site:naukri.com" },
    { name: "Indeed", domain: "site:in.indeed.com" },
    { name: "Glassdoor", domain: "site:glassdoor.co.in" },
    { name: "Foundit", domain: "site:foundit.in" },
    { name: "Official Company Career Sites", domain: "careers OR jobs" },
    { name: "Company Career Pages (Google Jobs search)", domain: "" }
  ];

  $("#platformLinks").innerHTML = platforms.map(platform => {
    const searchQuery = platform.domain
      ? `${platform.domain} ${query}`
      : `${query} official company careers`;

    const url =
      "https://www.google.com/search?q=" +
      encodeURIComponent(searchQuery);

    return `
      <p>
        <a href="${safeUrl(url)}"
          target="_blank"
          rel="noopener">
          Search ${esc(platform.name)} ↗
        </a>
      </p>
    `;
  }).join("");
}

$("#liveCity").addEventListener("change", updatePlatformLinks);
$("#liveRole").addEventListener("change", updatePlatformLinks);
updatePlatformLinks();

// ROLE AND COMPANY FILTER

function suitable(job) {
  const title = String(job.title || "").toLowerCase();
  const company = String(job.company || "").toLowerCase();

  if (EXCLUDED.some(name =>
    company.includes(name.toLowerCase())
  )) {
    return false;
  }

  const relevant =
    /accounts? payable|\bap\b|procure[\s-]*to[\s-]*pay|\bp2p\b|\bptp\b|invoice|finance|financial|accountant|accounting|accounts assistant|vendor payment|billing|treasury|reconciliation|purchase executive|procurement|sap finance/i.test(title);

  const senior =
    /\bsenior\b|\bsr\.?\b|supervisor|supervisory|manager|team lead|team leader|director|head of|vice president|lead consultant|principal|chief/i.test(title);

  return relevant && !senior;
}

// SALARY FILTER

function salaryValue(job) {
  const min = Number(job.salary_min);
  const max = Number(job.salary_max);

  if (Number.isFinite(min) && min > 0) return min;
  if (Number.isFinite(max) && max > 0) return max;

  const raw = String(job.salary || "").replace(/,/g, "");
  const lakh = raw.match(/(?:₹|rs\.?\s*)?([0-9]+(?:\.[0-9]+)?)\s*l(?:pa|akh)?/i);

  if (lakh) return Number(lakh[1]) * 100000;

  return null;
}

// EXPERIENCE REVIEW

function experienceFits(job) {
  const value = String(
    job.experienceLabel ||
    job.experience ||
    job.description ||
    ""
  );

  if (!value) return null;

  const text = value.toLowerCase();

  if (/\b(3|4|5|6|7|8|9|10)\s*\+?\s*(years?|yrs?)\b/.test(text)) {
    return false;
  }

  const range = text.match(
    /(\d+)\s*(?:-|to)\s*(\d+)\s*(years?|yrs?)/
  );

  if (range && Number(range[2]) > 2) return false;

  if (/fresher|entry.level|0\s*(?:-|to)\s*2\s*(years?|yrs?)|1\s*(?:-|to)\s*2\s*(years?|yrs?)/.test(text)) {
    return true;
  }

  return null;
}

// DUPLICATE DETECTION

function normalizeJobTitle(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(the|and|for|of|in|at|to|with|a|an)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function titleSimilarity(first, second) {
  const a = new Set(normalizeJobTitle(first).split(" ").filter(Boolean));
  const b = new Set(normalizeJobTitle(second).split(" ").filter(Boolean));

  if (!a.size || !b.size) return 0;

  const shared = [...a].filter(word => b.has(word)).length;

  return shared / (a.size + b.size - shared);
}

function sameEmployer(first, second) {
  return String(first.company || "").trim().toLowerCase() ===
    String(second.company || "").trim().toLowerCase();
}

function exactDuplicate(first, second) {
  const firstId = String(first.jobid || "").trim();
  const secondId = String(second.jobid || "").trim();

  if (firstId && secondId && firstId === secondId) return true;

  const firstUrl = String(first.url || "")
    .trim().replace(/[?#].*$/, "").replace(/\/$/, "");

  const secondUrl = String(second.url || "")
    .trim().replace(/[?#].*$/, "").replace(/\/$/, "");

  if (firstUrl && secondUrl && firstUrl === secondUrl) return true;

  return sameEmployer(first, second) &&
    normalizeJobTitle(first.title) === normalizeJobTitle(second.title);
}

function removeExactSearchDuplicates(items) {
  const newestFirst = [...items].sort((a, b) =>
    (Date.parse(b.created || "") || 0) -
    (Date.parse(a.created || "") || 0)
  );

  const kept = [];

  for (const item of newestFirst) {
    if (!kept.some(existing => exactDuplicate(existing, item))) {
      kept.push(item);
    }
  }

  return kept;
}

function hasPossibleDuplicate(job, allItems) {
  return allItems.some(other =>
    other !== job &&
    sameEmployer(job, other) &&
    !exactDuplicate(job, other) &&
    titleSimilarity(job.title, other.title) >= 0.5
  );
}

// TRACKER DUPLICATE CHECK

function isDuplicate(job) {
  return jobs.some(existing =>
    (job.jobid && String(existing.jobid) === String(job.jobid)) ||
    (job.url && existing.url === job.url) ||
    (
      existing.company === job.company &&
      existing.title === job.title
    )
  );
}

function addJob(job) {
  if (isDuplicate(job)) return false;

  jobs.unshift({
    ...job,
    id: newId(),
    status: "To review"
  });

  return true;
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// SEARCH ONE TERM

async function searchOneTerm(term, city) {
  const params = new URLSearchParams({
    q: term,
    where: city
  });

  const response = await authorizedFetch(
    `${API}/search?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(`Search failed for ${term}`);
  }

  const data = await response.json();

  return Array.isArray(data.results)
    ? data.results
    : Array.isArray(data.jobs)
      ? data.jobs
      : [];
}

// VERSION 2.1 — RESUME MATCH ESTIMATE


const RESUME_SKILL_GROUPS = [
  {
    name: "Accounts Payable",
    weight: 30,
    keywords: [
      "accounts payable",
      "invoice processing",
      "invoice verification",
      "bill processing",
      "payment processing",
      "vendor payment"
    ]
  },
  {
    name: "P2P",
    weight: 25,
    keywords: [
      "procure to pay",
      "procure-to-pay",
      "p2p",
      "purchase order",
      "goods receipt",
      "grn",
      "three way match",
      "three-way match"
    ]
  },
  {
  name: "SAP",
  weight: 20,
  keywords: [
    "sap mm",
    "sap fico",
    "sap",
    "miro",
    "migo",
    "f-53"
  ]
  },
  {
    name: "Excel",
    weight: 15,
    keywords: [
      "excel",
      "vlookup",
      "mis reporting",
      "spreadsheet",
      "reporting"
    ]
  },
  {
    name: "Finance Operations",
    weight: 10,
    keywords: [
      "finance operations",
      "emd",
      "payment documentation",
      "reconciliation",
      "accounts assistant"
    ]
  }
];


function classifyExperience(job) {
  const content = [
  job.title,
  job.description,
  job.category
].join(" ").toLowerCase();

  if (/fresher|freshers|no experience|without experience/.test(content)) {
    return "Fresher";
  }

  const range = content.match(
    /(\d+(?:\.\d+)?)\s*(?:-|to)\s*(\d+(?:\.\d+)?)\s*(?:years?|yrs?)/
  );

  if (range) {
    const min = Number(range[1]);
    const max = Number(range[2]);

    if (min === 0 && max <= 1) return "0–1 years";
    if (min >= 1 && max <= 2) return "1–2 years";
    if (min === 0 && max <= 2) return "0–2 years";
    if (min >= 3) return "3+ years";
    return `${min}–${max} years`;
  }

  const single = content.match(
    /(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)/
  );

  if (single) {
    const years = Number(single[1]);

    if (years === 0) return "Fresher";
    if (years <= 1) return "0–1 years";
    if (years <= 2) return "1–2 years";
    return "3+ years";
  }

  return "Not specified";
}


// EMPLOYER CAREER PAGE DISCOVERY

function employerCareersUrl(job) {
  const company = String(job.company || "").trim();

  if (!company) return "";

  return "https://www.google.com/search?q=" +
    encodeURIComponent(`${company} official careers jobs`);
}

function experienceReview(job) {
  const result = experienceFits(job);

  if (result === false) return "3+ years may be required";
  if (result === true) return "Fresher / 0–2 years indicated";

  return "Not confirmed — check job description";
}

// SEARCH BUTTON

$("#liveSearchBtn").addEventListener("click", async () => {
  const city = $("#liveCity").value;
  const role = $("#liveRole").value;
  const postedWithin = $("#postedWithin").value;
  const salaryFilter = $("#salaryFilter").value;
  const experienceFilter = $("#experienceFilter").value;

  const results = $("#liveResults");

  results.innerHTML = "<p>Searching matching vacancies...</p>";

  try {
    const terms = role === "All relevant roles"
      ? SEARCH_TERMS
      : [role];

    let collected = [];

    for (const term of terms) {
      try {
        const found = await searchOneTerm(term, city);
        collected.push(...found);
      } catch (error) {
        console.warn(error);
      }

      await wait(150);
    }

    let matches = removeExactSearchDuplicates(collected)
      .filter(job => suitable(job));

    // POSTING DATE FILTER

    if (postedWithin !== "Any time") {
      const days = Number(postedWithin);
      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

      matches = matches.filter(job => {
        const date = Date.parse(job.created || "");
        return Number.isFinite(date) && date >= cutoff;
      });
    }

    // SALARY FILTER
    // Undisclosed salaries remain visible for manual verification.

    if (salaryFilter !== "any") {
      const minimum = Number(salaryFilter);

      matches = matches.filter(job => {
        const salary = salaryValue(job);
        return salary === null || salary >= minimum;
      });
    }

    // EXPERIENCE FILTER

    if (experienceFilter === "0-2") {
      matches = matches.filter(job =>
        experienceFits(job) !== false
      );
    }

     
matches = matches.sort((a, b) => {
  const scoreA = resumeMatch(a).score;
  const scoreB = resumeMatch(b).score;

  if (scoreB !== scoreA) {
    return scoreB - scoreA;
  }

  return (
    (Date.parse(b.created || "") || 0) -
    (Date.parse(a.created || "") || 0)
  );
});
    

    if (!matches.length) {
      results.innerHTML =
        "<p>No matching vacancies found. Try another location, role or date range.</p>";
      return;
    }

    results.innerHTML = `
      <p class="search-count">
        ${matches.length} matching vacancies found
      </p>

      ${matches.map(job => {
        const match = resumeMatch(job);
        const experienceLevel = classifyExperience(job);
        const experience = experienceReview(job);
        const salary = salaryValue(job);
        const possibleDuplicate = hasPossibleDuplicate(job, matches);

        return `
          <article class="job">
            <h4>${esc(job.title || "Job title not listed")}</h4>

            <p>
              <strong>${esc(job.company || "Company not listed")}</strong>
            </p>

            <p>${esc(job.location || city)}</p>

            <p>
              Salary:
              ${salary === null
                ? "Not disclosed — verify with employer"
                : "₹" + Math.round(salary).toLocaleString("en-IN") + " onwards"}
            </p>

            <p>Experience review: ${esc(experience)}</p>

            <p>
              Resume keyword match estimate:
              <strong>${match.score}%</strong>
            </p>

            <p>
              Matched keywords:
              ${esc(match.matched.slice(0, 5).join(", ") || "Limited information available")}
            </p>
            
            <p>
              Skill areas to check:
              ${esc(match.missing.join(", ") || "No major gaps detected")}
            </p>
           
            <p>
              Experience level:
             <strong>${esc(experienceLevel)}</strong>
            </p>

            ${possibleDuplicate
              ? `<p>Possible duplicate — please compare before applying.</p>`
              : ""}

            <p>
              <a href="${esc(job.url || "#")}" target="_blank" rel="noopener">
                View original vacancy
              </a>
            </p>

            <p>
              <a href="${esc(employerCareersUrl(job))}" target="_blank" rel="noopener">
                Find employer's official careers page
              </a>
            </p>

            <button
              class="add-search-job"
              data-jobid="${esc(job.jobid || "")}"
              data-url="${esc(job.url || "")}"
            >
              Add to tracker
            </button>
          </article>
        `;
      }).join("")}
    `;

    results.querySelectorAll(".add-search-job").forEach(button => {
      button.addEventListener("click", () => {
        const job = matches.find(item =>
          String(item.jobid || "") === button.dataset.jobid ||
          String(item.url || "") === button.dataset.url
        );

        if (!job) return;

        if (addJob(job)) {
          localStorage.setItem(KEY, JSON.stringify(jobs));
          render();
          button.textContent = "Added to tracker";
          button.disabled = true;
        } else {
          button.textContent = "Already in tracker";
          button.disabled = true;
        }
      });
    });
  
  } catch (error) {
    console.error("Ramanan AI Search Error:", error);

    results.innerHTML = `
      <p>Search error:</p>
      <p>${esc(error.message || "Unknown error")}</p>
    `;
  }
});

  
// IMPORT JOBS

$("#importBtn")?.addEventListener("click", async () => {
  try {
    const response = await fetch("jobs.json");

    if (!response.ok) {
      throw new Error("Could not load jobs.json");
    }

    const data = await response.json();
    const imported = Array.isArray(data) ? data : [];

    let added = 0;

    imported.forEach(job => {
      if (addJob(job)) added++;
    });

    localStorage.setItem(KEY, JSON.stringify(jobs));
    render();

    alert(`${added} new jobs imported.`);
  } catch (error) {
    alert("Import failed. Please try again.");
    console.error(error);
  }
});

// INITIAL RENDER

render();
                              
          
