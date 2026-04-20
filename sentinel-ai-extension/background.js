// ═══════════════════════════════════════════════════════════════════
//  Sentinel AI — Background Service Worker (MV3)
//  Handles: Auto-scan on navigation, Context menu, Notifications,
//           High-risk overlay injection, Dashboard sync
// ═══════════════════════════════════════════════════════════════════

const API_BASE = "http://localhost:5000/api";

// ── Skipped origins (never scan these) ──────────────────────────────
const SKIP_ORIGINS = [
  "chrome://", "chrome-extension://", "edge://", "about:",
  "devtools://", "localhost", "127.0.0.1", "file://"
];

// ── Install: set defaults + build context menu ───────────────────────
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    autoProtect: true,
    lastScan: null,
    apiBase: API_BASE
  });

  chrome.contextMenus.create({
    id: "sentinel-scan-link",
    title: "🛡️ Scan Link with Sentinel AI",
    contexts: ["link"]
  });

  chrome.contextMenus.create({
    id: "sentinel-scan-page",
    title: "🛡️ Scan This Page with Sentinel AI",
    contexts: ["page"]
  });

  console.log("[Sentinel AI] Extension installed & context menus registered.");
});

// ── Utility: should we scan this URL? ────────────────────────────────
function shouldScan(url) {
  if (!url) return false;
  return !SKIP_ORIGINS.some(o => url.startsWith(o));
}

// ── Core: POST URL to backend ─────────────────────────────────────────
async function scanURL(url) {
  try {
    const { apiBase } = await chrome.storage.local.get("apiBase");
    const base = apiBase || API_BASE;

    const res = await fetch(`${base}/scan-url`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Extension-Token": "sentinel-ai-ext-v1",
        "X-Extension-Version": "1.0.0"
      },
      body: JSON.stringify({ url })
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { url, ...data };
  } catch (err) {
    console.warn("[Sentinel AI] Scan failed:", err.message);
    return null;
  }
}

// ── Auto-scan on navigation ───────────────────────────────────────────
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete") return;
  if (!shouldScan(tab.url)) return;

  // Check auto-protect setting
  const { autoProtect } = await chrome.storage.local.get("autoProtect");
  if (!autoProtect) return;

  const result = await scanURL(tab.url);
  if (!result) return;

  // Store last scan result (popup reads this)
  await chrome.storage.local.set({ lastScan: result });

  // Broadcast to popup if open
  try {
    await chrome.runtime.sendMessage({ type: "SCAN_COMPLETE", result });
  } catch (_) { /* popup may not be open */ }

  // High-risk actions
  if (result.score >= 70) {
    showDangerNotification(result);
    injectOverlay(tabId, result);
  } else if (result.score >= 40) {
    showWarningNotification(result);
  }
});

// ── Context menu: Scan a right-clicked link ───────────────────────────
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const url = info.menuItemId === "sentinel-scan-link"
    ? info.linkUrl
    : tab.url;

  if (!url) return;

  // Show scanning notification
  chrome.notifications.create("sentinel-scanning", {
    type: "basic",
    iconUrl: "icons/icon48.png",
    title: "🛡️ Sentinel AI — Scanning...",
    message: `Analyzing: ${url.substring(0, 60)}...`,
    priority: 1
  });

  const result = await scanURL(url);
  if (!result) {
    chrome.notifications.clear("sentinel-scanning");
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon48.png",
      title: "⚠️ Scan Failed",
      message: "Could not reach Sentinel AI backend. Is it running?",
      priority: 2
    });
    return;
  }

  chrome.notifications.clear("sentinel-scanning");
  await chrome.storage.local.set({ lastScan: result });

  // Show result notification
  const emoji = result.score >= 70 ? "🔴" : result.score >= 40 ? "🟡" : "🟢";
  const label = result.score >= 70 ? "DANGEROUS" : result.score >= 40 ? "SUSPICIOUS" : "SAFE";

  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon48.png",
    title: `${emoji} Sentinel AI — ${label}`,
    message: `Score: ${result.score}/100\n${result.verdict || ""}`,
    priority: result.score >= 70 ? 2 : 1
  });

  // If context menu was on a page link and it's high risk, inject overlay
  if (result.score >= 70 && info.menuItemId === "sentinel-scan-page") {
    injectOverlay(tab.id, result);
  }

  // Notify popup
  try {
    await chrome.runtime.sendMessage({ type: "SCAN_COMPLETE", result });
  } catch (_) {}
});

// ── Notifications: Danger ────────────────────────────────────────────
function showDangerNotification(result) {
  chrome.notifications.create(`sentinel-danger-${Date.now()}`, {
    type: "basic",
    iconUrl: "icons/icon48.png",
    title: "🔴 HIGH RISK — Phishing Detected!",
    message: `Score: ${result.score}/100 — ${result.verdict || "This page is likely malicious."}`,
    priority: 2,
    requireInteraction: true
  });
}

// ── Notifications: Warning ────────────────────────────────────────────
function showWarningNotification(result) {
  chrome.notifications.create(`sentinel-warn-${Date.now()}`, {
    type: "basic",
    iconUrl: "icons/icon48.png",
    title: "🟡 SUSPICIOUS — Proceed with Caution",
    message: `Score: ${result.score}/100 — ${result.verdict || "This page has suspicious characteristics."}`,
    priority: 1
  });
}

