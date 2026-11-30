# Ramanan AI – Career Assistant (starter website)

This is a static personal job-tracking dashboard. It stores job entries in the browser's localStorage on the device where it is opened.

## Deploy from Android using GitHub Pages
1. Sign in to GitHub in Chrome: https://github.com
2. Create a new **public** repository named `ramanan-ai-career-assistant`.
3. Upload `index.html`, `style.css`, and `app.js` from this folder to the repository root.
4. Open the repository's **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Choose branch `main` and folder `/ (root)`, then Save.
7. Wait for the Pages URL to appear. It will look like `https://YOUR-USERNAME.github.io/ramanan-ai-career-assistant/`.

GitHub Pages is static hosting. Keep private details out of the public repository. Do not add passwords, API keys, OTPs, identity documents, or personal resume data to these files.

## Current limitations
- No automatic job-board scraping or platform login.
- No application submission.
- No AI API is connected.
- Job entries stay in that browser/device; they do not sync to Google Sheets or another phone.
- You must verify job eligibility and submit applications on the employer's official site.

This starter is a foundation for the personal dashboard. Real AI search and application workflows need a secure backend, permitted job-data sources, and account-specific integrations. Do not expose API keys in front-end JavaScript.
