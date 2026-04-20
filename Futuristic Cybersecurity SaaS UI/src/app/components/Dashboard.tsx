import { motion } from "motion/react";
import { TrendingUp, Shield, AlertTriangle, CheckCircle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { id: "mon", name: "Mon", scans: 45 },
  { id: "tue", name: "Tue", scans: 78 },
  { id: "wed", name: "Wed", scans: 62 },
  { id: "thu", name: "Thu", scans: 95 },
  { id: "fri", name: "Fri", scans: 120 },
  { id: "sat", name: "Sat", scans: 88 },
  { id: "sun", name: "Sun", scans: 102 }
];

const threats = [
  { id: "t1", url: "fake-paypal.com/verify", risk: "Critical", time: "2 mins ago" },
  { id: "t2", url: "secure-bank-login.net", risk: "High", time: "15 mins ago" },
  { id: "t3", url: "amazon-prize.co", risk: "Critical", time: "1 hour ago" },
  { id: "t4", url: "microsoft-support.org", risk: "Medium", time: "3 hours ago" }
];

export default function Dashboard() {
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
          <p className="text-gray-400">Enterprise-grade threat intelligence</p>
        </motion.div>

        <div className="space-y-8 max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { id: "s1", icon: TrendingUp, label: "Total Scans", value: "1,247", change: "+12%", color: "blue" },
              { id: "s2", icon: AlertTriangle, label: "Threats Blocked", value: "342", change: "+8%", color: "red" },
              { id: "s3", icon: CheckCircle, label: "Safe URLs", value: "905", change: "+15%", color: "green" }
            ].map((stat, i) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-[#111827]/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-[0_0_30px_rgba(59,130,246,0.15)]"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl bg-${stat.color}-500/20`}>
                      <Icon className={`w-6 h-6 text-${stat.color}-400`} />
                    </div>
                    <span className="text-green-400 text-sm">{stat.change}</span>
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-1">{stat.value}</h3>
                  <p className="text-gray-400 text-sm">{stat.label}</p>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-[#111827]/50 backdrop-blur-xl rounded-2xl p-8 border border-white/10 shadow-[0_0_30px_rgba(59,130,246,0.15)]"
          >
            <h3 className="text-xl font-bold text-white mb-6">Scan Activity</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data} key="scan-activity-chart">
                <CartesianGrid key="grid" strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis key="xaxis" dataKey="name" stroke="#9CA3AF" />
                <YAxis key="yaxis" stroke="#9CA3AF" />
                <Tooltip
                  key="tooltip"
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "1px solid rgba(59,130,246,0.3)",
                    borderRadius: "12px"
                  }}
                />
                <Line
                  key="line-scans"
                  type="monotone"
                  dataKey="scans"
                  stroke="#3B82F6"
                  strokeWidth={3}
                  dot={{ fill: "#3B82F6", r: 5 }}
                  activeDot={{ r: 8 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-[#111827]/50 backdrop-blur-xl rounded-2xl p-8 border border-white/10 shadow-[0_0_30px_rgba(239,68,68,0.15)]"
          >
            <h3 className="text-xl font-bold text-white mb-6">Recent Threats</h3>
            <div className="space-y-3">
              {threats.map((threat, i) => (
                <motion.div
                  key={threat.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center justify-between p-4 bg-red-500/10 border border-red-500/30 rounded-xl hover:bg-red-500/20 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <Shield className="w-5 h-5 text-red-400" />
                    <div>
                      <p className="text-white font-mono text-sm">{threat.url}</p>
                      <p className="text-gray-400 text-xs">{threat.time}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs ${
                    threat.risk === "Critical"
                      ? "bg-red-500/20 text-red-400 border border-red-500/30"
                      : threat.risk === "High"
                      ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                      : "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                  }`}>
                    {threat.risk}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