// ── Inject overlay into the tab ───────────────────────────────────────
async function injectOverlay(tabId, result) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: injectOverlayContent,
      args: [result]
    });
  } catch (err) {
    console.warn("[Sentinel AI] Could not inject overlay:", err.message);
  }
}

// ── This function runs IN the page context ─────────────────────────────
function injectOverlayContent(result) {
  if (document.getElementById("sentinel-danger-overlay")) return;

  const score = result.score || 0;
  const url = result.url || location.href;

  const overlay = document.createElement("div");
  overlay.id = "sentinel-danger-overlay";
  overlay.style.cssText = `
    position:fixed;top:0;left:0;width:100%;height:100%;z-index:2147483647;
    background:rgba(10,11,30,0.97);display:flex;align-items:center;
    justify-content:center;font-family:'Segoe UI',system-ui,sans-serif;
  `;

  overlay.innerHTML = `
    <div style="max-width:520px;width:90%;text-align:center;padding:40px 32px;
                background:linear-gradient(135deg,#161b33,#0a0b1e);
                border:2px solid #ef4444;border-radius:20px;
                box-shadow:0 0 60px rgba(239,68,68,0.4),0 0 120px rgba(239,68,68,0.1);">
      <div style="font-size:64px;margin-bottom:16px;animation:pulse 1.5s infinite;">⚠️</div>
      <h1 style="color:#ef4444;font-size:26px;font-weight:700;margin:0 0 8px;">
        HIGH RISK — Phishing Detected
      </h1>
      <p style="color:#9ca3af;font-size:14px;margin:0 0 20px;">
        Sentinel AI has flagged this page as potentially malicious
      </p>
      
      <!-- Score Gauge -->
      <div style="background:#0a0b1e;border-radius:12px;padding:16px;margin-bottom:20px;border:1px solid rgba(239,68,68,0.3);">
        <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
          <span style="color:#9ca3af;font-size:12px;">THREAT SCORE</span>
          <span style="color:#ef4444;font-weight:700;font-size:18px;">${score}/100</span>
        </div>
        <div style="background:#1f2937;height:10px;border-radius:99px;overflow:hidden;">
          <div style="width:${score}%;height:100%;background:linear-gradient(90deg,#f59e0b,#ef4444);
                      border-radius:99px;box-shadow:0 0 10px rgba(239,68,68,0.5);"></div>
        </div>
      </div>

      <p style="color:#d1d5db;font-size:13px;margin-bottom:8px;word-break:break-all;
                background:#0a0b1e;padding:8px 12px;border-radius:8px;font-family:monospace;">
        ${url.substring(0, 60)}${url.length > 60 ? "..." : ""}
      </p>
      <p style="color:#9ca3af;font-size:13px;margin-bottom:28px;">
        ${result.verdict || "This URL is likely malicious. Do not enter any personal information."}
      </p>

      <div style="display:flex;gap:12px;justify-content:center;">
        <button id="sentinel-go-back" style="
          flex:1;padding:12px 20px;background:linear-gradient(135deg,#3b82f6,#6366f1);
          color:#fff;border:none;border-radius:10px;font-size:14px;font-weight:600;
          cursor:pointer;transition:all 0.2s;">
          ← Go Back to Safety
        </button>
        <button id="sentinel-proceed" style="
          flex:1;padding:12px 20px;background:transparent;
          color:#6b7280;border:1px solid #374151;border-radius:10px;font-size:14px;
          cursor:pointer;transition:all 0.2s;">
          Proceed Anyway
        </button>
      </div>
      
      <p style="color:#4b5563;font-size:11px;margin-top:16px;">
        🛡️ Sentinel AI Phishing Shield — Real-time protection
      </p>
    </div>

    <style>
      @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.1)} }
      #sentinel-go-back:hover { transform:translateY(-2px);box-shadow:0 0 20px rgba(59,130,246,0.4); }
      #sentinel-proceed:hover { border-color:#6b7280;color:#9ca3af; }
    </style>
  `;

  document.body.appendChild(overlay);

  document.getElementById("sentinel-go-back").onclick = () => history.back();
  document.getElementById("sentinel-proceed").onclick = () => overlay.remove();
}

// ── Handle messages from content script & popup ──────────────────────
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "SCAN_EMAIL") {
    (async () => {
      try {
        const { apiBase } = await chrome.storage.local.get("apiBase");
        const base = apiBase || API_BASE;
        const res = await fetch(`${base}/analyze-email`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Extension-Token": "sentinel-ai-ext-v1"
          },
          body: JSON.stringify({ content: msg.content })
        });
        const data = await res.json();
        sendResponse({ success: true, data });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    })();
    return true; // keep channel open for async response
  }

  if (msg.type === "SCAN_URL_MANUAL") {
    (async () => {
      const result = await scanURL(msg.url);
      if (result) await chrome.storage.local.set({ lastScan: result });
      sendResponse({ success: !!result, result });
    })();
    return true;
  }

  if (msg.type === "GET_LAST_SCAN") {
    chrome.storage.local.get("lastScan", ({ lastScan }) => {
      sendResponse({ lastScan });
    });
    return true;
  }
});
