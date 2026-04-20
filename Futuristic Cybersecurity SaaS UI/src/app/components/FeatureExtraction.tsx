import { motion } from "motion/react";
import { Shield, Globe, Key, Database, AlertTriangle, CheckCircle } from "lucide-react";

const features = [
  { icon: Shield, label: "HTTPS Status", value: "Secure", status: "safe", color: "green" },
  { icon: Globe, label: "Domain Age", value: "2 days", status: "danger", color: "red" },
  { icon: Key, label: "SSL Certificate", value: "Invalid", status: "danger", color: "red" },
  { icon: Database, label: "IP Reputation", value: "Blacklisted", status: "danger", color: "red" },
  { icon: AlertTriangle, label: "Suspicious Keywords", value: "Detected", status: "warning", color: "yellow" },
  { icon: CheckCircle, label: "DMARC", value: "Not Found", status: "danger", color: "red" }
];

export default function FeatureExtraction() {
  return (
    <section className="py-20 bg-[#0B0F1A]">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-white mb-4">Advanced Feature Detection</h2>
          <p className="text-gray-400">Multi-layer security analysis</p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            const colorClasses = {
              green: "from-green-500/20 to-emerald-500/20 border-green-500/30 shadow-[0_0_30px_rgba(34,197,94,0.2)]",
              red: "from-red-500/20 to-rose-500/20 border-red-500/30 shadow-[0_0_30px_rgba(239,68,68,0.2)]",
              yellow: "from-yellow-500/20 to-orange-500/20 border-yellow-500/30 shadow-[0_0_30px_rgba(234,179,8,0.2)]"
            };

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className={`bg-gradient-to-br ${colorClasses[feature.color as keyof typeof colorClasses]} backdrop-blur-xl rounded-2xl p-6 border cursor-pointer transition-all`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl bg-${feature.color}-500/20`}>
                    <Icon className={`w-6 h-6 text-${feature.color}-400`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-semibold mb-1">{feature.label}</h3>
                    <p className={`text-sm text-${feature.color}-400`}>{feature.value}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
