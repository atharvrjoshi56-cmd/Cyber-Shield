import { motion } from "motion/react";
import { Chrome, Smartphone, Code, Zap } from "lucide-react";

const roadmapItems = [
  { icon: Chrome, title: "Browser Extension", description: "Real-time URL scanning while browsing", status: "In Progress" },
  { icon: Smartphone, title: "Mobile App", description: "iOS & Android native applications", status: "Planned" },
  { icon: Code, title: "API Integration", description: "Enterprise API for custom integrations", status: "Planned" },
  { icon: Zap, title: "Real-time Protection", description: "Active monitoring and blocking", status: "In Progress" }
];

export default function Roadmap() {
  return (
    <section className="py-20 bg-[#0B0F1A]">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-white mb-4">Product Roadmap</h2>
          <p className="text-gray-400">Building the future of phishing detection</p>
        </motion.div>

        <div className="max-w-4xl mx-auto space-y-6">
          {roadmapItems.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ x: 10 }}
                className="bg-[#111827]/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-[0_0_30px_rgba(59,130,246,0.15)] flex items-center gap-6"
              >
                <div className="p-4 bg-blue-500/20 rounded-xl flex-shrink-0">
                  <Icon className="w-8 h-8 text-blue-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-1">{item.title}</h3>
                  <p className="text-gray-400">{item.description}</p>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm ${
                  item.status === "In Progress"
                    ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                    : "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                }`}>
                  {item.status}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
