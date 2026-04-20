import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, CheckCircle, XCircle, AlertTriangle, ShieldAlert, ShieldCheck, Info } from "lucide-react";
import { scanURL as apiScanURL, type URLScanResult, type URLCheck } from "../services/api";

const STATUS_CONFIG = {
  safe:       { color: "green",  border: "border-green-300",  bg: "bg-green-50",  text: "text-green-700",  bar: "bg-green-500",  icon: ShieldCheck,  label: "Safe"       },
  suspicious: { color: "yellow", border: "border-yellow-300", bg: "bg-yellow-50", text: "text-yellow-700", bar: "bg-yellow-500", icon: ShieldAlert,  label: "Suspicious" },
  dangerous:  { color: "red",    border: "border-red-300",    bg: "bg-red-50",    text: "text-red-700",    bar: "bg-red-500",    icon: XCircle,      label: "Dangerous"  },
};

function CheckRow({ check, index }: { check: URLCheck; index: number }) {
  const [open, setOpen] = useState(false);
  const isRisk = check.points > 0;
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07 }}
      className={`rounded-xl border ${isRisk ? "border-red-200 bg-red-50/60" : "border-green-200 bg-green-50/60"}`}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-3">
          {isRisk
            ? <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
            : <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />}
          <span className={`text-sm font-medium ${isRisk ? "text-red-800" : "text-green-800"}`}>{check.label}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-2">
          {isRisk && (
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-200 text-red-700">+{check.points} pts</span>
          )}
          <Info className="w-3.5 h-3.5 text-gray-400" />
        </div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="px-4 pb-3 text-xs text-gray-600 leading-relaxed border-t border-gray-200/60 pt-2">
              {check.explanation}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function URLScanner() {
  const [url, setUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<URLScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const scanURL = async () => {
    setScanning(true);
    setError(null);
    setResult(null);
    try {
      const data = await apiScanURL(url);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Scan failed. Is the backend running?");
    } finally {
      setScanning(false);
    }
  };

  const cfg = result ? STATUS_CONFIG[result.status] : null;
  const StatusIcon = cfg?.icon ?? ShieldCheck;

  return (
    <section id="scan" className="py-20 bg-gradient-to-b from-white to-blue-50/30 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent" />

      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Live URL Scanner
          </h2>
          <p className="text-gray-600">Analyze any URL in real-time for phishing threats</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto"
        >
          <div className="bg-white/60 backdrop-blur-xl rounded-3xl p-8 border border-gray-200/50 shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
            {/* Input */}
            <div className="flex gap-4 mb-6">
              <div className="flex-1">
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && url && !scanning && scanURL()}
                  placeholder="Enter URL to scan (e.g. http://fake-bank.com/verify)"
                  className="w-full px-6 py-4 bg-white border-2 border-blue-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:shadow-[0_0_20px_rgba(59,130,246,0.2)] transition-all outline-none"
                />
              </div>
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(59,130,246,0.3)" }}
                whileTap={{ scale: 0.95 }}
                onClick={scanURL}
                disabled={scanning || !url}
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {scanning ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                    <Search className="w-6 h-6" />
                  </motion.div>
                ) : (
                  <><Search className="w-5 h-5" /> Scan</>
                )}
              </motion.button>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="mb-4 p-4 bg-yellow-50 border border-yellow-300 rounded-2xl text-yellow-700 text-sm">
                  {error}
                </motion.div>
              )}

              {result && cfg && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                  className={`rounded-2xl border-2 ${cfg.border} ${cfg.bg} overflow-hidden`}>

                  {/* Header */}
                  <div className="p-6 pb-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <StatusIcon className={`w-12 h-12 ${cfg.text}`} />
                        <div>
                          <h3 className={`text-2xl font-bold ${cfg.text}`}>{cfg.label}</h3>
                          <p className="text-gray-500 text-sm mt-0.5">{result.verdict}</p>
                        </div>
                      </div>
                      {/* Total score badge */}
                      <div className="text-center">
                        <div className={`text-4xl font-black ${cfg.text}`}>{result.score}</div>
                        <div className="text-xs text-gray-500 font-medium">/ 100 pts</div>
                      </div>
                    </div>

                    {/* Score bar */}
                    <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${result.score}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className={`h-full rounded-full ${cfg.bar}`}
                        style={{ boxShadow: `0 0 12px ${result.score < 40 ? "rgba(34,197,94,0.5)" : result.score < 70 ? "rgba(234,179,8,0.5)" : "rgba(239,68,68,0.5)"}` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>0 — Safe</span><span>40 — Suspicious</span><span>70+ — Dangerous</span>
                    </div>
                  </div>

                  {/* Point breakdown */}
                  <div className="px-6 pb-6">
                    <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                      <Info className="w-4 h-4" /> Point Breakdown
                      <span className="text-xs font-normal text-gray-400 ml-1">(click any row for explanation)</span>
                    </h4>
                    <div className="space-y-2">
                      {result.checks.map((check, i) => (
                        <CheckRow key={i} check={check} index={i} />
                      ))}
                    </div>

                    {/* Total row */}
                    <div className={`mt-4 flex items-center justify-between px-4 py-3 rounded-xl font-bold ${cfg.bg} border-2 ${cfg.border}`}>
                      <span className={`${cfg.text}`}>Total Risk Score</span>
                      <span className={`text-lg ${cfg.text}`}>{result.score} / 100</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
