import { motion } from "motion/react";
import { Link, Mail, Brain, Globe, Shield, BarChart3 } from "lucide-react";

const specializations = [
  {
    id: "spec1",
    icon: Link,
    title: "URL Threat Detection",
    description: "Real-time malicious link scanning with AI risk scoring",
    gradient: "from-blue-500 to-cyan-500",
    glow: "rgba(59,130,246,0.4)"
  },
  {
    id: "spec2",
    icon: Mail,
    title: "Email Phishing Analysis",
    description: "Detect spoofed senders and analyze attachments and links",
    gradient: "from-green-500 to-emerald-500",
    glow: "rgba(34,197,94,0.4)"
  },
  {
    id: "spec3",
    icon: Brain,
    title: "AI Risk Engine",
    description: "Machine learning classification with behavioral pattern detection",
    gradient: "from-purple-500 to-pink-500",
    glow: "rgba(168,85,247,0.4)"
  },
  {
    id: "spec4",
    icon: Globe,
    title: "Domain Intelligence",
    description: "Domain age & WHOIS analysis with reputation scoring",
    gradient: "from-orange-500 to-red-500",
    glow: "rgba(249,115,22,0.4)"
  },
  {
    id: "spec5",
    icon: Shield,
    title: "Real-Time Protection",
    description: "Instant alerts with continuous monitoring",
    gradient: "from-indigo-500 to-blue-500",
    glow: "rgba(99,102,241,0.4)"
  },
  {
    id: "spec6",
    icon: BarChart3,
    title: "Threat Analytics Dashboard",
    description: "Visual insights with risk trends and comprehensive reports",
    gradient: "from-teal-500 to-cyan-500",
    glow: "rgba(20,184,166,0.4)"
  }
];

export default function SpecializationBlocks() {
  return (
    <section className="py-24 bg-gradient-to-b from-white via-blue-50/30 to-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <svg className="w-full h-full">
          <defs>
            <pattern id="spec-grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgb(59,130,246)" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#spec-grid)" />
        </svg>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
            Platform Specializations
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Comprehensive security features powered by AI and real-time threat intelligence
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {specializations.map((spec, i) => {
            const Icon = spec.icon;
            return (
              <motion.div
                key={spec.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                whileHover={{
                  y: -10,
                  boxShadow: `0 20px 60px ${spec.glow}`,
                }}
                className="group relative"
              >
                <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 rounded-3xl blur-xl transition-opacity duration-500"
                  style={{
                    background: `linear-gradient(135deg, ${spec.glow}, transparent)`
                  }}
                ></div>

                <div className="relative bg-white/60 backdrop-blur-xl rounded-3xl p-8 border border-gray-200/50 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:border-gray-300/50 transition-all duration-500 h-full">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ duration: 0.3 }}
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${spec.gradient} p-4 mb-6 shadow-lg`}
                  >
                    <Icon className="w-full h-full text-white" />
                  </motion.div>

                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    {spec.title}
                  </h3>

                  <p className="text-gray-600 leading-relaxed">
                    {spec.description}
                  </p>

                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 + 0.3, duration: 0.6 }}
                    className={`h-1 bg-gradient-to-r ${spec.gradient} rounded-full mt-6 origin-left`}
                  ></motion.div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
