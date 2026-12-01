
// MULTI-PLATFORM JOB SEARCH SHORTCUTS

const platformSearch = document.createElement("section");
platformSearch.id = "platformSearch";

platformSearch.innerHTML = `
  <h3>Search Other Job Platforms</h3>
  <p>Open matching job searches on these platforms.</p>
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
    ["LinkedIn", "site:linkedin.com/jobs"],
    ["Naukri", "site:naukri.com"],
    ["Indeed", "site:in.indeed.com"],
    ["Glassdoor", "site:glassdoor.co.in"],
    ["Foundit", "site:foundit.in"],
    ["Company Careers", "official company careers"]
  ];

  $("#platformLinks").innerHTML = platforms.map(([name, site]) => {
    const url = "https://www.google.com/search?q=" +
      encodeURIComponent(`${site} ${query}`);

    return `
      <p>
        <a href="${url}" target="_blank" rel="noopener">
          Search ${name} ↗
        </a>
      </p>
    `;
  }).join("");
}

$("#liveCity").addEventListener("change", updatePlatformLinks);
$("#liveRole").addEventListener("change", updatePlatformLinks);

updatePlatformLinks();
