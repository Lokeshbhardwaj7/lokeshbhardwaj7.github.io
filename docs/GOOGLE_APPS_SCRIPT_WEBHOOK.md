# Free Lead Callback Webhook Setup (Google Sheets + Email Alert)

This guide connects your **30-Second Quick Callback Form** (in `Ask Lokesh AI` and all `?demo=...` previews) to your Google Sheet tracker (`1shr-Bgh8QQzZeyZevzBs6PD3FaOjfiQArRsR17_uOmA`) and sends an instant email notification at **₹0 cost**.

---

## Step 1: Create the Google Apps Script Web App

1. Open your tracker spreadsheet:
   `https://docs.google.com/spreadsheets/d/1shr-Bgh8QQzZeyZevzBs6PD3FaOjfiQArRsR17_uOmA/edit`
2. In the top menu, click **Extensions → Apps Script**.
3. Replace any existing code in `Code.gs` with the script below:

```javascript
const SPREADSHEET_ID = '1shr-Bgh8QQzZeyZevzBs6PD3FaOjfiQArRsR17_uOmA';
const SHEET_NAME = 'AI_Captured_Leads';
const DEMO_ALERTS_SHEET = 'Demo_Open_Alerts';
const ALERT_EMAIL = 'lokeshbhardwajlj@gmail.com';

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const istNow = Utilities.formatDate(
      new Date(),
      'Asia/Kolkata',
      'yyyy-MM-dd HH:mm:ss'
    );

    // 1. Live Demo Open Alert (when an invited client unlocks their private link)
    if (data.eventType === 'demo_opened') {
      let alertSheet = ss.getSheetByName(DEMO_ALERTS_SHEET);
      if (!alertSheet) {
        alertSheet = ss.insertSheet(DEMO_ALERTS_SHEET);
        alertSheet.appendRow(['Opened At (IST)', 'Preset ID', 'Client / Demo', 'Device / User Agent']);
        alertSheet.getRange(1, 1, 1, 4).setFontWeight('bold');
        alertSheet.setFrozenRows(1);
      }
      alertSheet.appendRow([
        istNow,
        data.presetId || '',
        data.businessName || data.presetId || '',
        data.userAgent || '',
      ]);

      MailApp.sendEmail(
        ALERT_EMAIL,
        `👀 [Demo Opened] ${data.presetId || 'Client'} just viewed their AI preview!`,
        `Your private client preview was just unlocked:\n\nTime (IST): ${istNow}\nPreset: ${data.presetId}\nDevice: ${data.userAgent || '-'}\n\nSheet: https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`
      );

      return ContentService.createTextOutput(
        JSON.stringify({ ok: true, eventType: 'demo_opened' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // 2. 30-Second Callback Lead Capture
    let sheet = ss.getSheetByName(SHEET_NAME);

    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow([
        'Captured At (IST)',
        'Preset ID',
        'Business / Demo',
        'Name',
        'Phone / WhatsApp',
        'Inquiry',
        'Language',
        'Priority',
        'Source',
        'Extra Context',
        'Lead ID',
      ]);
      sheet.getRange(1, 1, 1, 11).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      istNow,
      data.presetId || 'portfolio',
      data.businessName || '',
      data.name || '',
      data.phone || '',
      data.inquiry || '',
      (data.preferredLang || 'en').toUpperCase(),
      data.priority || 'inquiry',
      data.source || 'live-visitor',
      data.extraContext || '',
      data.id || '',
    ]);

    const subject = `[AI Chatbot Lead] ${data.businessName || data.presetId || 'Portfolio'} — ${data.name || 'New Inquiry'}`;
    const body = [
      'New 30-Second Callback Lead Captured:',
      '',
      `Time (IST): ${istNow}`,
      `Demo / Business: ${data.businessName || data.presetId || 'Portfolio'}`,
      `Name: ${data.name || '-'}`,
      `Phone / WhatsApp: ${data.phone || '-'}`,
      `Language: ${(data.preferredLang || 'en').toUpperCase()}`,
      `Priority: ${data.priority || 'inquiry'}`,
      `Inquiry: ${data.inquiry || '-'}`,
      `Context: ${data.extraContext || '-'}`,
      '',
      `Sheet: https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`,
    ].join('\n');

    MailApp.sendEmail(ALERT_EMAIL, subject, body);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
```

4. Click **Save** (`Ctrl+S`).

---

## Step 2: Deploy as Web App

1. Click **Deploy → New deployment**.
2. Click the gear icon next to **Select type** → choose **Web app**.
3. Set:
   - **Description**: `AI Chatbot Lead Webhook`
   - **Execute as**: `Me (lokeshbhardwajlj@gmail.com)`
   - **Who has access**: `Anyone`
4. Click **Deploy**, authorize permissions when prompted, and copy the **Web app URL** (starts with `https://script.google.com/macros/s/.../exec`).

---

## Step 3: Add `LEAD_WEBHOOK_URL` to Vercel (Recommended — Server-Side Secret)

1. Open Vercel Dashboard → **`bhardwaj-lokesh`** → **Settings → Environment Variables**.
2. Click **Add Environment Variable**:
   - **Key**: `LEAD_WEBHOOK_URL`
   - **Value**: Paste your `https://script.google.com/macros/s/.../exec` URL
   - **Environments**: Production, Preview, Development → **Save**
3. Redeploy the latest deployment in **Deployments**.

> **Optional Secondary Fallback (GitHub Pages)**:
> If you also want GitHub Pages (`lokeshbhardwaj7.github.io`) to forward leads directly from the browser without `/api/chat`, you can set `VITE_LEAD_WEBHOOK_URL` in your Vite build environment (note: `VITE_*` variables are public in client JS, whereas `LEAD_WEBHOOK_URL` on Vercel stays 100% hidden server-side).
