from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import re
import urllib.parse
import os

# dist is one level up from backend/
DIST_DIR = os.path.join(os.path.dirname(__file__), "..", "dist")

app = Flask(__name__, static_folder=DIST_DIR, static_url_path="")
CORS(app)

# ── Helpers ──────────────────────────────────────────────────────────────────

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
        checks.append({
            "label": "No HTTPS Certificate",
            "points": pts,
            "explanation": "The URL uses plain HTTP instead of HTTPS. This means data is transmitted unencrypted and the site has no verified SSL certificate — a common trait of phishing pages."
        })
        score += pts
    else:
        checks.append({
            "label": "HTTPS Certificate Present",
            "points": 0,
            "explanation": "The URL uses HTTPS, meaning the connection is encrypted and the domain has a valid SSL certificate."
        })

    # Check 2 — IP address as domain
    if re.search(r"\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}", domain):
        pts = 30
        checks.append({
            "label": "IP Address Used as Domain",
            "points": pts,
            "explanation": f"The URL uses a raw IP address ({domain}) instead of a domain name. Legitimate websites almost never do this — attackers use IPs to avoid domain blacklists."
        })
        score += pts

    # Check 3 — Excessive subdomains
    if domain.count(".") > 3:
        pts = 15
        checks.append({
            "label": "Excessive Subdomains",
            "points": pts,
            "explanation": f"The domain has {domain.count('.')} dots, indicating deeply nested subdomains. Phishers use this trick (e.g. paypal.com.fake-site.net) to make URLs look legitimate at a glance."
        })
        score += pts

    # Check 4 — Long domain
    if len(domain) > 40:
        pts = 10
        checks.append({
            "label": "Unusually Long Domain Name",
            "points": pts,
            "explanation": f"The domain is {len(domain)} characters long. Attackers often use long, confusing domain names to disguise malicious URLs."
        })
        score += pts

    # Check 5 — Known phishing patterns
    matched_kw = next((kw for kw in PHISHING_DOMAINS if kw in full), None)
    if matched_kw:
        pts = 25
        checks.append({
            "label": f"Known Phishing Pattern Detected",
            "points": pts,
            "explanation": f"The URL contains '{matched_kw}', a pattern commonly found in phishing domains that impersonate trusted brands or services."
        })
        score += pts

    # Check 6 — Suspicious keywords in URL
    matched_url_kw = next((kw for kw in ["login", "verify", "secure", "account", "update", "confirm"] if kw in full), None)
    if matched_url_kw:
        pts = 10
        checks.append({
            "label": f"Suspicious Keyword in URL",
            "points": pts,
            "explanation": f"The URL contains the word '{matched_url_kw}'. Phishing pages frequently embed action-oriented words in their URLs to create urgency and trick users into entering credentials."
        })
        score += pts

    # Check 7 — Special characters
    if re.search(r"[^\w\-\.]", domain.replace(":", "").replace("/", "")):
        pts = 15
        checks.append({
            "label": "Special Characters in Domain",
            "points": pts,
            "explanation": "The domain contains special characters (e.g. @, !, %). This is a known obfuscation technique used to disguise the true destination of a URL."
        })
        score += pts

    score = min(score, 100)
    status = "safe" if score < 40 else ("suspicious" if score < 70 else "dangerous")

    verdict_map = {
        "safe": "This URL appears safe. No significant phishing indicators were detected.",
        "suspicious": "This URL has some suspicious characteristics. Proceed with caution and do not enter personal information.",
        "dangerous": "This URL is likely malicious. It matches multiple phishing patterns. Do not visit or enter any information."
    }

    return {
        "status": status,
        "score": score,
        "verdict": verdict_map[status],
        "checks": checks
    }


