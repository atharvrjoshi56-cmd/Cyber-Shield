// ═══════════════════════════════════════════════════════════════════
//  Sentinel AI — Content Script
//  Injected into: Gmail, Outlook Live, Outlook Office
//  Purpose: Detect open emails, extract sender + links, inject scan button
// ═══════════════════════════════════════════════════════════════════

let lastProcessedSubject = "";

// ── Detect which email client we're on ──────────────────────────────
const isGmail   = location.hostname === "mail.google.com";
const isOutlook = location.hostname.includes("outlook");

console.log(`[Sentinel AI] Content script loaded on ${location.hostname}`);

// ── Main Observer: watch for email thread open ───────────────────────
const observer = new MutationObserver(() => {
  if (isGmail)   tryInjectGmail();
  if (isOutlook) tryInjectOutlook();
});

observer.observe(document.body, { childList: true, subtree: true });

// ── Initial trigger ──────────────────────────────────────────────────
setTimeout(() => {
  if (isGmail)   tryInjectGmail();
  if (isOutlook) tryInjectOutlook();
}, 2000);

// ═══════════════════════════════════════════════════════════════════
//  GMAIL INJECTION
// ═══════════════════════════════════════════════════════════════════

function tryInjectGmail() {
  // Gmail subject line selector
  const subjectEl = document.querySelector("h2[data-legacy-thread-id], h2.hP, .ha h2");
  if (!subjectEl) return;

  const subject = subjectEl.textContent?.trim() || "";
  if (!subject || subject === lastProcessedSubject) return;

  // Avoid double-injecting
  if (document.getElementById("sentinel-scan-btn-gmail")) return;

  lastProcessedSubject = subject;

  // Extract sender
  const senderEl = document.querySelector(".gD, .go span[email], [email]");
  const sender = senderEl?.getAttribute("email") || senderEl?.textContent || "Unknown";

  // Extract all links in the email body
  const bodyEl = document.querySelector(".a3s, .ii.gt");
  const links = bodyEl
    ? [...bodyEl.querySelectorAll("a[href]")].map(a => a.href).filter(h => h.startsWith("http"))
    : [];

  // Build email content string for analysis
  const emailContent = buildEmailContent(subject, sender, links, bodyEl?.innerText || "");

  // Inject the button next to the subject
  injectGmailButton(subjectEl, emailContent, subject, sender);
}

function injectGmailButton(subjectEl, emailContent, subject, sender) {
  const container = document.createElement("div");
  container.id = "sentinel-scan-btn-gmail";
  container.style.cssText = `
    display:inline-flex;align-items:center;gap:8px;
    margin-left:12px;vertical-align:middle;
  `;

  const btn = createScanButton();
  container.appendChild(btn);

  const badge = document.createElement("span");
  badge.id = "sentinel-badge-gmail";
  badge.style.cssText = "display:none;";
  container.appendChild(badge);

  // Insert after subject
  subjectEl.parentNode?.insertBefore(container, subjectEl.nextSibling);

  btn.addEventListener("click", () => handleEmailScan(btn, badge, emailContent, subject, sender));
}

// ═══════════════════════════════════════════════════════════════════
//  OUTLOOK INJECTION
// ═══════════════════════════════════════════════════════════════════

function tryInjectOutlook() {
  // Outlook reading pane subject
  const subjectEl = document.querySelector(
    "[data-app-section='ConversationContainer'] [role='heading'], " +
    ".allowTextSelection.customScrollBar h1, " +
    "[class*='subject'], .allowTextSelection h2"
  );
  if (!subjectEl) return;

  const subject = subjectEl.textContent?.trim() || "";
  if (!subject || subject === lastProcessedSubject) return;
  if (document.getElementById("sentinel-scan-btn-outlook")) return;

  lastProcessedSubject = subject;

  const senderEl = document.querySelector("[data-testid='senderDetails'] span, .Ms1I9");
  const sender = senderEl?.textContent || "Unknown";

  const bodyEl = document.querySelector("[class*='ReadingPaneContent'], [role='document']");
  const links = bodyEl
    ? [...bodyEl.querySelectorAll("a[href]")].map(a => a.href).filter(h => h.startsWith("http"))
    : [];

  const emailContent = buildEmailContent(subject, sender, links, bodyEl?.innerText || "");

  const container = document.createElement("div");
  container.id = "sentinel-scan-btn-outlook";
  container.style.cssText = "display:inline-flex;align-items:center;gap:8px;margin-left:12px;";

  const btn = createScanButton();
  const badge = document.createElement("span");
  badge.id = "sentinel-badge-outlook";
  badge.style.display = "none";

  container.appendChild(btn);
  container.appendChild(badge);
  subjectEl.parentNode?.insertBefore(container, subjectEl.nextSibling);

  btn.addEventListener("click", () => handleEmailScan(btn, badge, emailContent, subject, sender));
}

