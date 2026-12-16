# Deploy the shared vote backend (Google Apps Script)

1. Go to https://sheets.new to create a new Google Sheet. Name it something like "Les Arcs votes".
2. In the Sheet, open **Extensions > Apps Script**.
3. Delete the default code in the editor, paste the full contents of `apps-script/Code.gs`, and click **Save**.
4. Click **Deploy > New deployment**. Click the gear icon next to "Select type" and choose **Web app**.
5. Set **Execute as: Me** and **Who has access: Anyone**. Click **Deploy**.
6. Approve the permissions when Google asks (it needs access to this spreadsheet).
7. Copy the **Web app URL**. It ends in `/exec`.
8. In `app.js`, set `const VOTE_API_URL = "<that /exec URL>";`, then commit and push. GitHub Pages updates in about a minute.

Notes
- Opening the /exec URL in a browser should show JSON like `{"votes":[],"counts":{"flight":{},"transfer":{},"stay":{}}}`.
- A "Votes" tab is created automatically on the first vote or read.
- Voting again with the same name (any capitalisation) replaces that person's row.
- If you change Code.gs later, use **Deploy > Manage deployments > Edit (pencil) > Version: New version > Deploy** so the /exec URL stays the same.
