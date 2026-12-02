# Ramanan AI – Career Assistant | Version 2.2.0

## Included
- `index.html` – dashboard structure
- `style.css` – responsive glass-style interface
- `app.js` – tracker, Worker login/search, filters, duplicate checks, resume keyword estimate, experience classification, employer-career discovery and jobs.json import

## Setup
1. Upload these files to the root of your GitHub Pages repository.
2. Keep the existing Cloudflare Worker URL in `app.js`.
3. Confirm the Worker `/login` and `/search` endpoints and Adzuna configuration.
4. Open GitHub Pages, sign in when prompted, and test a search.

## Important
This package is based on the saved Version 2.1 source snapshot available in this chat, with the missing `classifyExperience(job)` function added. The live GitHub `app.js` URL could not be retrieved completely, so this is not guaranteed to be an exact copy of the current live repository. Compare before replacing live files. Resume match is a keyword estimate, not an ATS score. Salary and experience must be verified on the employer listing. The app does not auto-submit applications.