// ═══════════════════════════════════════════════════════════════════
//  SHARED HELPERS
// ═══════════════════════════════════════════════════════════════════

function createScanButton() {
  const btn = document.createElement("button");
  btn.id = "sentinel-email-scan-btn";
  btn.innerHTML = `
    <span style="font-size:14px;">🛡️</span>
    <span>Scan Email</span>
  `;
  btn.style.cssText = `
    display:inline-flex;align-items:center;gap:6px;
    padding:5px 12px;
    background:linear-gradient(135deg,#3b82f6,#6366f1);
    color:#fff;border:none;border-radius:8px;
    font-size:12px;font-weight:600;cursor:pointer;
    font-family:'Segoe UI',system-ui,sans-serif;
    box-shadow:0 2px 8px rgba(59,130,246,0.35);
    transition:all 0.2s;white-space:nowrap;
  `;
  btn.onmouseenter = () => {
    btn.style.transform = "translateY(-1px)";
    btn.style.boxShadow = "0 4px 16px rgba(59,130,246,0.5)";
  };
  btn.onmouseleave = () => {
    btn.style.transform = "";
    btn.style.boxShadow = "0 2px 8px rgba(59,130,246,0.35)";
  };
  return btn;
}

function buildEmailContent(subject, sender, links, bodyText) {
  return [
    `Subject: ${subject}`,
    `From: ${sender}`,
    `Body: ${bodyText.substring(0, 1500)}`,
    links.length ? `Links:\n${links.slice(0, 10).join("\n")}` : ""
  ].join("\n");
}

async function handleEmailScan(btn, badge, emailContent, subject, sender) {
  // Loading state
  btn.innerHTML = `<span style="font-size:14px;">⏳</span><span>Scanning...</span>`;
  btn.style.background = "linear-gradient(135deg,#6366f1,#8b5cf6)";
  btn.disabled = true;

  try {
    const response = await chrome.runtime.sendMessage({
      type: "SCAN_EMAIL",
      content: emailContent
    });

    if (!response?.success) throw new Error(response?.error || "Scan failed");

    const data = response.data;
    const score = data.score || 0;
    const isThreat = data.threatDetected;

    // Reset button
    btn.innerHTML = `<span>🛡️</span><span>Scan Email</span>`;
    btn.style.background = "linear-gradient(135deg,#3b82f6,#6366f1)";
    btn.disabled = false;

    // Show badge with result
    badge.style.display = "inline-flex";
    badge.style.cssText = `
      display:inline-flex;align-items:center;gap:5px;
      padding:4px 10px;border-radius:99px;font-size:11px;font-weight:700;
      font-family:'Segoe UI',system-ui,sans-serif;
      ${isThreat
        ? "background:rgba(239,68,68,0.15);color:#ef4444;border:1px solid rgba(239,68,68,0.4);"
        : score >= 40
          ? "background:rgba(245,158,11,0.15);color:#f59e0b;border:1px solid rgba(245,158,11,0.4);"
          : "background:rgba(34,197,94,0.15);color:#22c55e;border:1px solid rgba(34,197,94,0.4);"
      }
    `;

    const emoji = isThreat ? "🔴" : score >= 40 ? "🟡" : "🟢";
    const label = isThreat ? "THREAT" : score >= 40 ? "SUSPICIOUS" : "SAFE";
    badge.innerHTML = `${emoji} ${label} (${score}/100)`;

    // Show inline panel below the subject area
    showEmailResultPanel(data, subject, sender);

  } catch (err) {
    btn.innerHTML = `<span>🛡️</span><span>Scan Email</span>`;
    btn.style.background = "linear-gradient(135deg,#3b82f6,#6366f1)";
    btn.disabled = false;
    badge.style.display = "inline-flex";
    badge.style.cssText = `
      display:inline-flex;align-items:center;gap:5px;padding:4px 10px;
      border-radius:99px;font-size:11px;font-weight:700;
      background:rgba(107,114,128,0.15);color:#6b7280;border:1px solid rgba(107,114,128,0.3);
      font-family:'Segoe UI',system-ui,sans-serif;
    `;
    badge.innerHTML = `⚠️ Error — Is backend running?`;
  }
}

