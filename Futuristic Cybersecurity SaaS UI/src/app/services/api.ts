const BASE = "/api";

async function post<T>(path: string, body: object): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data as T;
}

// ── URL Scanner ───────────────────────────────────────────────────────────────

export interface URLCheck {
  label: string;
  points: number;
  explanation: string;
}

export interface URLScanResult {
  status: "safe" | "suspicious" | "dangerous";
  score: number;
  verdict: string;
  checks: URLCheck[];
}

export function scanURL(url: string): Promise<URLScanResult> {
  return post<URLScanResult>("/scan-url", { url });
}

// ── Email Analyzer ────────────────────────────────────────────────────────────

export interface EmailCheck {
  label: string;
  points: number;
  explanation: string;
}

export interface EmailAnalysisResult {
  threatDetected: boolean;
  urgency: "Low" | "Medium" | "High";
  suspiciousLinks: string[];
  fakeSender: boolean;
  riskWords: string[];
  score: number;
  verdict: string;
  checks: EmailCheck[];
}

export function analyzeEmail(content: string): Promise<EmailAnalysisResult> {
  return post<EmailAnalysisResult>("/analyze-email", { content });
}

// ── Contact Form ──────────────────────────────────────────────────────────────

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function sendContact(payload: ContactPayload): Promise<{ success: boolean; message: string }> {
  return post("/contact", payload);
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export interface AuthUser {
  email: string;
  name: string;
  plan: "Free" | "Pro" | "Enterprise";
}

export function apiLogin(email: string, name: string): Promise<{ success: boolean; user: AuthUser }> {
  return post("/auth/login", { email, name });
}

export function apiSignup(email: string, name: string): Promise<{ success: boolean; user: AuthUser }> {
  return post("/auth/signup", { email, name });
}
