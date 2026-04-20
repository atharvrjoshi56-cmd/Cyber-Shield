import { motion } from "motion/react";
import { useEffect, useState } from "react";

export default function RiskVisualization() {
  const [score, setScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setScore(78), 500);
    return () => clearTimeout(timer);
  }, []);

  const getColor = (value: number) => {
    if (value < 30) return { from: "#22C55E", to: "#10B981", glow: "rgba(34,197,94,0.5)" };
    if (value < 70) return { from: "#EAB308", to: "#CA8A04", glow: "rgba(234,179,8,0.5)" };
    return { from: "#EF4444", to: "#DC2626", glow: "rgba(239,68,68,0.5)" };
  };

  const color = getColor(score);
  const circumference = 2 * Math.PI * 120;
  const offset = circumference - (score / 100) * circumference;

  return (
    <section className="py-20 bg-gradient-to-b from-[#111827] to-[#0B0F1A]">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-white mb-4">Real-Time Risk Assessment</h2>
          <p className="text-gray-400">Visual threat indicators and metrics</p>
        </motion.div>

        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-[#111827]/50 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-[0_0_50px_rgba(239,68,68,0.2)]"
          >
            <h3 className="text-2xl font-bold text-white mb-8 text-center">Threat Level</h3>
            <div className="flex items-center justify-center">
              <div className="relative w-64 h-64">
                <svg className="transform -rotate-90 w-64 h-64">
                  <circle
                    cx="128"
                    cy="128"
                    r="120"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="16"
                    fill="none"
                  />
                  <motion.circle
                    cx="128"
                    cy="128"
                    r="120"
                    stroke={`url(#gradient-${score})`}
                    strokeWidth="16"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    style={{
                      filter: `drop-shadow(0 0 20px ${color.glow})`
                    }}
                  />
                  <defs>
                    <linearGradient id={`gradient-${score}`} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={color.from} />
                      <stop offset="100%" stopColor={color.to} />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <motion.span
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, duration: 0.5 }}
                    className="text-6xl font-bold"
                    style={{ color: color.from }}
                  >
                    {score}
                  </motion.span>
                  <span className="text-gray-400 mt-2">Risk Score</span>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-[#111827]/50 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-[0_0_50px_rgba(59,130,246,0.2)] space-y-6"
          >
            <h3 className="text-2xl font-bold text-white mb-8">Risk Indicators</h3>

            {[
              { label: "Domain Trust", value: 85, color: "red" },
              { label: "Content Analysis", value: 60, color: "yellow" },
              { label: "Sender Reputation", value: 45, color: "yellow" },
              { label: "Link Safety", value: 20, color: "green" }
            ].map((item, i) => (
              <div key={i}>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-300">{item.label}</span>
                  <span className="text-white font-semibold">{item.value}%</span>
                </div>
                <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${item.value}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: i * 0.2 }}
                    className={`h-full rounded-full ${
                      item.color === "green"
                        ? "bg-gradient-to-r from-green-500 to-emerald-500"
                        : item.color === "yellow"
                        ? "bg-gradient-to-r from-yellow-500 to-orange-500"
                        : "bg-gradient-to-r from-red-500 to-rose-500"
                    }`}
                    style={{
                      boxShadow: `0 0 15px ${
                        item.color === "green"
                          ? "rgba(34,197,94,0.5)"
                          : item.color === "yellow"
                          ? "rgba(234,179,8,0.5)"
                          : "rgba(239,68,68,0.5)"
                      }`
                    }}
                  />
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
