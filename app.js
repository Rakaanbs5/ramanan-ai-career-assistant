const KEY = "ramanan_ai_jobs_v1";
const API = "https://ramanan-ai-job-search.ramanank333.workers.dev";
const $ = s => document.querySelector(s);

function readSavedJobs() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

let jobs = readSavedJobs();
const dialog = $("#jobDialog");
const form = $("#jobForm");

const EXCLUDED = [
  "HCLTech",
  "Flex",
  "Cognizant",
  "Standard Chartered",
  "TVS Electronics",
  "Accenture",
  "Capgemini",
  "Teleperformance",
  "Gradiant",
  "DHL",
  "IBM",
  "EXL",
  "Wipro",
  "CMA CGM",
  "Maersk",
  "EY",
  "GEODIS",
  "Asbri",
  "Alldigi",
  "DLF",
  "Willware",
  "White House Business Solutions"
];

const CITIES = [
  "Chennai",
  "Bengaluru",
  "Coimbatore",
  "Puducherry"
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

function openDialog() {
  if (!dialog || !form) return;
  form.reset();
  dialog.showModal();
}

$("#addJob").onclick = openDialog;
$("#addJobTop").onclick = openDialog;
$("#closeDialog").onclick = () => dialog.close();
$("#cancelDialog").onclick = () => dialog.close();

form.addEventListener("submit", event => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(form));

  jobs.unshift({
    ...data,
    id: newId(),
    status: data.status || "To review"
  });

  save();
  dialog.close();
});

$("#search").addEventListener("input", render);
$("#statusFilter").addEventListener("change", render);

window.removeJob = id => {
  if (confirm("Delete this job from this device?")) {
    jobs = jobs.filter(job => String(job.id) !== String(id));
    save();
  }
};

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

// EXPORT CSV

$("#exportBtn").onclick = () => {
  const columns = [
    "company",
    "title",
    "location",
    "salary",
    "url",
    "jobid",
    "status",
    "notes"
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

// LIVE JOB SEARCH

const searchPanel = document.createElement("section");
searchPanel.id = "liveJobSearch";

searchPanel.innerHTML = `
  <h3>Live Job Search – Adzuna</h3>

  <p>
    Search AP, P2P, invoice processing and finance
    operations jobs across employers.
  </p>

  <select id="liveCity" aria-label="Choose city">
    ${CITIES.map(city =>
      `<option>${esc(city)}</option>`
    ).join("")}
  </select>

  <select id="liveRole" aria-label="Choose job role">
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

  <select id="postedWithin" aria-label="Posted date range">
    <option value="24">Posted in last 24 hours</option>
    <option value="168">Posted in last 7 days</option>
    <option value="720" selected>Posted in last 30 days</option>
  </select>

  <button id="liveSearchBtn" type="button">
    Search live jobs
  </button>

  <p id="liveMessage" role="status" aria-live="polite"></p>

  <div id="liveResults"></div>
`;

$("#jobs").parentElement.insertBefore(searchPanel, $("#jobs"));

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

// DUPLICATE CHECK

function isDuplicate(job) {
  return jobs.some(existing =>
    (job.jobid &&
      String(existing.jobid) === String(job.jobid)) ||

    (job.url && existing.url === job.url) ||

    (existing.company === job.company &&
      existing.title === job.title)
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

// CONNECT TO CLOUDFLARE WORKER

async function searchOneTerm(term, city) {
  const url =
    `${API}/search?q=${encodeURIComponent(term)}` +
    `&where=${encodeURIComponent(city)}`;

  const response = await fetch(url, {
    headers: {
      Accept: "application/json"
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const reason =
      data.details || data.error || `HTTP ${response.status}`;

    throw new Error(`${term}: ${reason}`);
  }

  if (!Array.isArray(data.jobs)) {
    throw new Error(
      `${term}: search service returned an invalid response`
    );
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
  message.textContent = "Searching job titles one at a time...";
  results.innerHTML = "";

  try {
    const allJobs = [];
    const failures = [];

    for (let index = 0; index < terms.length; index++) {
      const term = terms[index];

      message.textContent =
        `Searching ${index + 1} of ${terms.length}: ${term}...`;

      try {
        const found = await searchOneTerm(term, city);
        allJobs.push(...found);
      } catch (error) {
        failures.push(error.message);
      }

      if (index < terms.length - 1) {
        await wait(350);
      }
    }

    if (!allJobs.length) {
      throw new Error(
        failures.length
          ? failures.join("; ")
          : "No jobs were returned by the search service"
      );
    }

    // REMOVE DUPLICATE SEARCH RESULTS

    const uniqueJobs = [...new Map(
      allJobs.map(job => [
        job.jobid || job.url || `${job.company}|${job.title}`,
        job
      ])
    ).values()];

    // POSTED DATE FILTER

    const hours = Number($("#postedWithin").value || 720);
    const now = Date.now();
    const cutoff = now - hours * 60 * 60 * 1000;

    const matches = uniqueJobs.filter(job => {
      const posted = Date.parse(job.created || "");

      return suitable(job) &&
        Number.isFinite(posted) &&
        posted <= now &&
        posted >= cutoff;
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
          ? ` ${failures.length} search term(s) failed.`
          : "");

      return;
    }

    message.textContent =
      `${matches.length} matching jobs found. ` +
      (failures.length
        ? `${failures.length} search term(s) failed; results may be incomplete. `
        : "All searches completed. ") +
      "Review each vacancy before applying.";

    // DISPLAY RESULTS

    results.innerHTML = matches.map((job, index) => `
      <article class="job">
        <div>
          <h4>
            ${esc(job.title)} · ${esc(job.company)}
          </h4>

          <p>
            ${esc(job.location || "Location not listed")}
            · ${esc(job.salary || "Not disclosed")}
          </p>

          <p>${esc(job.created || "")}</p>

          <p>
            Experience:
            ${esc(job.experienceLabel || "Not specified – verify")}
          </p>

          ${job.url ? `
            <a class="open-link"
              href="${safeUrl(job.url)}"
              target="_blank"
              rel="noopener">
              View vacancy ↗
            </a>
          ` : ""}
        </div>

        <button type="button"
          class="secondary"
          data-import="${index}">
          Add to tracker
        </button>
      </article>
    `).join("");

    // ADD JOB TO TRACKER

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

  } catch (error) {
    message.textContent =
      `Search failed: ${error.message}. Please try again later.`;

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
      throw new Error(
        `Could not load jobs.json (HTTP ${response.status})`
      );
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
  
