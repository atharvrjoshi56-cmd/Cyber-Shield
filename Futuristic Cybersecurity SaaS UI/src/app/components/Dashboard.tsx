import { motion, AnimatePresence } from "motion/react";
import { TrendingUp, Shield, AlertTriangle, CheckCircle, Activity, Wifi, WifiOff, Loader2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useScanContext } from "../context/ScanContext";

const PIE_COLORS = { High: "#EF4444", Medium: "#F59E0B", Low: "#22C55E" };

const RISK_BADGE: Record<string, string> = {
  High: "bg-red-500/20 text-red-400 border-red-500/30",
  Critical: "bg-red-500/20 text-red-400 border-red-500/30",
  Medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  Low: "bg-green-500/20 text-green-400 border-green-500/30",
};

export default function Dashboard() {
  const { stats, recentScans, isScanning, wsConnected } = useScanContext();

  // Pie chart data
  const pieData = stats ? [
    { name: "High", value: stats.riskDistribution.High || 0 },
    { name: "Medium", value: stats.riskDistribution.Medium || 0 },
    { name: "Low", value: stats.riskDistribution.Low || 0 },
  ].filter(d => d.value > 0) : [];

  // Line chart data
  const lineData = stats?.scansPerDay?.map(d => ({
    name: d.day.slice(5),
    scans: d.count,
  })) || [];

  const fallbackLine = [
    { name: "Day 1", scans: 0 }, { name: "Day 2", scans: 0 },
    { name: "Day 3", scans: 0 }, { name: "Today", scans: 0 },
  ];

  return (
    <section id="dashboard" className="py-20 bg-gradient-to-b from-[#0B0F1A] to-[#111827]">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-white mb-4">Analytics Dashboard</h2>
          <p className="text-gray-400 flex items-center justify-center gap-2">
            Enterprise-grade threat intelligence
            {wsConnected
              ? <span className="inline-flex items-center gap-1 text-xs text-green-400"><Wifi className="w-3 h-3" /> Live</span>
              : <span className="inline-flex items-center gap-1 text-xs text-gray-500"><WifiOff className="w-3 h-3" /> Offline</span>
            }
          </p>
        </motion.div>

        <div className="space-y-8 max-w-7xl mx-auto">
          {/* ── Stat Cards ── */}
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { id: "s1", icon: TrendingUp, label: "Total Scans", value: stats?.totalScans ?? 0, color: "blue" },
              { id: "s2", icon: AlertTriangle, label: "Threats Blocked", value: stats?.threatsBlocked ?? 0, color: "red" },
              { id: "s3", icon: CheckCircle, label: "Safe Scans", value: stats?.safeScans ?? 0, color: "green" },
            ].map((stat, i) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="relative bg-[#111827]/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-[0_0_30px_rgba(59,130,246,0.15)]"
                >
                  {/* Scanning overlay */}
                  <AnimatePresence>
                    {isScanning && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-[#111827]/70 backdrop-blur-sm rounded-2xl flex items-center justify-center z-10"
                      >
                        <div className="flex items-center gap-2 text-blue-400 text-sm">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Processing...
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl bg-${stat.color}-500/20`}>
                      <Icon className={`w-6 h-6 text-${stat.color}-400`} />
                    </div>
                    <Activity className="w-4 h-4 text-gray-500" />
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-1">{stat.value.toLocaleString()}</h3>
                  <p className="text-gray-400 text-sm">{stat.label}</p>
                </motion.div>
              );
            })}
          </div>

          {/* ── Charts Row ── */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Line Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="lg:col-span-2 bg-[#111827]/50 backdrop-blur-xl rounded-2xl p-8 border border-white/10 shadow-[0_0_30px_rgba(59,130,246,0.15)]"
            >
              <h3 className="text-xl font-bold text-white mb-6">Scan Activity</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={lineData.length > 0 ? lineData : fallbackLine} key="scan-activity-chart">
                  <CartesianGrid key="grid" strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis key="xaxis" dataKey="name" stroke="#9CA3AF" />
                  <YAxis key="yaxis" stroke="#9CA3AF" />
                  <Tooltip key="tooltip" contentStyle={{ backgroundColor: "#1F2937", border: "1px solid rgba(59,130,246,0.3)", borderRadius: "12px" }} />
                  <Line key="line-scans" type="monotone" dataKey="scans" stroke="#3B82F6" strokeWidth={3} dot={{ fill: "#3B82F6", r: 5 }} activeDot={{ r: 8 }} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Pie Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-[#111827]/50 backdrop-blur-xl rounded-2xl p-8 border border-white/10 shadow-[0_0_30px_rgba(59,130,246,0.15)]"
            >
              <h3 className="text-xl font-bold text-white mb-6">Risk Distribution</h3>
              {pieData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value" isAnimationActive={false}>
                        {pieData.map((entry) => (
                          <Cell key={entry.name} fill={PIE_COLORS[entry.name as keyof typeof PIE_COLORS]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "#1F2937", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff" }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex justify-center gap-4 mt-2">
                    {pieData.map(d => (
                      <div key={d.name} className="flex items-center gap-1.5 text-xs text-gray-300">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[d.name as keyof typeof PIE_COLORS] }} />
                        {d.name} ({d.value})
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-[220px] text-gray-500 text-sm">
                  No scans yet — scan a URL or email to populate
                </div>
              )}
            </motion.div>
          </div>

          {/* ── Recent Scan Activity Table ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-[#111827]/50 backdrop-blur-xl rounded-2xl p-8 border border-white/10 shadow-[0_0_30px_rgba(239,68,68,0.15)]"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Recent Scan Activity</h3>
              <span className="text-xs text-gray-500">Last 10 scans • Live</span>
            </div>

            {recentScans.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-gray-400 border-b border-white/10">
                      <th className="text-left py-3 px-4 font-medium">Time</th>
                      <th className="text-left py-3 px-4 font-medium">Source</th>
                      <th className="text-left py-3 px-4 font-medium">Target</th>
                      <th className="text-left py-3 px-4 font-medium">Score</th>
                      <th className="text-left py-3 px-4 font-medium">Risk</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence initial={false}>
                      {recentScans.map((scan, i) => (
                        <motion.tr
                          key={scan.id || `scan-${i}`}
                          initial={{ opacity: 0, x: -30, height: 0 }}
                          animate={{ opacity: 1, x: 0, height: "auto" }}
                          exit={{ opacity: 0, x: 30 }}
                          transition={{ type: "spring", stiffness: 300, damping: 25 }}
                          className="border-b border-white/5 hover:bg-white/5 transition-colors"
                        >
                          <td className="py-3 px-4 text-gray-400 text-xs font-mono">
                            {new Date(scan.timestamp).toLocaleTimeString()}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              scan.source === "URL"
                                ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                : "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                            }`}>
                              {scan.source}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-white font-mono text-xs max-w-[200px] truncate">{scan.target}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${scan.score}%` }}
                                  transition={{ duration: 0.8, ease: "easeOut" }}
                                  className={`h-full rounded-full ${scan.score < 40 ? "bg-green-500" : scan.score < 70 ? "bg-yellow-500" : "bg-red-500"}`}
                                />
                              </div>
                              <span className="text-gray-300 text-xs">{scan.score}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs border ${RISK_BADGE[scan.risk_level] || RISK_BADGE["Low"]}`}>
                              {scan.risk_level}
                            </span>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <Shield className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No scan activity yet. Use the URL Scanner or CyberShield MailGuard to get started.</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
