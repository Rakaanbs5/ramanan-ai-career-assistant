// RAMANAN AI – CAREER ASSISTANT | VERSION 2.2.0
// Repairs experience classification and preserves resume matching, duplicate checks,
// employer-careers discovery, and application tracking. Does not auto-apply.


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
    These are discovery links, not direct portal API integrations. Verify each vacancy on its original website.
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

  return relevant &&
    !senior &&
    job.experienceSuitable !== false;
}

// OPTIONAL FILTERS: only use salary/experience data actually supplied by the source.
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

function experienceFits(job) {
  const value = String(job.experienceLabel || job.experience || job.description || "");
  if (!value) return null;
  const text = value.toLowerCase();
  const range = text.match(/(\d+)\s*(?:-|to)\s*(\d+)\s*(years?|yrs?)/);
  if (range && Number(range[2]) > 2) return false;
  const duration = text.match(/\b(\d+)\s*\+?\s*(years?|yrs?)\b/);
  if (duration && Number(duration[1]) > 2) return false;
  if (/fresher|entry.level|0\s*(?:-|to)\s*2\s*(years?|yrs?)|1\s*(?:-|to)\s*2\s*(years?|yrs?)/.test(text)) return true;
  return null;
}

// EXPERIENCE REVIEW: this reads only the text supplied by the job source.
function experienceReview(job) {
  const source = String(job.experienceLabel || job.experience || job.description || "");
  const result = experienceFits(job);
  if (result === false) return "May require more than 2 years — verify before applying";
  if (result === true) return "Fresher / 0–2 years indicated — verify full description";
  return source
    ? "Experience requirement unclear — check full job description"
    : "Not provided by job source — check employer listing";
}

// Version 2.2 repair: supplies the experience label used by job cards.
// This is a text-based estimate; verify the employer's full listing.
function classifyExperience(job) {
  const source = [job.experienceLabel, job.experience, job.description, job.title].filter(Boolean).join(" ");
  const text = source.toLowerCase();
  if (!text.trim()) return "Not disclosed";
  if (/fresher|entry[ -]?level|no experience/i.test(text)) return "Fresher";
  const range = text.match(/(\d+)\s*(?:-|to)\s*(\d+)\s*(?:years?|yrs?)/i);
  if (range) {
    const low = Number(range[1]), high = Number(range[2]);
    if (low === 0 && high <= 1) return "0–1 year";
    if (low === 0 && high <= 2) return "0–2 years";
    if (low <= 1 && high <= 2) return "1–2 years";
    if (high >= 3) return "3+ years";
  }
  const duration = text.match(/\b(\d+)\s*\+?\s*(?:years?|yrs?)\b/i);
  if (duration && Number(duration[1]) >= 3) return "3+ years";
  if (/\b1\s*\+\s*(?:years?|yrs?)\b/i.test(text)) return "1+ years — verify";
  return "Verify with employer";
}

// Resume match estimate based on Ramanan's stated AP/P2P and SAP experience.
// This is a transparent keyword estimate, not an ATS score or hiring prediction.
const RESUME_SKILLS = [
  { label: "Accounts Payable", weight: 3, pattern: /accounts? payable|\bap\b/ },
  { label: "P2P / Procure to Pay", weight: 3, pattern: /procure.?to.?pay|\bp2p\b|\bptp\b/ },
  { label: "Invoice processing", weight: 3, pattern: /invoice|billing|invoice verification/ },
  { label: "Payment processing", weight: 2, pattern: /payment|vendor payment|disbursement/ },
  { label: "Vendor reconciliation", weight: 2, pattern: /vendor reconciliation|reconciliation|vendor statement/ },
  { label: "SAP", weight: 2, pattern: /\bsap\b|miro|migo|fico/ },
  { label: "Excel / reporting", weight: 1, pattern: /excel|vlookup|spreadsheet|mis report/ },
  { label: "Finance operations", weight: 2, pattern: /finance operations|financial operations|finance/ },
  { label: "Purchase / PO", weight: 1, pattern: /purchase order|\bpo\b|procurement/ },
  { label: "Accounts / accounting", weight: 1, pattern: /accountant|accounting|accounts assistant/ }
];

