// ═══════════════════════════════════════════════════════════════════
//  Sentinel AI — Popup Script
//  Handles: Current tab scan, Gauge animation, Auto-protect toggle,
//           Recent threats feed, Backend health check,
//           Real-time updates via chrome.runtime messages
// ═══════════════════════════════════════════════════════════════════

const API_BASE = "http://localhost:5000/api";
const DASHBOARD_URL = "http://localhost:5000";

// ── DOM references ───────────────────────────────────────────────────
const el = {
  connDot:       document.getElementById("connection-dot"),
  currentUrl:    document.getElementById("current-url"),
  gaugeFill:     document.getElementById("gauge-fill"),
  gaugeThumb:    document.getElementById("gauge-thumb"),
  gaugeScore:    document.getElementById("gauge-score"),
  statusBadge:   document.getElementById("status-badge"),
  statusIcon:    document.getElementById("status-icon"),
  statusText:    document.getElementById("status-text"),
  verdictText:   document.getElementById("verdict-text"),
  scanBtn:       document.getElementById("scan-btn"),
  scanBtnIcon:   document.getElementById("scan-btn-icon"),
  scanBtnLabel:  document.getElementById("scan-btn-label"),
  autoToggle:    document.getElementById("auto-protect-toggle"),
  threatsList:   document.getElementById("threats-list"),
  refreshBtn:    document.getElementById("refresh-threats-btn"),
  pageCard:      document.getElementById("current-page-card"),
  openDashBtn:   document.getElementById("open-dashboard-btn"),
  openDashFooter:document.getElementById("open-dashboard-footer-btn"),
};

// ── State ─────────────────────────────────────────────────────────────
let currentTabUrl = "";
let isScanning = false;

// ═══════════════════════════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════════════════════════

async function init() {
  // 1. Load current tab URL
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  currentTabUrl = tab?.url || "";
  el.currentUrl.textContent = trimUrl(currentTabUrl);
  el.currentUrl.title = currentTabUrl;

  // 2. Load auto-protect toggle state
  const { autoProtect } = await chrome.storage.local.get("autoProtect");
  el.autoToggle.checked = autoProtect ?? true;

  // 3. Load last scan result if for this tab
  const { lastScan } = await chrome.storage.local.get("lastScan");
  if (lastScan && lastScan.url === currentTabUrl) {
    renderScanResult(lastScan);
  }

  // 4. Health check
  checkBackendHealth();

  // 5. Load threats feed
  loadRecentThreats();

  // 6. Bind events
  bindEvents();
}

// ═══════════════════════════════════════════════════════════════════
//  BACKEND HEALTH CHECK
// ═══════════════════════════════════════════════════════════════════

async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      el.connDot.className = "conn-dot conn-online";
      el.connDot.title = "Backend online";
    } else throw new Error();
  } catch {
    el.connDot.className = "conn-dot conn-offline";
    el.connDot.title = "Backend offline — start the server";
  }
}

// ═══════════════════════════════════════════════════════════════════
//  SCAN CURRENT TAB
// ═══════════════════════════════════════════════════════════════════

async function scanCurrentTab() {
  if (isScanning) return;
  const url = currentTabUrl;

  if (!url || url.startsWith("chrome://") || url.startsWith("about:")) {
    setStatus("idle", "🚫", "Cannot scan this page");
    return;
  }

  isScanning = true;
  setScanningState();

  try {
    const res = await fetch(`${API_BASE}/scan-url`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Extension-Token": "sentinel-ai-ext-v1"
      },
      body: JSON.stringify({ url }),
      signal: AbortSignal.timeout(10000)
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const result = { url, ...data };

    await chrome.storage.local.set({ lastScan: result });
    renderScanResult(result);
    el.connDot.className = "conn-dot conn-online";
    el.connDot.title = "Backend online";

    // Notify background about manual scan
    chrome.runtime.sendMessage({ type: "SCAN_COMPLETE", result }).catch(() => {});

  } catch (err) {
    setStatus("idle", "⚠️", "Scan failed — is backend running?");
    resetGauge();
    el.connDot.className = "conn-dot conn-offline";
    console.error("[Sentinel Popup] Scan error:", err.message);
  }

  isScanning = false;
  resetScanBtn();
}

// ═══════════════════════════════════════════════════════════════════
//  RENDER SCAN RESULT → GAUGE + BADGE + VERDICT
// ═══════════════════════════════════════════════════════════════════

function renderScanResult(result) {
  const score = result.score ?? 0;

  // Gauge
  animateGauge(score);

  // Card glow
  el.pageCard.classList.remove("glow-green", "glow-yellow", "glow-red");
  if (score >= 70)      el.pageCard.classList.add("glow-red");
  else if (score >= 40) el.pageCard.classList.add("glow-yellow");
  else                  el.pageCard.classList.add("glow-green");

  // Status badge
  if (score >= 70) {
    setStatus("danger", "🔴", "HIGH RISK — Phishing Detected!");
  } else if (score >= 40) {
    setStatus("warn", "🟡", "SUSPICIOUS — Proceed with Caution");
  } else {
    setStatus("safe", "🟢", "SAFE — No threats detected");
  }

  // Verdict
  if (result.verdict) {
    el.verdictText.textContent = result.verdict;
    el.verdictText.style.display = "block";
  }
}