function showEmailResultPanel(data, subject, sender) {
  // Remove any existing panel
  document.getElementById("sentinel-email-panel")?.remove();

  const score = data.score || 0;
  const isThreat = data.threatDetected;
  const color = isThreat ? "#ef4444" : score >= 40 ? "#f59e0b" : "#22c55e";
  const label = isThreat ? "🔴 THREAT DETECTED" : score >= 40 ? "🟡 SUSPICIOUS" : "🟢 SAFE";

  const panel = document.createElement("div");
  panel.id = "sentinel-email-panel";
  panel.style.cssText = `
    position:fixed;bottom:24px;right:24px;width:340px;
    background:linear-gradient(135deg,#161b33,#0a0b1e);
    border:1px solid ${color}44;border-radius:16px;
    box-shadow:0 0 40px ${color}33,0 8px 32px rgba(0,0,0,0.5);
    font-family:'Segoe UI',system-ui,sans-serif;
    z-index:2147483646;overflow:hidden;
    animation:sentinelSlideIn 0.3s ease-out;
  `;

  const suspLinks = (data.suspiciousLinks || []).slice(0, 3);
  const riskWords = (data.riskWords || []).slice(0, 5);

  panel.innerHTML = `
    <style>
      @keyframes sentinelSlideIn {
        from{transform:translateX(100%);opacity:0}
        to{transform:translateX(0);opacity:1}
      }
    </style>
    
    <!-- Header -->
    <div style="padding:16px 20px 12px;border-bottom:1px solid rgba(255,255,255,0.06);">
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <div>
          <div style="color:${color};font-weight:700;font-size:14px;">${label}</div>
          <div style="color:#6b7280;font-size:11px;margin-top:2px;">
            Sentinel AI CyberShield MailGuard
          </div>
        </div>
        <button id="sentinel-panel-close" style="
          background:rgba(255,255,255,0.05);border:none;color:#6b7280;
          width:28px;height:28px;border-radius:8px;cursor:pointer;font-size:16px;
          display:flex;align-items:center;justify-content:center;
        ">×</button>
      </div>
    </div>

    <!-- Score -->
    <div style="padding:14px 20px;border-bottom:1px solid rgba(255,255,255,0.06);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span style="color:#9ca3af;font-size:11px;font-weight:600;letter-spacing:0.05em;">THREAT SCORE</span>
        <span style="color:${color};font-size:20px;font-weight:800;">${score}/100</span>
      </div>
      <div style="background:#1f2937;height:8px;border-radius:99px;overflow:hidden;">
        <div style="width:${score}%;height:100%;background:linear-gradient(90deg,${score<40?"#22c55e":score<70?"#f59e0b":"#ef4444"},${color});border-radius:99px;"></div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:4px;">
        <span style="color:#4b5563;font-size:10px;">0 — Safe</span>
        <span style="color:#4b5563;font-size:10px;">40 — Suspicious</span>
        <span style="color:#4b5563;font-size:10px;">70+ — Dangerous</span>
      </div>
    </div>

    <!-- Verdict -->
    <div style="padding:12px 20px;border-bottom:1px solid rgba(255,255,255,0.06);">
      <p style="color:#d1d5db;font-size:12px;margin:0;line-height:1.5;">${data.verdict || ""}</p>
      ${data.urgency ? `
        <span style="display:inline-block;margin-top:8px;padding:2px 8px;border-radius:99px;font-size:10px;font-weight:700;
          background:${data.urgency==="High"?"rgba(239,68,68,0.15)":data.urgency==="Medium"?"rgba(245,158,11,0.15)":"rgba(34,197,94,0.15)"};
          color:${data.urgency==="High"?"#ef4444":data.urgency==="Medium"?"#f59e0b":"#22c55e"};">
          ${data.urgency} Urgency
        </span>
      ` : ""}
    </div>

    <!-- Suspicious links -->
    ${suspLinks.length ? `
      <div style="padding:12px 20px;border-bottom:1px solid rgba(255,255,255,0.06);">
        <div style="color:#ef4444;font-size:11px;font-weight:600;margin-bottom:6px;">⚠️ ${suspLinks.length} Suspicious Link(s)</div>
        ${suspLinks.map(l => `<div style="color:#9ca3af;font-size:10px;font-family:monospace;
          background:rgba(239,68,68,0.08);border-radius:4px;padding:3px 6px;margin-bottom:3px;
          overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${l.substring(0,45)}...</div>`).join("")}
      </div>
    ` : ""}

    <!-- Risk words -->
    ${riskWords.length ? `
      <div style="padding:12px 20px;">
        <div style="color:#f59e0b;font-size:11px;font-weight:600;margin-bottom:6px;">🏴 Risk Keywords</div>
        <div style="display:flex;flex-wrap:wrap;gap:4px;">
          ${riskWords.map(w => `<span style="padding:2px 8px;background:rgba(245,158,11,0.1);
            color:#f59e0b;border-radius:99px;font-size:10px;border:1px solid rgba(245,158,11,0.2);">${w}</span>`).join("")}
        </div>
      </div>
    ` : ""}

    <!-- Footer -->
    <div style="padding:10px 20px;background:rgba(255,255,255,0.02);border-top:1px solid rgba(255,255,255,0.05);">
      <div style="color:#4b5563;font-size:10px;text-align:center;">🛡️ Sentinel AI — Protecting your inbox</div>
    </div>
  `;

  document.body.appendChild(panel);
  document.getElementById("sentinel-panel-close").onclick = () => panel.remove();

  // Auto-dismiss after 12s if safe
  if (!isThreat && score < 40) {
    setTimeout(() => panel?.remove(), 12000);
  }
}