function resumeMatch(job) {
  const text = `${job.title || ""} ${job.description || ""} ${job.category || ""}`.toLowerCase();
  let earned = 0;
  let possible = 0;
  const matched = [];
  for (const skill of RESUME_SKILLS) {
    possible += skill.weight;
    if (skill.pattern.test(text)) {
      earned += skill.weight;
      matched.push(skill.label);
    }
  }
  return {
    score: possible ? Math.round((earned / possible) * 100) : 0,
    matched
  };
}

// Opens a targeted search for the employer's official careers page.
// It is a discovery link, not a verified direct employer URL.
function companyCareerSearchUrl(job) {
  const query = `${job.company || "employer"} official careers ${job.title || "jobs"}`;
  return "https://www.google.com/search?q=" + encodeURIComponent(query);
}

function descriptionPreview(job) {
  const description = String(job.description || "").replace(/\s+/g, " ").trim();
  return description ? description.slice(0, 650) + (description.length > 650 ? "…" : "") : "Full description not supplied by Adzuna. Open the vacancy to review requirements.";
}

// SAFE SEARCH DUPLICATE DETECTION
// Exact duplicates are removed. Similar titles from the same employer are
// retained and labelled so the user can decide whether they are the same role.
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

  const firstUrl = String(first.url || "").trim().replace(/[?#].*$/, "").replace(/\/$/, "");
  const secondUrl = String(second.url || "").trim().replace(/[?#].*$/, "").replace(/\/$/, "");
  if (firstUrl && secondUrl && firstUrl === secondUrl) return true;

  return sameEmployer(first, second) &&
    normalizeJobTitle(first.title) === normalizeJobTitle(second.title);
}

function removeExactSearchDuplicates(items) {
  const newestFirst = [...items].sort((a, b) =>
    (Date.parse(b.created || "") || 0) - (Date.parse(a.created || "") || 0)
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

// DUPLICATE CHECK IN THE APPLICATION TRACKER

function isDuplicate(job) {
  return jobs.some(existing =>
    (job.jobid &&
      String(existing.jobid) === String(job.jobid)) ||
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

// CLOUDFLARE / ADZUNA SEARCH WITH LOGIN

async function searchOneTerm(term, city) {
  const url =
    `${API}/search?q=${encodeURIComponent(term)}` +
    `&where=${encodeURIComponent(city)}`;

  const response = await authorizedFetch(url);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.error || `HTTP ${response.status}`
    );
  }

  if (!Array.isArray(data.jobs)) {
    throw new Error("Invalid search response");
  }

  return data.jobs;
}

// SEARCH BUTTON

$("#liveSearchBtn").onclick = async () => {
  const button = $("#liveSearchBtn");
  const message = $("#liveMessage");
  const results = $("#liveResults");

  const city = $("#liveCity").value;
  const selectedRole = $("#liveRole").value;

  const terms = selectedRole === "All relevant roles"
    ? SEARCH_TERMS
    : [selectedRole];

  button.disabled = true;
  message.textContent = "Checking login and searching vacancies...";
  results.innerHTML = "";

  try {
    await getToken();

    const allJobs = [];
    const failures = [];

    for (let index = 0; index < terms.length; index++) {
      const term = terms[index];

      message.textContent =
        `Searching ${index + 1} of ${terms.length}: ${term}`;

      try {
        const found = await searchOneTerm(term, city);
        allJobs.push(...found);
      } catch (error) {
        failures.push(`${term}: ${error.message}`);

        if (/login|required|expired|401/i.test(error.message)) {
          throw error;
        }
      }

      if (index < terms.length - 1) {
        await wait(350);
      }
    }

    if (!allJobs.length) {
      throw new Error(
        failures.join("; ") || "No jobs returned"
      );
    }

    // Remove only confirmed duplicates; do not discard similar roles.
    const uniqueJobs = removeExactSearchDuplicates(allJobs);

    const hours = Number($("#postedWithin").value || 720);
    const now = Date.now();
    const cutoff = now - hours * 60 * 60 * 1000;

    const minimumSalary = $("#salaryFilter").value === "any"
      ? null
      : Number($("#salaryFilter").value);
    const experienceMode = $("#experienceFilter").value;

    const matches = uniqueJobs.filter(job => {
      const posted = Date.parse(job.created || "");
      const salary = salaryValue(job);
      const experience = experienceFits(job);
      // Keep vacancies with undisclosed salary; user must verify salary
      // on the employer's original vacancy page. Exclude only disclosed
      // salaries that are below the selected minimum.
      const salaryPass = minimumSalary === null ||
        salary === null ||
        salary >= minimumSalary;
      const experiencePass = experienceMode !== "0-2" || experience !== false;

      return suitable(job) &&
        Number.isFinite(posted) &&
        posted <= now &&
        posted >= cutoff &&
        salaryPass &&
        experiencePass;
    }).sort((a, b) =>
      Date.parse(b.created) - Date.parse(a.created)
    );

    if (!matches.length) {
      const period = hours === 24
        ? "24-hour"
        : hours === 168
          ? "7-day"
          : "30-day";

      message.textContent =
        `Search completed, but no matching vacancies were found ` +
        `in the selected ${period} period.` +
        (failures.length
          ? ` ${failures.length} searches failed.`
          : "");

      return;
    }

    message.textContent =
      `${matches.length} matching jobs found. ` +
      "Review each vacancy before applying.";

    results.innerHTML = matches.map((job, index) => `
      <article class="job">
        <div>
          <h4>${esc(job.title)} · ${esc(job.company)}</h4>

          <p>
            ${esc(job.location || "Location not listed")}
            · ${esc(job.salary || "Salary not disclosed — verify with employer")}
          </p>

          <p>${esc(job.created || "")}</p>

          <p>
            Experience review:
            ${esc(experienceReview(job))}
          </p>

          <p>
            Resume match estimate:
            <strong>${resumeMatch(job).score}%</strong>
            ${resumeMatch(job).matched.length
              ? ` · Skills: ${esc(resumeMatch(job).matched.join(", "))}`
              : " · Few matching keywords found in the available listing text"}
          </p>

          <details class="job-description-review">
            <summary>Review job description and experience</summary>
            <p>${esc(descriptionPreview(job))}</p>
          </details>

          ${hasPossibleDuplicate(job, matches) ? `
            <p class="duplicate-warning" role="note">
              Possible duplicate: similar vacancy from the same employer.
              Compare the job description and job ID before applying.
            </p>
          ` : ""}

          ${job.url ? `
            <a class="open-link"
              href="${safeUrl(job.url)}"
              target="_blank"
              rel="noopener">
              View vacancy ↗
            </a>
          ` : ""}
          <p>
            <a class="open-link"
              href="${safeUrl(companyCareerSearchUrl(job))}"
              target="_blank"
              rel="noopener">
              Find ${esc(job.company)} official careers page ↗
            </a>
          </p>
        </div>

        <button type="button"
          class="secondary"
          data-import="${index}">
          Add to tracker
        </button>
      </article>
    `).join("");

    results.querySelectorAll("[data-import]").forEach(button => {
      button.onclick = () => {
        const job = matches[Number(button.dataset.import)];

        if (job && addJob(job)) {
          save();
          button.textContent = "Added";
        } else {
          button.textContent = "Already added";
        }

        button.disabled = true;
      };
    });

    if (failures.length) {
      message.textContent +=
        ` Note: ${failures.length} search terms could not be completed.`;
    }

  } catch (error) {
    message.textContent = `Search failed: ${error.message}`;

  } finally {
    button.disabled = false;
  }
};

// IMPORT JOBS FROM jobs.json

const importButton = document.createElement("button");
importButton.textContent = "Import Jobs";
importButton.className = "secondary";
importButton.id = "importJobs";

$("#addJobTop").insertAdjacentElement("afterend", importButton);

importButton.onclick = async () => {
  importButton.disabled = true;
  importButton.textContent = "Importing...";

  try {
    const response = await fetch(
      `./jobs.json?updated=${Date.now()}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error(`Could not load jobs.json: ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data.jobs)) {
      throw new Error("Invalid jobs.json format");
    }

    let added = 0;

    for (const item of data.jobs) {
      if (!item.company || !item.title) continue;
      if (addJob(item)) added++;
    }

    save();
    alert(`${added} new job(s) imported.`);

  } catch (error) {
    alert(`Import failed: ${error.message}`);

  } finally {
    importButton.disabled = false;
    importButton.textContent = "Import Jobs";
  }
};

render();
  
