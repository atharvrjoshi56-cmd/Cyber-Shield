import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Mail, Upload, AlertCircle, CheckCircle, AlertTriangle,
  ShieldAlert, ShieldCheck, Info, LogIn, FileText, X
} from "lucide-react";
import { analyzeEmail as apiAnalyzeEmail, type EmailAnalysisResult, type EmailCheck } from "../services/api";
import { useAuth } from "../context/AuthContext";
import AuthModals from "./AuthModals";

/* ── Expandable check row ─────────────────────────────────────────────────── */
function CheckRow({ check, index }: { check: EmailCheck; index: number }) {
  const [open, setOpen] = useState(false);
  const isRisk = check.points > 0;
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07 }}
      className={`rounded-xl border ${isRisk ? "border-red-200 bg-red-50/60" : "border-green-200 bg-green-50/60"}`}
    >
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-4 py-3 text-left">
        <div className="flex items-center gap-3">
          {isRisk
            ? <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
            : <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />}
          <span className={`text-sm font-medium ${isRisk ? "text-red-800" : "text-green-800"}`}>{check.label}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-2">
          {isRisk && <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-200 text-red-700">+{check.points} pts</span>}
          <Info className="w-3.5 h-3.5 text-gray-400" />
        </div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="px-4 pb-3 text-xs text-gray-600 leading-relaxed border-t border-gray-200/60 pt-2">{check.explanation}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const URGENCY_COLOR = { Low: "text-green-600", Medium: "text-yellow-600", High: "text-red-600" };
const URGENCY_BG    = { Low: "bg-green-100",   Medium: "bg-yellow-100",   High: "bg-red-100"   };

/* ── Main component ───────────────────────────────────────────────────────── */
export default function EmailAnalyzer() {
  const { isLoggedIn } = useAuth();

  const [emailContent, setEmailContent] = useState("");
  const [fileName, setFileName]         = useState<string | null>(null);
  const [analyzing, setAnalyzing]       = useState(false);
  const [result, setResult]             = useState<EmailAnalysisResult | null>(null);
  const [error, setError]               = useState<string | null>(null);
  const [dragging, setDragging]         = useState(false);

  // Auth modal state
  const [showAuth, setShowAuth]         = useState(false);
  // Pending file waiting for auth to complete
  const pendingFile = useRef<File | null>(null);

  /* Read a File object into the textarea */
  const loadFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setEmailContent(e.target?.result as string ?? "");
      setFileName(file.name);
      setResult(null);
    };
    reader.readAsText(file);
  }, []);

  /* Called after successful sign-in — process any pending file */
  const handleAuthClose = useCallback(() => {
    setShowAuth(false);
    if (pendingFile.current) {
      loadFile(pendingFile.current);
      pendingFile.current = null;
    }
  }, [loadFile]);

  /* Gate: if not logged in, store file and open auth modal */
  const handleFileAttempt = useCallback((file: File | null) => {
    if (!file) return;
    if (!isLoggedIn) {
      pendingFile.current = file;
      setShowAuth(true);
    } else {
      loadFile(file);
    }
  }, [isLoggedIn, loadFile]);

  /* Drag events */
  const onDragOver  = (e: React.DragEvent) => { e.preventDefault(); if (isLoggedIn) setDragging(true); };
  const onDragLeave = () => setDragging(false);
  const onDrop      = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    handleFileAttempt(file);
  };

  /* Click-to-upload */
  const fileInputRef = useRef<HTMLInputElement>(null);
  const onZoneClick  = () => {
    if (!isLoggedIn) {
      pendingFile.current = null; // no file yet, just open auth
      setShowAuth(true);
    } else {
      fileInputRef.current?.click();
    }
  };
  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileAttempt(e.target.files?.[0] ?? null);
    e.target.value = "";
  };

  /* Analyze */
  const analyzeEmail = async () => {
    setAnalyzing(true);
    setError(null);
    setResult(null);
    try {
      const data = await apiAnalyzeEmail(emailContent);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Analysis failed. Is the backend running?");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <section className="py-20 bg-gradient-to-b from-blue-50/30 to-purple-50/20">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">
            Email Threat Analyzer
          </h2>
          <p className="text-gray-600">Paste email content or upload a file to detect phishing attempts</p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-8 border border-gray-200/50 shadow-[0_8px_30px_rgba(0,0,0,0.06)]">

            {/* ── Drop zone ── */}
            <div className="mb-6">
              <input ref={fileInputRef} type="file" accept=".eml,.txt,.msg" className="hidden" onChange={onFileInput} />

              <div
                onClick={onZoneClick}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer select-none
                  ${dragging
                    ? "border-blue-500 bg-blue-100/60 scale-[1.01]"
                    : isLoggedIn
                      ? "border-blue-300 bg-blue-50/50 hover:border-blue-500 hover:bg-blue-100/40"
                      : "border-gray-300 bg-gray-50/60 hover:border-blue-400"
                  }`}
              >
                {isLoggedIn ? (
                  /* Logged-in: normal upload UI */
                  <>
                    {fileName ? (
                      <div className="flex items-center justify-center gap-3">
                        <FileText className="w-8 h-8 text-blue-600" />
                        <div className="text-left">
                          <p className="text-gray-800 font-semibold text-sm">{fileName}</p>
                          <p className="text-gray-400 text-xs">File loaded — ready to analyze</p>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); setFileName(null); setEmailContent(""); setResult(null); }}
                          className="ml-2 p-1 rounded-full hover:bg-gray-200 transition-colors"
                        >
                          <X className="w-4 h-4 text-gray-500" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-10 h-10 text-blue-600 mx-auto mb-2" />
                        <p className="text-gray-700 font-medium text-sm">Drag & drop .eml / .txt file here</p>
                        <p className="text-gray-400 text-xs mt-1">or click to browse</p>
                      </>
                    )}
                  </>
                ) : (
                  /* Guest: sign-in prompt overlay */
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center">
                      <LogIn className="w-7 h-7 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-gray-800 font-semibold">Sign in to upload email files</p>
                      <p className="text-gray-400 text-sm mt-0.5">Create a free account to use drag & drop upload</p>
                    </div>
                    <span className="px-5 py-2 bg-blue-600 text-white text-sm font-bold rounded-xl shadow hover:bg-blue-700 transition-colors">
                      Sign In / Sign Up
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* ── Textarea ── */}
            <div className="mb-6">
              <textarea
                value={emailContent}
                onChange={(e) => { setEmailContent(e.target.value); setFileName(null); }}
                placeholder="Or paste email content here..."
                rows={7}
                className="w-full px-6 py-4 bg-white border-2 border-blue-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all outline-none resize-none"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(34,197,94,0.3)" }}
              whileTap={{ scale: 0.98 }}
              onClick={analyzeEmail}
              disabled={analyzing || !emailContent}
              className="w-full px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Mail className="w-5 h-5" />
              {analyzing ? "Analyzing..." : "Analyze Email"}
            </motion.button>

            {/* ── Results ── */}
            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="mt-4 p-4 bg-yellow-50 border border-yellow-300 rounded-2xl text-yellow-700 text-sm">
                  {error}
                </motion.div>
              )}

              {result && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-8">
                  <div className={`rounded-2xl border-2 overflow-hidden ${result.threatDetected ? "border-red-300 bg-red-50" : "border-green-300 bg-green-50"}`}>

                    {/* Header */}
                    <div className="p-6 pb-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                          {result.threatDetected
                            ? <ShieldAlert className="w-12 h-12 text-red-600" />
                            : <ShieldCheck className="w-12 h-12 text-green-600" />}
                          <div>
                            <h3 className={`text-2xl font-bold ${result.threatDetected ? "text-red-700" : "text-green-700"}`}>
                              {result.threatDetected ? "Threat Detected" : "No Threats Found"}
                            </h3>
                            <p className="text-gray-500 text-sm mt-0.5">{result.verdict}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-4xl font-black ${result.threatDetected ? "text-red-600" : "text-green-600"}`}>{result.score}</div>
                          <div className="text-xs text-gray-500 font-medium">/ 100 pts</div>
                          <span className={`inline-block mt-1 text-xs font-bold px-2 py-0.5 rounded-full ${URGENCY_BG[result.urgency]} ${URGENCY_COLOR[result.urgency]}`}>
                            {result.urgency} Urgency
                          </span>
                        </div>
                      </div>

                      {/* Score bar */}
                      <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }} animate={{ width: `${result.score}%` }} transition={{ duration: 1, ease: "easeOut" }}
                          className={`h-full rounded-full ${result.score < 30 ? "bg-green-500" : result.score < 60 ? "bg-yellow-500" : "bg-red-500"}`}
                          style={{ boxShadow: `0 0 12px ${result.score < 30 ? "rgba(34,197,94,0.5)" : result.score < 60 ? "rgba(234,179,8,0.5)" : "rgba(239,68,68,0.5)"}` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-gray-400 mt-1">
                        <span>0 — Safe</span><span>30 — Suspicious</span><span>60+ — Dangerous</span>
                      </div>
                    </div>

                    {/* Point breakdown */}
                    <div className="px-6 pb-6">
                      <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                        <Info className="w-4 h-4" /> Point Breakdown
                        <span className="text-xs font-normal text-gray-400 ml-1">(click any row for explanation)</span>
                      </h4>
                      <div className="space-y-2">
                        {result.checks.map((check, i) => <CheckRow key={i} check={check} index={i} />)}
                      </div>
                      <div className={`mt-4 flex items-center justify-between px-4 py-3 rounded-xl font-bold border-2 ${result.threatDetected ? "bg-red-50 border-red-300 text-red-700" : "bg-green-50 border-green-300 text-green-700"}`}>
                        <span>Total Risk Score</span>
                        <span className="text-lg">{result.score} / 100</span>
                      </div>

                      {result.suspiciousLinks.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                            <AlertCircle className="w-4 h-4 text-red-500" /> Suspicious Links Found
                          </h4>
                          {result.suspiciousLinks.map((link, i) => (
                            <div key={i} className="bg-red-100 px-4 py-2 rounded-lg text-red-700 font-mono text-xs mb-2 border border-red-200 break-all">{link}</div>
                          ))}
                        </div>
                      )}

                      {result.riskWords.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-sm font-semibold text-gray-700 mb-2">Risk Keywords Detected</h4>
                          <div className="flex flex-wrap gap-2">
                            {result.riskWords.map((word, i) => (
                              <span key={i} className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs border border-yellow-300 font-medium">{word}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Auth modal — opens when guest tries to upload */}
      <AuthModals
        isOpen={showAuth}
        onClose={handleAuthClose}
        type="signup"
      />
    </section>
  );
}
