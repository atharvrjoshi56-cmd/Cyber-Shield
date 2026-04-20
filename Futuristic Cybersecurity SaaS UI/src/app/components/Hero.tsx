import { motion } from "motion/react";
import { Shield, Lock, Brain, Sparkles, ArrowRight, Play } from "lucide-react";
import cyberShieldImg from "@/assets/cyber_shield_3d.png";

export default function Hero() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="home" className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#F8FAFC] via-[#F0F9FF] to-[#EFF6FF] pt-24 pb-12">
      {/* Enhanced Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-1/4 -left-1/4 w-[800px] h-[800px] bg-blue-400/10 rounded-full blur-[180px]" 
        />
        <motion.div 
          animate={{ scale: [1.2, 1, 1.2], rotate: [90, 0, 90] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-1/4 -right-1/4 w-[800px] h-[800px] bg-indigo-400/10 rounded-full blur-[180px]" 
        />
        
        <div className="absolute inset-0 opacity-[0.03]">
          <svg className="w-full h-full">
            <defs>
              <pattern id="hero-grid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgb(59,130,246)" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hero-grid)" />
          </svg>
        </div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-10"
          >
            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100/50 border border-blue-200/50 rounded-full text-blue-700 text-sm font-bold backdrop-blur-md"
              >
                <Sparkles className="w-4 h-4" />
                Next-Gen Phishing Intelligence
              </motion.div>
              <h1 className="text-6xl lg:text-7xl font-black leading-[1.1] tracking-tight text-gray-900">
                Detect Phishing <br />
                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Before It Strikes
                </span>
              </h1>
              <p className="text-gray-600 text-xl leading-relaxed max-w-xl">
                Advanced AI-powered security that scans URLs and emails in milliseconds. 
                Protect your team with enterprise-grade threat detection.
              </p>
            </div>

            <div className="flex flex-wrap gap-5">
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => scrollTo("scan")}
                className="px-10 py-5 bg-gray-900 text-white font-bold rounded-[2rem] shadow-2xl shadow-gray-900/20 hover:bg-gray-800 transition-all flex items-center gap-2"
              >
                Start Scanning
                <ArrowRight className="w-5 h-5" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: "white" }}
                whileTap={{ scale: 0.98 }}
                onClick={() => scrollTo("pricing")}
                className="px-10 py-5 bg-white/50 backdrop-blur-xl border-2 border-gray-100 text-gray-900 font-bold rounded-[2rem] hover:shadow-xl transition-all flex items-center gap-2"
              >
                Try Free Trial
                <Play className="w-4 h-4" />
              </motion.button>
            </div>

            <div className="flex items-center gap-8 pt-4 border-t border-gray-100">
              <div className="flex -space-x-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-12 h-12 rounded-full border-4 border-white bg-blue-100 flex items-center justify-center overflow-hidden">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i * 123}`} alt="User" />
                  </div>
                ))}
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Trusted by 10,000+ Teams</p>
                <div className="flex items-center gap-1 text-yellow-400">
                  <Sparkles className="w-3 h-3 fill-current" />
                  <Sparkles className="w-3 h-3 fill-current" />
                  <Sparkles className="w-3 h-3 fill-current" />
                  <Sparkles className="w-3 h-3 fill-current" />
                  <Sparkles className="w-3 h-3 fill-current" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Enlarged Right Side Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="relative h-[700px] flex items-center justify-center lg:translate-x-12"
          >
            <div className="relative w-full h-full flex items-center justify-center scale-110 lg:scale-125">
              {/* Massive Glow backdrop */}
              <div className="absolute inset-0 bg-blue-400/20 rounded-full blur-[120px] mix-blend-multiply"></div>
              
              <div className="relative z-10" style={{ perspective: "2000px" }}>
                <motion.div
                  animate={{
                    y: [0, -25, 0],
                    rotateX: [0, 5, 0],
                    rotateZ: [-2, 2, -2],
                  }}
                  transition={{
                    y: { duration: 5, repeat: Infinity, ease: "easeInOut" },
                    rotateX: { duration: 8, repeat: Infinity, ease: "easeInOut" },
                    rotateZ: { duration: 6, repeat: Infinity, ease: "easeInOut" },
                  }}
                  style={{ transformStyle: "preserve-3d" }}
                  className="relative drop-shadow-[0_50px_100px_rgba(59,130,246,0.2)]"
                >
                  <img
                    src={cyberShieldImg}
                    alt="CyberShield AI Shield"
                    className="w-[580px] h-[580px] object-contain drop-shadow-[0_0_120px_rgba(59,130,246,0.3)]"
                  />
                  {/* Floating Elements/Badges */}
                  <motion.div
                    animate={{ y: [0, 15, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                    className="absolute -top-10 -right-10 px-6 py-4 bg-white/80 backdrop-blur-2xl rounded-3xl border border-white/50 shadow-2xl"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                        <Lock className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Status</p>
                        <p className="text-sm font-black text-gray-900">Secured Area</p>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    animate={{ y: [0, -15, 0] }}
                    transition={{ duration: 5, repeat: Infinity, delay: 1 }}
                    className="absolute -bottom-5 -left-10 px-6 py-4 bg-white/80 backdrop-blur-2xl rounded-3xl border border-white/50 shadow-2xl"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                        <Brain className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Analysis</p>
                        <p className="text-sm font-black text-gray-900">99.9% Accuracy</p>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              </div>

              {/* Orbital Rings */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="absolute w-[650px] h-[650px] rounded-full border border-blue-400/10 pointer-events-none"
                style={{ borderStyle: "dashed" }}
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                className="absolute w-[800px] h-[800px] rounded-full border border-indigo-400/5 pointer-events-none"
                style={{ borderStyle: "dotted" }}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