def analyze_email_content(content: str) -> dict:
    lower = content.lower()
    checks = []
    score = 0

    # Check 1 — Risk keywords
    risk_words = [kw for kw in SUSPICIOUS_KEYWORDS if kw in lower]
    if risk_words:
        pts = min(len(risk_words) * 8, 40)
        checks.append({
            "label": f"Phishing Keywords Found ({len(risk_words)})",
            "points": pts,
            "explanation": f"The email contains {len(risk_words)} high-risk word(s): {', '.join(risk_words[:6])}. Phishing emails use these words to create fear, urgency, or excitement to manipulate the reader into acting quickly."
        })
        score += pts
    else:
        checks.append({
            "label": "No Phishing Keywords",
            "points": 0,
            "explanation": "No common phishing trigger words were found in the email body."
        })

    # Check 2 — Suspicious links
    url_pattern = re.compile(r"https?://\S+|www\.\S+", re.IGNORECASE)
    links = url_pattern.findall(content)
    suspicious_links = [l for l in links if any(kw in l.lower() for kw in PHISHING_DOMAINS + ["verify", "login", "secure"])]
    if suspicious_links:
        pts = 30
        checks.append({
            "label": f"Suspicious Links Detected ({len(suspicious_links)})",
            "points": pts,
            "explanation": f"Found {len(suspicious_links)} link(s) matching known phishing URL patterns. These links may redirect to credential-harvesting pages designed to look like legitimate websites."
        })
        score += pts
    elif links:
        checks.append({
            "label": f"Links Present — No Threats",
            "points": 0,
            "explanation": f"The email contains {len(links)} link(s), but none matched known phishing patterns."
        })

    # Check 3 — Spoofed sender
    fake_sender = bool(re.search(r"(noreply|no-reply|donotreply|security|alert|support)@(?!gmail|yahoo|outlook|hotmail)", lower))
    if fake_sender:
        pts = 20
        checks.append({
            "label": "Spoofed Sender Address",
            "points": pts,
            "explanation": "The sender address uses a security-sounding name (e.g. security@, alert@, support@) from an unrecognized domain. This is a classic social engineering tactic to impersonate trusted organizations."
        })
        score += pts
    else:
        checks.append({
            "label": "Sender Address Looks Normal",
            "points": 0,
            "explanation": "The sender address does not match known spoofing patterns."
        })

    # Check 4 — Urgency language
    urgency_words = [w for w in ["urgent", "immediately", "act now", "limited time", "expires", "24 hours"] if w in lower]
    urgency_count = len(urgency_words)
    if urgency_count >= 2:
        pts = 20
        urgency = "High"
        checks.append({
            "label": f"High Urgency Language ({urgency_count} phrases)",
            "points": pts,
            "explanation": f"Detected {urgency_count} urgency phrases: {', '.join(urgency_words)}. Creating artificial time pressure is one of the most effective phishing tactics — it prevents victims from thinking critically."
        })
        score += pts
    elif urgency_count == 1:
        pts = 10
        urgency = "Medium"
        checks.append({
            "label": "Moderate Urgency Language",
            "points": pts,
            "explanation": f"Detected the phrase '{urgency_words[0]}'. Some urgency language is present, which may indicate a phishing attempt."
        })
        score += pts
    else:
        urgency = "Low"
        checks.append({
            "label": "No Urgency Language",
            "points": 0,
            "explanation": "No urgency-inducing phrases were detected in the email."
        })

    score = min(score, 100)
    threat_detected = score >= 30

    verdict_map = {
        True: "This email shows strong indicators of a phishing attempt. Do not click any links, download attachments, or reply with personal information.",
        False: "This email appears to be safe. No significant phishing indicators were detected."
    }

    return {
        "threatDetected": threat_detected,
        "urgency": urgency,
        "suspiciousLinks": suspicious_links,
        "fakeSender": fake_sender,
        "riskWords": risk_words[:8],
        "score": score,
        "verdict": verdict_map[threat_detected],
        "checks": checks
    }


# ── Routes ────────────────────────────────────────────────────────────────────

@app.route("/api/scan-url", methods=["POST"])
def scan_url():
    data = request.get_json(silent=True) or {}
    url = (data.get("url") or "").strip()
    if not url:
        return jsonify({"error": "URL is required"}), 400
    return jsonify(analyze_url_risk(url))


@app.route("/api/analyze-email", methods=["POST"])
def analyze_email():
    data = request.get_json(silent=True) or {}
    content = (data.get("content") or "").strip()
    if not content:
        return jsonify({"error": "Email content is required"}), 400
    return jsonify(analyze_email_content(content))


@app.route("/api/contact", methods=["POST"])
def contact():
    data = request.get_json(silent=True) or {}
    name = data.get("name", "").strip()
    email = data.get("email", "").strip()
    subject = data.get("subject", "").strip()
    message = data.get("message", "").strip()

    if not all([name, email, message]):
        return jsonify({"error": "Name, email, and message are required"}), 400

    # In production, send an email here. For now we just acknowledge.
    print(f"[Contact] From: {name} <{email}> | Subject: {subject}\n{message}")
    return jsonify({"success": True, "message": "Message received. We'll be in touch soon!"})


@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email = data.get("email", "").strip()
    name = data.get("name", "User").strip()
    if not email:
        return jsonify({"error": "Email is required"}), 400
    # Minimal auth — returns user object (extend with real DB/JWT as needed)
    return jsonify({"success": True, "user": {"email": email, "name": name, "plan": "Free"}})


@app.route("/api/auth/signup", methods=["POST"])
def signup():
    data = request.get_json(silent=True) or {}
    email = data.get("email", "").strip()
    name = data.get("name", "User").strip()
    if not email:
        return jsonify({"error": "Email is required"}), 400
    return jsonify({"success": True, "user": {"email": email, "name": name, "plan": "Free"}})


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


# ── Serve React frontend ───────────────────────────────────────────────────────

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path):
    if path and os.path.exists(os.path.join(DIST_DIR, path)):
        return send_from_directory(DIST_DIR, path)
    return send_from_directory(DIST_DIR, "index.html")


if __name__ == "__main__":
    app.run(debug=True, port=5000)