function animateGauge(score) {
  const pct = Math.min(score, 100);
  const color = pct >= 70 ? "#ef4444" : pct >= 40 ? "#f59e0b" : "#22c55e";

  // Animate fill
  el.gaugeFill.style.width = `${pct}%`;

  // Gradient
  if (pct >= 70) {
    el.gaugeFill.style.background = "linear-gradient(90deg, #f59e0b, #ef4444)";
  } else if (pct >= 40) {
    el.gaugeFill.style.background = "linear-gradient(90deg, #22c55e, #f59e0b)";
  } else {
    el.gaugeFill.style.background = "linear-gradient(90deg, #22c55e, #16a34a)";
  }

  // Thumb
  el.gaugeThumb.style.left = `${pct}%`;
  el.gaugeThumb.style.borderColor = color;

  // Score text
  el.gaugeScore.textContent = `${score}/100`;
  el.gaugeScore.style.color = color;
}

function resetGauge() {
  el.gaugeFill.style.width = "0%";
  el.gaugeThumb.style.left = "0%";
  el.gaugeScore.textContent = "—";
  el.gaugeScore.style.color = "var(--text-dim)";
  el.verdictText.style.display = "none";
  el.pageCard.classList.remove("glow-green", "glow-yellow", "glow-red");
}

// ═══════════════════════════════════════════════════════════════════
//  RECENT THREATS FEED
// ═══════════════════════════════════════════════════════════════════

async function loadRecentThreats() {
  el.threatsList.innerHTML = `
    <div class="loading-row">
      <div class="spinner"></div>
      <span>Loading recent scans...</span>
    </div>
  `;

  try {
    const res = await fetch(`${API_BASE}/recent-scans`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error();
    const scans = await res.json();

    if (!scans || scans.length === 0) {
      el.threatsList.innerHTML = `<div class="empty-row">🔍 No scans yet — scan a URL or email</div>`;
      return;
    }

    el.threatsList.innerHTML = "";
    // Show last 5
    scans.slice(0, 5).forEach((scan, i) => {
      const row = buildThreatRow(scan, i);
      el.threatsList.appendChild(row);
    });

  } catch {
    el.threatsList.innerHTML = `<div class="empty-row">⚠️ Can't load — backend offline?</div>`;
  }
}

function buildThreatRow(scan, delay) {
  const row = document.createElement("div");
  row.className = "threat-row";
  row.style.animationDelay = `${delay * 0.06}s`;

  const dotClass = scan.risk_level === "High" || scan.risk_level === "Critical"
    ? "dot-red" : scan.risk_level === "Medium" ? "dot-yellow" : "dot-green";

  const srcClass = scan.source === "URL" ? "src-url"
    : scan.source === "Email" ? "src-email" : "src-ext";

  const score = scan.score ?? 0;
  const time = scan.timestamp
    ? new Date(scan.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "—";

  row.innerHTML = `
    <div class="threat-dot ${dotClass}"></div>
    <div class="threat-info">
      <div class="threat-target">${escapeHtml(scan.target || "—")}</div>
      <div class="threat-meta">
        <span class="threat-source ${srcClass}">${scan.source || "—"}</span>
        <span class="threat-time">${time}</span>
      </div>
    </div>
    <div class="threat-score-badge" style="color:${score>=70?"#ef4444":score>=40?"#f59e0b":"#22c55e"}">
      ${score}
    </div>
  `;
  return row;
}

// ═══════════════════════════════════════════════════════════════════
//  UI HELPERS
// ═══════════════════════════════════════════════════════════════════

function setStatus(type, icon, text) {
  el.statusBadge.className = `status-badge status-${type}`;
  el.statusIcon.textContent = icon;
  el.statusText.textContent = text;
}

function setScanningState() {
  setStatus("scanning", "⏳", "Scanning...");
  el.scanBtn.disabled = true;
  el.scanBtnIcon.textContent = "⏳";
  el.scanBtnLabel.textContent = "Scanning...";
  el.verdictText.style.display = "none";
  resetGauge();
}

function resetScanBtn() {
  el.scanBtn.disabled = false;
  el.scanBtnIcon.textContent = "🛡️";
  el.scanBtnLabel.textContent = "Scan Current Tab";
}

function trimUrl(url) {
  if (!url) return "—";
  try {
    const u = new URL(url);
    return u.hostname + (u.pathname.length > 1 ? u.pathname.substring(0, 30) + "..." : "");
  } catch { return url.substring(0, 45) + "..."; }
}

function escapeHtml(str) {
  return str.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

// ═══════════════════════════════════════════════════════════════════
//  EVENT BINDINGS
// ═══════════════════════════════════════════════════════════════════

function bindEvents() {
  // Scan button
  el.scanBtn.addEventListener("click", scanCurrentTab);

  // Auto-protect toggle
  el.autoToggle.addEventListener("change", () => {
    chrome.storage.local.set({ autoProtect: el.autoToggle.checked });
  });

  // Refresh threats
  el.refreshBtn.addEventListener("click", () => {
    el.refreshBtn.classList.add("spinning");
    loadRecentThreats().finally(() => {
      setTimeout(() => el.refreshBtn.classList.remove("spinning"), 500);
    });
  });

  // Open dashboard (header icon)
  el.openDashBtn.addEventListener("click", () => {
    chrome.tabs.create({ url: DASHBOARD_URL });
  });

  // Open dashboard (footer button)
  el.openDashFooter.addEventListener("click", () => {
    chrome.tabs.create({ url: DASHBOARD_URL });
  });

  // Listen for background scan results (auto-protect fired)
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "SCAN_COMPLETE" && msg.result) {
      if (msg.result.url === currentTabUrl) {
        renderScanResult(msg.result);
      }
      // Refresh threats feed so dashboard sync is visible
      loadRecentThreats();
    }
  });
}

// ── Go ───────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", init);
