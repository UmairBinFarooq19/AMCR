# AMCR Lab Portal — IIT Jammu
### Antenna & Microwave Circuit Research Lab | Room 11AC2014

A complete booking + fabrication management portal for the AMCR Lab at IIT Jammu.
Built as a zero-dependency static site — runs entirely on GitHub Pages for free.

---

## 📁 File Structure

```
amcr-portal/
├── index.html    ← All pages and HTML structure
├── style.css     ← IIT Jammu-themed stylesheet
├── data.js       ← Inventory catalogue + AI rules
├── pdf.js        ← Client-side PDF generation (jsPDF)
├── app.js        ← All application logic
├── favicon.svg   ← Browser tab icon
└── README.md     ← This file
```

---

## 🚀 Deploy on GitHub Pages (5 minutes)

1. Create a new GitHub repository (e.g. `amcr-portal`)
2. Upload all 6 files to the **root** of the repo
3. Go to **Settings → Pages → Source: Deploy from branch → Branch: main → / (root)**
4. Click **Save**
5. Your portal is live at: `https://YOUR-USERNAME.github.io/amcr-portal/`

---

## 🔐 Demo Login Credentials

| Role       | ID              | Password      |
|------------|-----------------|---------------|
| Student    | 2021UEE0012     | iitj2024      |
| Student    | 2022UEE0031     | iitj2024      |
| Student    | 2022UEE0045     | iitj2024      |
| Supervisor | FAC001          | supervisor    |
| Supervisor | FAC002          | supervisor    |
| Lab Incharge| LAB001         | labincharge   |

> Any other ID + password is accepted in demo mode.

---

## 📄 PDF Generation

PDFs are generated **entirely in the browser** using jsPDF — no server needed.
The PDFs match the official IIT Jammu permission forms:

- **Chamber PDF**: Official format matching the physical anechoic chamber permission form
- **Fabrication PDF**: Official format matching the consumables/fabrication permission form

Both PDFs include:
- IIT Jammu header with blue banner
- Applicant information table
- Equipment/consumables tables
- Terms of use / declaration
- Supervisor approval section
- Reference number + generation timestamp
- APPROVED stamp when supervisor approves

---

## 🤖 AI Equipment Suggestion Engine

Type a measurement description and the AI instantly suggests:

**Chamber bookings:**
- X-band → VNA, X-band horn pair, 2.92mm connectors, calibration kit
- Ku-band → VNA, Ku-band horn, turntable
- Ka-band → VNA, Ka-band horn, signal generator
- Radiation pattern → Turntable, tripod
- S-parameters → VNA, calibration kit
- MIMO/array → VNA, multiple connectors, turntable
- + 8 more rules

**Fabrication requests:**
- Rogers substrate → FeCl₃, acetone, IPA, photoresist, SMA edge-mount
- Photolithography → UV exposure, spin coater, developer, stripper
- Etching → FeCl₃, etching tank
- X-band design → Rogers 6880, SMA end-launch connectors

**To add new AI rules** — edit `data.js`:
```js
// Chamber equipment:
CHAMBER_AI_RULES.push({
  kw: ['your keyword', 'another term'],
  suggest: ['vna_rs', 'sma_m', 'coax_fl']
});

// Fabrication:
FAB_AI_RULES.push({
  kw: ['alumina', 'ceramic substrate'],
  suggest: ['alumina', 'fecl3', 'ipa']
});
```

---

## 📦 Inventory Management

Edit `data.js` to add/remove items from the inventory:

```js
// Add a chamber item:
CHAMBER_EQUIPMENT.push({
  id:'new_vna', cat:'VNA', name:'Keysight N5227B',
  icon:'📡', desc:'4-Port, 10 MHz–67 GHz', qty:1, status:'Available'
});

// Add a consumable:
CONSUMABLES.push({
  id:'rog4350', cat:'Substrate', name:'Rogers RO4350B',
  icon:'📋', desc:'εr=3.48, 0.762mm', qty:3, status:'Available',
  spec:'εr=3.48, tan δ=0.0037, 0.762mm'
});
```

---

## 📊 Google Sheets Integration (Production)

### Step 1 — Create Google Apps Script

