# SAT tracker

A one-page tracker for SAT practice. Log each question (skill, difficulty, right or wrong, why), and it sorts the official SAT skills into **Needs to learn**, **Needs practice** and **Solid**. It also has a redo queue for missed questions, a practice-test score chart and Excel/CSV import and export.

The data lives in a Google Sheet that you own. This repository holds only the page, with no data and no links to the sheet.

## Set up the Google Sheet (one time, about 10 minutes)

1. Create a new Google Sheet, for example "SAT tracker data", and copy the long ID from its address (between `/d/` and `/edit`).
2. Go to [script.new](https://script.new). Delete what's there, paste in everything from [`Code.gs`](Code.gs), put your sheet's ID in `SHEET_ID`, and click **Save**.
3. Optional: choose `setup` in the function menu at the top and click **Run** to create the tabs and add the PSAT and SAT scores. Approve the permissions prompt. Google warns that the app isn't verified because it's your own script: click **Advanced → Go to … (unsafe)**.
4. Click **Deploy → New deployment**. Click the gear icon and choose **Web app**, then set:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy** and copy the **Web app URL**. It ends in `/exec`.
6. Open the tracker site, paste that URL into **Connect your Google Sheet**, and click **Connect**. Do this once on each computer.

To let Charlotte edit the sheet directly, share it with her from Google Sheets' **Share** button. She needs the web app URL in her browser to use the site.

## Notes

- Rows typed straight into the **Questions** tab show up on the site within about a minute, or right away on reload. The **Skill** and **Result** columns are required, and loose wording like "vocab", "Y/N" or "✓/✗" works.
- If you change `Code.gs` later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.
- Anyone who has the web app URL can read and change the data, so keep it between the two of you.
