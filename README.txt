# Ramanan AI – Career Assistant · Version 2.3

This package updates the **development branch only**. It does not change your production branch or production Worker.

## Files
- `index.html` – page structure and Google Identity Services loader
- `style.css` – dark purple glass interface, mobile responsive
- `app.js` – Google sign-in, development API connection, Adzuna search, local tracker
- `worker-v23-experience-fix.txt` – safe replacement for the experience filter helper in your existing development Worker

## Before publishing
1. In `app.js`, replace `PASTE_YOUR_GOOGLE_CLIENT_ID_HERE` with the **public Google OAuth Web Client ID** already configured as `GOOGLE_CLIENT_ID` in your development Worker. Do not put `TOKEN_SECRET`, Adzuna keys, or any other secret in frontend files.
2. Google Cloud OAuth client: add this authorised JavaScript origin exactly:
   `https://rakaanbs5.github.io`
3. Keep the development Worker URL in `app.js` as:
   `https://ramanan-ai-job-search-v23.ramanank333.workers.dev`
4. Upload/replace only `index.html`, `style.css`, and `app.js` on GitHub branch `version-2-3-development`.
5. Do not merge to `main` or change the production Worker yet.

## Important behaviour
- Only Adzuna is directly connected to the app's search API. LinkedIn, Naukri, Indeed, Foundit and Glassdoor are direct platform links, not API integrations.
- Application tracking is stored in this browser's local storage. It is not cloud-synchronised.
- The keyword-fit percentage is a rough keyword estimate, not an ATS score or hiring prediction.
- The app does not submit job applications.
- Unknown salary and experience are not proof of a match; verify them in the original vacancy.
- Existing exclusions include companies you previously told us you had applied to. Check the list in `app.js` before relying on it.

## Test checklist
- Google sign-in completes and the API accepts the session.
- Search with all roles/all cities.
- Search with one role and one city.
- Open a vacancy and confirm its original job-board page.
- Track a vacancy, refresh, and confirm it remains in the tracker.
- Change a status and export the CSV.
- Confirm the production site and production Worker remain unchanged.

If sign-in fails, check the OAuth authorised origin, exact client ID, Worker `GOOGLE_CLIENT_ID`, and Worker CORS origin. Never paste private secrets into GitHub Pages.
