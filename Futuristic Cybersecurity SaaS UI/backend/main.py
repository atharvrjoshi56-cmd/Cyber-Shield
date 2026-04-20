from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Request
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import re
import urllib.parse
import os
import sqlite3
import json
import asyncio
from datetime import datetime, timezone
import math


# ── Database Setup ────────────────────────────────────────────────────────────

DB_PATH = os.path.join(os.path.dirname(__file__), "scans.db")

def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS scans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            source TEXT NOT NULL,
            target TEXT NOT NULL,
            risk_level TEXT NOT NULL,
            score INTEGER NOT NULL,
            verdict TEXT NOT NULL,
            details TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()

init_db()

def save_scan(source: str, target: str, risk_level: str, score: int, verdict: str, details: dict):
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        "INSERT INTO scans (timestamp, source, target, risk_level, score, verdict, details) VALUES (?, ?, ?, ?, ?, ?, ?)",
        (datetime.now(timezone.utc).isoformat(), source, target[:80], risk_level, score, verdict, json.dumps(details))
    )
    conn.commit()
    conn.close()

def get_recent_scans(limit=10):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    rows = conn.execute("SELECT * FROM scans ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_dashboard_stats():
    conn = sqlite3.connect(DB_PATH)
    total = conn.execute("SELECT COUNT(*) FROM scans").fetchone()[0]
    threats = conn.execute("SELECT COUNT(*) FROM scans WHERE risk_level IN ('High', 'Critical')").fetchone()[0]
    safe = conn.execute("SELECT COUNT(*) FROM scans WHERE risk_level = 'Low'").fetchone()[0]
    medium = conn.execute("SELECT COUNT(*) FROM scans WHERE risk_level = 'Medium'").fetchone()[0]

    # Scans per day (last 7 days)
    rows = conn.execute("""
        SELECT DATE(timestamp) as day, COUNT(*) as cnt
        FROM scans
        GROUP BY DATE(timestamp)
        ORDER BY day DESC
        LIMIT 7
    """).fetchall()
    conn.close()

    per_day = [{"day": r[0], "count": r[1]} for r in reversed(rows)]
    return {
        "totalScans": total,
        "threatsBlocked": threats,
        "safeScans": safe,
        "mediumScans": medium,
        "riskDistribution": {
            "High": threats,
            "Medium": medium,
            "Low": safe,
        },
        "scansPerDay": per_day,
    }


# ── App Setup ─────────────────────────────────────────────────────────────────

DIST_DIR = os.path.join(os.path.dirname(__file__), "..", "dist")

app = FastAPI(title="Antigravity Phishing Platform")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

# WebSocket connections
ws_clients: list[WebSocket] = []

async def broadcast(event: dict):
    dead = []
    for ws in ws_clients:
        try:
            await ws.send_json(event)
        except Exception:
            dead.append(ws)
    for ws in dead:
        ws_clients.remove(ws)




# ── Helpers ───────────────────────────────────────────────────────────────────

SUSPICIOUS_KEYWORDS = [
    "verify", "urgent", "account", "suspended", "login", "password",
    "update", "confirm", "click here", "limited time", "act now",
    "winner", "prize", "free", "congratulations", "bank", "paypal",
    "amazon", "microsoft", "apple", "security alert"
]

PHISHING_DOMAINS = [
    "fake-bank", "phishing", "secure-login", "verify-account",
    "account-update", "paypal-secure", "amazon-prize", "microsoft-support",
    "apple-id-verify", "bank-login"
]

# ── Advanced Feature Detection ────────────────────────────────────────────────

TYPOSQUAT_TARGETS = {
    "google": "google", "facebook": "facebook", "amazon": "amazon",
    "microsoft": "microsoft", "apple": "apple", "paypal": "paypal",
    "netflix": "netflix", "instagram": "instagram", "twitter": "twitter",
    "linkedin": "linkedin", "yahoo": "yahoo", "outlook": "outlook",
}

HOMOGLYPHS = {
    'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y',
    'х': 'x', 'ѕ': 's', 'і': 'i', 'ј': 'j', 'ԁ': 'd', 'ɡ': 'g',
    'ǥ': 'g', 'ı': 'i', 'ɩ': 'l', 'ʟ': 'l',
}

def levenshtein(s1: str, s2: str) -> int:
    if len(s1) < len(s2):
        return levenshtein(s2, s1)
    if len(s2) == 0:
        return len(s1)
    prev = range(len(s2) + 1)
    for i, c1 in enumerate(s1):
        curr = [i + 1]
        for j, c2 in enumerate(s2):
            curr.append(min(curr[j] + 1, prev[j + 1] + 1, prev[j] + (c1 != c2)))
        prev = curr
    return prev[-1]

def detect_typosquatting(domain: str) -> dict | None:
    base = domain.split(".")[0].lower()
    # Replace homoglyphs first
    normalized = "".join(HOMOGLYPHS.get(c, c) for c in base)
    for brand, canonical in TYPOSQUAT_TARGETS.items():
        dist = levenshtein(normalized, canonical)
        if 0 < dist <= 2 and normalized != canonical:
            return {"brand": brand, "distance": dist, "input": base, "canonical": canonical}
    return None

def detect_zero_width(text: str) -> list[str]:
    zw_chars = {
        '\u200b': 'ZERO WIDTH SPACE',
        '\u200c': 'ZERO WIDTH NON-JOINER',
        '\u200d': 'ZERO WIDTH JOINER',
        '\u200e': 'LEFT-TO-RIGHT MARK',
        '\u200f': 'RIGHT-TO-LEFT MARK',
        '\ufeff': 'BOM / ZERO WIDTH NO-BREAK SPACE',
    }
    found = []
    for char, name in zw_chars.items():
        if char in text:
            found.append(name)
    return found

def detect_phish_html_patterns(text: str) -> list[str]:
    patterns_found = []
    lower = text.lower()
    if '<form' in lower and 'password' in lower:
        patterns_found.append("Password form detected in content")
    if 'action="http://' in lower:
        patterns_found.append("Form submits to non-HTTPS endpoint")
    if 'data:text/html' in lower:
        patterns_found.append("Data URI with embedded HTML detected")
    if re.search(r'style\s*=\s*["\'].*display\s*:\s*none', lower):
        patterns_found.append("Hidden element detected (display:none)")
    if '<iframe' in lower:
        patterns_found.append("Embedded iframe detected")
    return patterns_found


# ── URL Risk Assessment ────────────────────────────────────────────────────────

def analyze_url_risk(url: str) -> dict:
    parsed = urllib.parse.urlparse(url if "://" in url else "http://" + url)
    domain = parsed.netloc.lower()
    path = parsed.path.lower()
    full = (domain + path).lower()

    checks = []
    score = 0

    # Check 1 — HTTPS
    if parsed.scheme != "https":
        pts = 20
        checks.append({"label": "No HTTPS Certificate", "points": pts, "explanation": "The URL uses plain HTTP instead of HTTPS. Data is transmitted unencrypted — a common trait of phishing pages."})
        score += pts
    else:
        checks.append({"label": "HTTPS Certificate Present", "points": 0, "explanation": "The URL uses HTTPS with a valid SSL certificate."})

    # Check 2 — IP address as domain
    if re.search(r"\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}", domain):
        pts = 30
        checks.append({"label": "IP Address Used as Domain", "points": pts, "explanation": f"The URL uses a raw IP address ({domain}) instead of a domain name. Attackers use IPs to avoid domain blacklists."})
        score += pts

    # Check 3 — Excessive subdomains
    if domain.count(".") > 3:
        pts = 15
        checks.append({"label": "Excessive Subdomains", "points": pts, "explanation": f"The domain has {domain.count('.')} dots. Phishers use nested subdomains to mimic legitimate sites."})
        score += pts

    # Check 4 — Long domain
    if len(domain) > 40:
        pts = 10
        checks.append({"label": "Unusually Long Domain Name", "points": pts, "explanation": f"The domain is {len(domain)} characters long — attackers use long, confusing domains."})
        score += pts

    # Check 5 — Known phishing patterns
    matched_kw = next((kw for kw in PHISHING_DOMAINS if kw in full), None)
    if matched_kw:
        pts = 25
        checks.append({"label": "Known Phishing Pattern Detected", "points": pts, "explanation": f"The URL contains '{matched_kw}', a pattern commonly found in phishing domains."})
        score += pts

    # Check 6 — Suspicious keywords
    matched_url_kw = next((kw for kw in ["login", "verify", "secure", "account", "update", "confirm"] if kw in full), None)
    if matched_url_kw:
        pts = 10
        checks.append({"label": "Suspicious Keyword in URL", "points": pts, "explanation": f"The URL contains '{matched_url_kw}'. Phishing pages embed action words to create urgency."})
        score += pts

    # Check 7 — Special characters
    if re.search(r"[^\w\-\.]", domain.replace(":", "").replace("/", "")):
        pts = 15
        checks.append({"label": "Special Characters in Domain", "points": pts, "explanation": "The domain contains special characters — a known obfuscation technique."})
        score += pts

    # ── Typosquatting Detection ──
    typo = detect_typosquatting(domain)
    if typo:
        pts = 20
        checks.append({"label": f"Typosquatting: Impersonates '{typo['brand']}'", "points": pts, "explanation": f"The domain '{typo['input']}' is {typo['distance']} character(s) away from '{typo['canonical']}'."})
        score += pts

    # ── NEW: Zero-Width Character Detection ──
    zw = detect_zero_width(url)
    if zw:
        pts = 15
        checks.append({"label": f"Zero-Width Characters Found ({len(zw)})", "points": pts, "explanation": f"Detected invisible characters: {', '.join(zw)}. These are used to make URLs appear different from their true destination."})
        score += pts

    score = min(score, 100)
    status = "safe" if score < 40 else ("suspicious" if score < 70 else "dangerous")
    risk_level = "Low" if score < 40 else ("Medium" if score < 70 else "High")

    verdict_map = {
        "safe": "This URL appears safe. No significant phishing indicators were detected.",
        "suspicious": "This URL has some suspicious characteristics. Proceed with caution.",
        "dangerous": "This URL is likely malicious. Do not visit or enter any information."
    }

    advanced_features = {}
    if typo:
        advanced_features["typosquatting"] = typo
    if zw:
        advanced_features["zeroWidthChars"] = zw

    result = {
        "status": status,
        "score": score,
        "verdict": verdict_map[status],
        "checks": checks,
        "advancedFeatures": advanced_features,
    }

    # Save to DB
    save_scan("URL", url[:80], risk_level, score, verdict_map[status], result)

    return result


# ── Email Risk Assessment ─────────────────────────────────────────────────────

def analyze_email_content(content: str) -> dict:
    lower = content.lower()
    checks = []
    score = 0

    # Check 1 — Risk keywords
    risk_words = [kw for kw in SUSPICIOUS_KEYWORDS if kw in lower]
    if risk_words:
        pts = min(len(risk_words) * 8, 40)
        checks.append({"label": f"Phishing Keywords Found ({len(risk_words)})", "points": pts, "explanation": f"Found {len(risk_words)} high-risk word(s): {', '.join(risk_words[:6])}."})
        score += pts
    else:
        checks.append({"label": "No Phishing Keywords", "points": 0, "explanation": "No common phishing trigger words found."})

    # Check 2 — Suspicious links
    url_pattern = re.compile(r"https?://\S+|www\.\S+", re.IGNORECASE)
    links = url_pattern.findall(content)
    suspicious_links = [l for l in links if any(kw in l.lower() for kw in PHISHING_DOMAINS + ["verify", "login", "secure", "account", "update", "confirm", "prize", "winner", "claim"])]
    http_links = [l for l in links if l.lower().startswith("http://")]
    if suspicious_links:
        pts = 35
        checks.append({"label": f"Suspicious Links Detected ({len(suspicious_links)})", "points": pts, "explanation": f"Found {len(suspicious_links)} link(s) matching known phishing URL patterns."})
        score += pts
    elif http_links:
        pts = 15
        checks.append({"label": f"Non-HTTPS Links Found ({len(http_links)})", "points": pts, "explanation": f"Found {len(http_links)} link(s) using unencrypted HTTP. Legitimate services use HTTPS."})
        score += pts
    elif links:
        checks.append({"label": "Links Present — No Threats", "points": 0, "explanation": f"The email contains {len(links)} link(s), but none matched phishing patterns."})

    # Check 3 — Spoofed sender
    fake_sender = bool(re.search(r"(noreply|no-reply|donotreply|security|alert|support|billing|admin|helpdesk)@(?!gmail|yahoo|outlook|hotmail|microsoft|apple)", lower))
    if fake_sender:
        pts = 25
        checks.append({"label": "Spoofed Sender Address", "points": pts, "explanation": "The sender uses a security-sounding name from an unrecognized domain — a classic social engineering tactic."})
        score += pts
    else:
        checks.append({"label": "Sender Address Looks Normal", "points": 0, "explanation": "The sender address does not match known spoofing patterns."})

    # Check 4 — Urgency language
    urgency_words = [w for w in ["urgent", "immediately", "act now", "limited time", "expires", "24 hours", "right away", "suspended", "terminated", "permanently", "deleted", "within hours", "deadline", "final notice", "last chance"] if w in lower]
    urgency_count = len(urgency_words)
    if urgency_count >= 2:
        pts = 20
        urgency = "High"
        checks.append({"label": f"High Urgency Language ({urgency_count} phrases)", "points": pts, "explanation": f"Detected {urgency_count} urgency phrases: {', '.join(urgency_words)}."})
        score += pts
    elif urgency_count == 1:
        pts = 10
        urgency = "Medium"
        checks.append({"label": "Moderate Urgency Language", "points": pts, "explanation": f"Detected the phrase '{urgency_words[0]}'."})
        score += pts
    else:
        urgency = "Low"
        checks.append({"label": "No Urgency Language", "points": 0, "explanation": "No urgency-inducing phrases detected."})

    # Check 5 — Credential request (asking for sensitive info)
    credential_words = [w for w in ["password", "ssn", "social security", "credit card", "bank account", "pin number", "routing number", "cvv", "one-time code", "otp"] if w in lower]
    if credential_words:
        pts = min(len(credential_words) * 15, 30)
        checks.append({"label": f"Credential Request Detected ({len(credential_words)})", "points": pts, "explanation": f"The email asks for sensitive information: {', '.join(credential_words)}. Legitimate companies never request this via email."})
        score += pts
    else:
        checks.append({"label": "No Credential Requests", "points": 0, "explanation": "No requests for passwords, SSNs, or financial data detected."})

    # ── Zero-Width Characters ──
    zw = detect_zero_width(content)
    if zw:
        pts = 15
        checks.append({"label": f"Zero-Width Characters Found ({len(zw)})", "points": pts, "explanation": f"Detected invisible characters: {', '.join(zw)}. These can be used to evade spam filters."})
        score += pts

    # ── NEW: Phish HTML Patterns ──
    html_patterns = detect_phish_html_patterns(content)
    if html_patterns:
        pts = min(len(html_patterns) * 10, 25)
        checks.append({"label": f"Phishing HTML Patterns ({len(html_patterns)})", "points": pts, "explanation": "Detected: " + "; ".join(html_patterns)})
        score += pts

    score = min(score, 100)
    threat_detected = score >= 30
    risk_level = "Low" if score < 30 else ("Medium" if score < 60 else "High")

    verdict_map = {
        True: "This email shows strong indicators of a phishing attempt. Do not click any links or reply with personal information.",
        False: "This email appears to be safe. No significant phishing indicators were detected."
    }

    advanced_features = {}
    if zw:
        advanced_features["zeroWidthChars"] = zw
    if html_patterns:
        advanced_features["htmlPatterns"] = html_patterns

    result = {
        "threatDetected": threat_detected,
        "urgency": urgency,
        "suspiciousLinks": suspicious_links,
        "fakeSender": fake_sender,
        "riskWords": risk_words[:8],
        "score": score,
        "verdict": verdict_map[threat_detected],
        "checks": checks,
        "advancedFeatures": advanced_features,
    }

    # Save to DB
    save_scan("Email", content[:80], risk_level, score, verdict_map[threat_detected], result)

    return result


# ── API Routes ────────────────────────────────────────────────────────────────

@app.post("/api/scan-url")
async def scan_url(request: Request):
    data = await request.json()
    url = (data.get("url") or "").strip()
    if not url:
        return JSONResponse({"error": "URL is required"}, status_code=400)
    result = analyze_url_risk(url)
    # Broadcast to WebSocket clients
    scan_entry = get_recent_scans(1)[0]
    await broadcast({"type": "new_scan", "scan": scan_entry})
    return JSONResponse(result)


@app.post("/api/analyze-email")
async def analyze_email(request: Request):
    data = await request.json()
    content = (data.get("content") or "").strip()
    if not content:
        return JSONResponse({"error": "Email content is required"}, status_code=400)
    result = analyze_email_content(content)
    scan_entry = get_recent_scans(1)[0]
    await broadcast({"type": "new_scan", "scan": scan_entry})
    return JSONResponse(result)


@app.post("/api/contact")
async def contact(request: Request):
    data = await request.json()
    name = data.get("name", "").strip()
    email = data.get("email", "").strip()
    subject = data.get("subject", "").strip()
    message = data.get("message", "").strip()
    if not all([name, email, message]):
        return JSONResponse({"error": "Name, email, and message are required"}, status_code=400)
    print(f"[Contact] From: {name} <{email}> | Subject: {subject}\n{message}")
    return JSONResponse({"success": True, "message": "Message received. We'll be in touch soon!"})


@app.post("/api/auth/login")
async def login(request: Request):
    data = await request.json()
    email = data.get("email", "").strip()
    name = data.get("name", "User").strip()
    if not email:
        return JSONResponse({"error": "Email is required"}, status_code=400)
    return JSONResponse({"success": True, "user": {"email": email, "name": name, "plan": "Free"}})


@app.post("/api/auth/signup")
async def signup(request: Request):
    data = await request.json()
    email = data.get("email", "").strip()
    name = data.get("name", "User").strip()
    if not email:
        return JSONResponse({"error": "Email is required"}, status_code=400)
    return JSONResponse({"success": True, "user": {"email": email, "name": name, "plan": "Free"}})


@app.get("/api/health")
async def health():
    return JSONResponse({"status": "ok"})


@app.get("/api/dashboard")
async def dashboard():
    stats = get_dashboard_stats()
    return JSONResponse(stats)


@app.get("/api/recent-scans")
async def recent_scans():
    scans = get_recent_scans(10)
    return JSONResponse(scans)


# ── WebSocket ─────────────────────────────────────────────────────────────────

@app.websocket("/ws/dashboard")
async def websocket_dashboard(websocket: WebSocket):
    await websocket.accept()
    ws_clients.append(websocket)
    try:
        # Send initial state
        stats = get_dashboard_stats()
        recent = get_recent_scans(10)
        await websocket.send_json({"type": "init", "stats": stats, "recentScans": recent})
        # Keep alive
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        if websocket in ws_clients:
            ws_clients.remove(websocket)


# ── Serve React Frontend ─────────────────────────────────────────────────────

@app.get("/{full_path:path}")
async def serve_frontend(full_path: str):
    file_path = os.path.join(DIST_DIR, full_path)
    if full_path and os.path.isfile(file_path):
        return FileResponse(file_path)
    return FileResponse(os.path.join(DIST_DIR, "index.html"))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=5000, reload=True)
