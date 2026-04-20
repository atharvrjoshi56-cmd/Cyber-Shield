import { motion } from "motion/react";
import { Upload, Search, Brain, Target, Bell, ArrowRight } from "lucide-react";

const steps = [
  { icon: Upload, label: "Input", description: "Submit URL or email" },
  { icon: Search, label: "Extract", description: "Analyze features" },
  { icon: Brain, label: "AI Model", description: "Process with ML" },
  { icon: Target, label: "Risk Score", description: "Calculate threat level" },
  { icon: Bell, label: "Alert", description: "Notify & block" }
];

export default function HowItWorks() {
  return (
    <section className="py-20 bg-[#0B0F1A] relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/10 rounded-full blur-[150px]"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-white mb-4">How It Works</h2>
          <p className="text-gray-400">Our AI-powered detection pipeline</p>
        </motion.div>

        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap justify-center items-center gap-4">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={i} className="flex items-center">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.2 }}
                    whileHover={{ scale: 1.1, y: -10 }}
                    className="relative group"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all"></div>
                    <div className="relative bg-[#111827]/80 backdrop-blur-xl rounded-2xl p-6 border border-white/10 w-40 h-40 flex flex-col items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.2)] group-hover:shadow-[0_0_50px_rgba(59,130,246,0.4)] transition-all">
                      <div className="mb-3 p-3 bg-blue-500/20 rounded-xl">
                        <Icon className="w-8 h-8 text-blue-400" />
                      </div>
                      <h3 className="text-white font-semibold mb-1">{step.label}</h3>
                      <p className="text-gray-400 text-xs text-center">{step.description}</p>
                    </div>
                  </motion.div>

                  {i < steps.length - 1 && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.2 + 0.1 }}
                      className="mx-2"
                    >
                      <ArrowRight className="w-6 h-6 text-blue-400/50" />
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