1. Create a new Google Sheet
2. **Extensions → Apps Script → New Script**
3. Paste this code:

```javascript
function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var data = JSON.parse(e.postData.contents);
  var sheetName = data.type === 'chamber' ? 'Chamber Bookings' : 'Fabrication Requests';
  
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) sheet = ss.insertSheet(sheetName);
  
  if (sheet.getLastRow() === 0) {
    if (data.type === 'chamber') {
      sheet.appendRow(['Reference','Timestamp','Name','Email','Dept','Phone','Title',
        'Start','End','Supervisor','Attempt','Equipment','Description','Status']);
    } else {
      sheet.appendRow(['Reference','Timestamp','Name','Email','Dept','Phone',
        'Start','End','Supervisor','Consumables','Equipment','Description','Status']);
    }
  }
  
  if (data.type === 'chamber') {
    sheet.appendRow([data.ref, data.timestamp, data.name, data.email, data.dept,
      data.phone, data.title, data.start, data.end, data.supervisor,
      data.attempt, data.equipment, data.desc, 'Pending']);
  } else {
    sheet.appendRow([data.ref, data.timestamp, data.name, data.email, data.dept,
      data.phone, data.start, data.end, data.supervisor,
      JSON.stringify(data.consumables), JSON.stringify(data.fabEquipment),
      data.desc, 'Pending']);
  }
  
  return ContentService.createTextOutput(JSON.stringify({status:'ok'}))
    .setMimeType(ContentService.MimeType.JSON);
}
```

4. **Deploy → New Deployment → Web App**
5. Execute as: **Me**, Access: **Anyone**
6. Copy the Web App URL

### Step 2 — Connect in app.js

Find `_logToSheet()` and uncomment:
```js
fetch('https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec', {
  method: 'POST',
  mode: 'no-cors',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ type: type, ref: ref, timestamp: new Date().toISOString(), ...data })
});
```

---

## 📧 Email Notifications (Production)

### Option A: EmailJS (free, no backend)

1. Sign up at [emailjs.com](https://www.emailjs.com)
2. Connect your Gmail
3. Create an email template with variables: `{{to_name}}`, `{{to_email}}`, `{{ref}}`, `{{action}}`
4. Add to `index.html` before `</body>`:
```html
<script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"></script>
<script>emailjs.init('YOUR_PUBLIC_KEY');</script>
```
5. Uncomment the `emailjs.send()` block in `app.js → _simulateEmail()`

### Option B: IIT Jammu SMTP

Set up a Node.js + Express + Nodemailer backend and call via fetch() from `_simulateEmail()`.

---

## 🔑 Real Authentication

Replace the `DEMO_USERS` array and `doLogin()` with an API call to IIT Jammu's SSO:

```js
function doLogin() {
  var id   = document.getElementById('login-id').value.trim();
  var pass = document.getElementById('login-pass').value.trim();
  
  fetch('https://your-iitjammu-auth-api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: id, password: pass })
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) {
      // Continue with data.name, data.role, data.email
    } else {
      showToast('Invalid credentials', 'error');
    }
  });
}
```

---

## 👨‍🔬 Supervisors

| Name | Role | Email |
|------|------|-------|
| Dr. Kushmanda Saurav | Asst. Prof., EE — AMCR Lab Head | kushmanda.saurav@iitjammu.ac.in |
| Dr. Archana Rajput | Asst. Prof., EE | archana.rajput@iitjammu.ac.in |
| Mr. Ashutosh Verma | Lab Incharge | ashutosh.verma@iitjammu.ac.in |

Supervisor details are stored in `data.js → SUPERVISORS{}`.
Update emails/designations there and they auto-propagate to PDFs.

---

## 🎨 Branding

Colors are defined in `style.css`:
- `--iit-blue: #1a56a8` — Primary IIT Jammu blue
- `--iit-blue-dark: #0d3d7c` — Dark header blue
- `--iit-orange: #e67e22` — Accent orange

To add the official IIT Jammu logo SVG, place `iitj-logo.svg` in the folder and update the `<header>` logo section in `index.html`.

---

## 📞 Support

Lab email: amcr@iitjammu.ac.in  
Lab location: Room 11AC2014, IIT Jammu, Jagti, NH-44, Nagrota — 181221
