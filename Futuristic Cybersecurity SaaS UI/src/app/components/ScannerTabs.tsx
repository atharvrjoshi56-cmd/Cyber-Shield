import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link, Mail } from "lucide-react";
import URLScanner from "./URLScanner";
import EmailAnalyzer from "./EmailAnalyzer";

const TABS = [
  { id: "url", label: "URL Scanner", icon: Link, gradient: "from-blue-500 to-indigo-600" },
  { id: "email", label: "Email Scanner", icon: Mail, gradient: "from-green-500 to-emerald-600" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function ScannerTabs() {
  const [activeTab, setActiveTab] = useState<TabId>("url");

  return (
    <section id="scan" className="py-20 bg-gradient-to-b from-white via-blue-50/20 to-purple-50/20 relative overflow-hidden">
      {/* Decorative top gradient line */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent" />

      <div className="container mx-auto px-6">
        {/* Section title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <h2 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-600 bg-clip-text text-transparent mb-4">
            CyberShield Detection
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Scan URLs and analyze emails in real-time with our AI-powered phishing detection engine
          </p>
        </motion.div>

        {/* ── Tab bar ── */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex items-center gap-2 p-1.5 bg-white/70 backdrop-blur-xl rounded-2xl border border-gray-200/60 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 select-none ${
                    isActive
                      ? "text-white shadow-lg"
                      : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"
                  }`}
                >
                  {/* Active pill background */}
                  {isActive && (
                    <motion.div
                      layoutId="activeTabPill"
                      className={`absolute inset-0 bg-gradient-to-r ${tab.gradient} rounded-xl`}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5">
                    <Icon className="w-4.5 h-4.5" />
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Tab content ── */}
        <AnimatePresence mode="wait">
          {activeTab === "url" ? (
            <motion.div
              key="url"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <URLScannerInline />
            </motion.div>
          ) : (
            <motion.div
              key="email"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <EmailAnalyzerInline />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ── Inline wrappers — render the scanner content WITHOUT their outer <section> wrappers ── */

function URLScannerInline() {
  return (
    <div className="scroll-mt-28">
      <URLScanner inline />
    </div>
  );
}

function EmailAnalyzerInline() {
  return (
    <div className="scroll-mt-28">
      <EmailAnalyzer inline />
    </div>
  );
}
