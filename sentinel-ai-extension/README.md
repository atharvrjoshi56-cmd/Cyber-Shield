# 🛡️ Sentinel AI — Chrome Extension

**Manifest V3** phishing detection extension that bridges your live browsing with the Sentinel AI dashboard.

---

## 📁 File Structure

```
sentinel-ai-extension/
├── manifest.json          ← MV3 configuration
├── background.js          ← Service worker (auto-scan + context menu + notifications)
├── content.js             ← Gmail/Outlook email injector
├── content.css            ← Content script style isolation
├── popup/
│   ├── popup.html         ← Extension popup UI
│   ├── popup.js           ← Popup logic (gauge, threats feed, toggle)
│   └── popup.css          ← Cyber-dark theme
└── icons/
    ├── icon.svg           ← Source icon (SVG)
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## 🚀 How to Load in Chrome

1. Open Chrome → navigate to `chrome://extensions`
2. Enable **Developer Mode** (top-right toggle)
3. Click **"Load unpacked"**
4. Select the `sentinel-ai-extension/` folder
5. The 🛡️ Sentinel AI icon appears in your toolbar

> ⚠️ **Backend must be running** at `http://localhost:5000`  
> Start it: `cd "Futuristic Cybersecurity SaaS UI/backend" && python main.py`

---

## ✨ Features

### 🔄 Auto-Protect Mode
Every page you visit is automatically scanned. Toggle in the popup.

### 🌡️ Live Risk Gauge
The popup shows a real-time threat score gauge (0–100) for the active tab.

### 📋 Recent Threats Feed  
Pulls the last 5 scans from `/api/recent-scans` — shows all scans including from the web dashboard.

### 📧 CyberShield MailGuard (Gmail & Outlook)
A **"🛡️ Scan Email"** button is injected next to the email subject. Clicking it:
- Extracts sender, subject, and all links
- Sends to `/api/analyze-email`
- Shows a floating risk panel with threat details

### 🖱️ Right-Click Context Menu
Right-click any **link** → "🛡️ Scan Link with Sentinel AI"  
Right-click a **page** → "🛡️ Scan This Page with Sentinel AI"

### 🚨 Danger Overlay
If a page scores ≥ 70/100, a full-screen warning overlay blocks the page with:
- Threat score gauge
- Verdict description
- "Go Back to Safety" and "Proceed Anyway" buttons

### 🔔 Browser Notifications
- 🟡 Score 40–69: "SUSPICIOUS — Proceed with Caution"  
- 🔴 Score 70+: "HIGH RISK — Phishing Detected!" (requires interaction)

### 📊 Dashboard Sync
Every scan result (auto or manual) is POSTed to the backend and immediately visible in the **Analytics Dashboard** at `localhost:5000`. The WebSocket broadcast ensures the dashboard updates in real time.

---

## 🔧 API Endpoints Used

| Method | Endpoint | Used by |
|--------|----------|---------|
| `POST` | `/api/scan-url` | Background worker, popup manual scan |
| `POST` | `/api/analyze-email` | Content script email scanner |
| `GET`  | `/api/recent-scans` | Popup threats feed |
| `GET`  | `/api/health` | Popup connection indicator |

---

## 🔐 CORS / Auth

The backend already has `allow_origins=["*"]` so `chrome-extension://` requests work out of the box.

Every request includes:
```
X-Extension-Token: sentinel-ai-ext-v1
X-Extension-Version: 1.0.0
```

---

## 🎨 Theme Colors

| Token | Value | Usage |
|-------|-------|-------|
| `--bg-deep` | `#0a0b1e` | Page background |
| `--bg-card` | `#111827` | Cards |
| `--bg-card2`| `#161b33` | Secondary cards |
| `--accent-blue` | `#3b82f6` | Primary accent |
| `--accent-red` | `#ef4444` | Danger / High risk |
| `--accent-yellow`| `#f59e0b` | Suspicious |
| `--accent-green` | `#22c55e` | Safe |
