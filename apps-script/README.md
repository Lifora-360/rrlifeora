# Booking form → Google Sheet

Requests from `book.html` are saved as rows in the Google Sheet "RR Lifeora – Appointment requests"
(columns: Received, Name, Phone, Branch, Service, Doctor, Preferred date, Email, Notes, Page, Status).

One-time setup (5 minutes):
1. Open the sheet → **Extensions › Apps Script**.
2. Replace the editor contents with `Code.gs` from this folder. Save.
3. **Deploy › New deployment** → type **Web app** → Execute as **Me**, Who has access **Anyone** → Deploy, and allow the permissions.
4. Copy the Web app URL (ends in `/exec`) into `formEndpoint` in `tools/data.mjs`, run `node tools/build.mjs`, commit.

Until the URL is set, the form falls back to opening WhatsApp to the chosen branch.
When you change the script later, use **Deploy › Manage deployments › Edit › New version** so the URL stays the same.
