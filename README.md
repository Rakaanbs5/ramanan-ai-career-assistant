# Ramanan AI – Career Assistant (Liquid Glass UI)

## Files
- `index.html` – refreshed responsive workspace layout
- `style.css` – purple/blue Liquid Glass styling
- `app.js` – existing application logic, preserved from the uploaded version

## Deploy/update on GitHub Pages
1. Open your repository: https://github.com/Rakaanbs5/ramanan-ai-career-assistant
2. Upload and replace `index.html`, `style.css`, and `app.js` in the repository root.
3. Commit the changes to the `main` branch.
4. Open the GitHub Pages website and refresh. If the old design remains, refresh again after a minute or clear the browser cache.

## Important
The existing `app.js` still uses your Cloudflare Worker API and Adzuna search. Do not change Worker secrets or paste them into GitHub files. The app's tracker entries remain in browser localStorage on the device/browser where they were added. Other job portals are opened as search links, not connected live APIs. Job applications are not submitted automatically.
