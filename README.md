# Ramanan AI – Career Assistant | Version 2.2.1

## Included
- `index.html` – dashboard structure and app entry point
- `style.css` – responsive dark glass interface
- `app.js` – local job tracker, Cloudflare Worker login/search, Adzuna search, role and company filters, duplicate checks, resume keyword estimate, experience classification, employer-career discovery, CSV export and `jobs.json` import
- `jobs.json` – one manually supplied job record (Hitachi Energy)

## Changes in 2.2.1
- Preserved the uploaded project structure, Worker URL, existing search flow and tracker features.
- Fixed experience screening so requirements such as 11+ years are not accidentally treated as suitable for a 0–2 year search.
- Updated the app.js cache-busting version in `index.html`.

## Setup
1. Back up the current GitHub repository files.
2. Upload all five files to the repository root.
3. Keep the existing Cloudflare Worker URL in `app.js` unless the Worker URL has changed.
4. Confirm the Worker `/login` and `/search` endpoints and Adzuna configuration.
5. Open GitHub Pages, sign in when prompted, and test a search.

## Important limitations
- The Cloudflare Worker and Adzuna service were not tested from this package build. Confirm live API behavior after deployment.
- Live vacancy search uses the Worker `/search` endpoint. LinkedIn, Naukri, Indeed, Glassdoor, Foundit and employer-career links are Google-targeted discovery shortcuts, not direct portal API integrations.
- Resume match is a keyword estimate, not an employer ATS score or hiring prediction.
- Salary and experience must be checked against the employer's original vacancy page. Undisclosed values need manual review.
- Saved tracker entries are stored in this browser/device using localStorage; export CSV regularly for backup.
- The app does not automatically submit job applications.
- The supplied `jobs.json` contains one job record. Its current availability is not verified; check the employer's listing before applying.
