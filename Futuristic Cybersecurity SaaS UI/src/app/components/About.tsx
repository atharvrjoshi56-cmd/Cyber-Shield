import { motion } from "motion/react";
import { Shield, Cpu, Users, Zap, Lock, Eye, Award, Globe } from "lucide-react";

const stats = [
  { id: "stat1", value: "99.7%", label: "Detection Rate", icon: Eye },
  { id: "stat2", value: "50ms", label: "Avg Response", icon: Zap },
  { id: "stat3", value: "10M+", label: "URLs Scanned", icon: Globe },
  { id: "stat4", value: "500K+", label: "Users Protected", icon: Users },
];

const values = [
  {
    id: "val1",
    icon: Cpu,
    title: "AI-First Approach",
    description: "Our deep learning models are trained on billions of data points, continuously adapting to new phishing tactics and zero-day threats.",
    gradient: "from-blue-500 to-cyan-500",
    glow: "rgba(59,130,246,0.3)",
  },
  {
    id: "val2",
    icon: Lock,
    title: "Privacy by Design",
    description: "All scanning is performed in real-time with zero data retention. Your URLs and emails are never stored or shared.",
    gradient: "from-purple-500 to-pink-500",
    glow: "rgba(168,85,247,0.3)",
  },
  {
    id: "val3",
    icon: Award,
    title: "Enterprise Grade",
    description: "SOC 2 Type II compliant infrastructure with 99.99% uptime SLA, serving Fortune 500 companies worldwide.",
    gradient: "from-emerald-500 to-teal-500",
    glow: "rgba(16,185,129,0.3)",
  },
];

export default function About() {
  return (
    <section
      id="about"
      className="py-24 bg-gradient-to-b from-[#F8FAFC] via-white to-[#EEF2FF] relative overflow-hidden"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-400/10 rounded-full blur-[200px]" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-400/10 rounded-full blur-[200px]" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-20"
        >
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, type: "spring" }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200/50 rounded-full text-blue-600 text-sm font-medium mb-6"
          >
            <Shield className="w-4 h-4" />
            About CyberShield AI
          </motion.div>
          <h2 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-gray-900 bg-clip-text text-transparent mb-6">
            Defending the Digital World
          </h2>
          <p className="text-gray-600 text-lg max-w-3xl mx-auto leading-relaxed">
            CyberShield AI is a next-generation cybersecurity platform that leverages artificial intelligence and
            machine learning to detect, analyze, and neutralize phishing threats before they reach your users.
          </p>
        </motion.div>

        {/* Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20 max-w-5xl mx-auto"
        >
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.id}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                whileHover={{ y: -5, boxShadow: "0 20px 50px rgba(59,130,246,0.15)" }}
                className="text-center p-6 bg-white/60 backdrop-blur-xl rounded-2xl border border-gray-200/50 shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
              >
                <div className="inline-flex p-3 bg-blue-50 rounded-xl mb-4">
                  <Icon className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-1">
                  {stat.value}
                </h3>
                <p className="text-gray-500 text-sm">{stat.label}</p>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Values Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-20">
          {values.map((val, i) => {
            const Icon = val.icon;
            return (
              <motion.div
                key={val.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                whileHover={{
                  y: -8,
                  boxShadow: `0 25px 60px ${val.glow}`,
                }}
                className="group relative"
              >
                <div
                  className="absolute inset-0 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background: `linear-gradient(135deg, ${val.glow}, transparent)`,
                  }}
                />
                <div className="relative bg-white/70 backdrop-blur-xl rounded-3xl p-8 border border-gray-200/50 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:border-gray-300/50 transition-all duration-500 h-full">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ duration: 0.3 }}
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${val.gradient} p-3.5 mb-6 shadow-lg`}
                  >
                    <Icon className="w-full h-full text-white" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{val.title}</h3>
                  <p className="text-gray-600 leading-relaxed text-sm">{val.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Mission Statement */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="max-w-4xl mx-auto"
        >
          <div className="relative bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 rounded-3xl p-10 md:p-14 overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-60 h-60 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute inset-0 opacity-10">
              <svg className="w-full h-full">
                <defs>
                  <pattern id="about-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path d="M 30 0 L 0 0 0 30" fill="none" stroke="white" strokeWidth="0.5"/>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#about-grid)" />
              </svg>
            </div>

            <div className="relative z-10 text-center">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, type: "spring" }}
                className="inline-flex p-4 bg-white/15 backdrop-blur-md rounded-2xl mb-6"
              >
                <Shield className="w-8 h-8 text-white" />
              </motion.div>
              <h3 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Our Mission
              </h3>
              <p className="text-blue-100 text-lg leading-relaxed max-w-2xl mx-auto mb-8">
                To make the internet safer for everyone by providing cutting-edge AI-powered phishing detection
                that stays one step ahead of cybercriminals.
              </p>
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(255,255,255,0.3)" }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-3.5 bg-white text-blue-600 font-semibold rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300"
              >
                Learn More
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
