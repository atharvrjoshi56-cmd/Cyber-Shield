import { useState } from "react";
import { motion } from "motion/react";
import { Mail, Link, Lock, Eye, Shield, AlertTriangle } from "lucide-react";

const tips = [
  {
    icon: Mail,
    title: "Check Sender",
    tip: "Always verify the sender's email address matches the official domain"
  },
  {
    icon: Link,
    title: "Hover Links",
    tip: "Hover over links to preview the actual URL before clicking"
  },
  {
    icon: Lock,
    title: "Look for HTTPS",
    tip: "Ensure websites use HTTPS encryption, especially for logins"
  },
  {
    icon: Eye,
    title: "Spot Urgency",
    tip: "Be suspicious of messages creating false urgency or fear"
  },
  {
    icon: Shield,
    title: "Enable 2FA",
    tip: "Use two-factor authentication for added account security"
  },
  {
    icon: AlertTriangle,
    title: "Report Suspicious",
    tip: "Report phishing attempts to IT and relevant authorities"
  }
];

export default function Awareness() {
  const [flipped, setFlipped] = useState<number | null>(null);

  return (
    <section className="py-20 bg-gradient-to-b from-[#111827] to-[#0B0F1A]">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-white mb-4">Security Awareness</h2>
          <p className="text-gray-400">Essential phishing prevention tips</p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {tips.map((tip, i) => {
            const Icon = tip.icon;
            const isFlipped = flipped === i;

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="h-48 cursor-pointer perspective-1000"
                onClick={() => setFlipped(isFlipped ? null : i)}
              >
                <motion.div
                  className="relative w-full h-full"
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.6 }}
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div
                    className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-[0_0_30px_rgba(59,130,246,0.2)] flex flex-col items-center justify-center"
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    <div className="p-4 bg-blue-500/20 rounded-2xl mb-4">
                      <Icon className="w-12 h-12 text-blue-400" />
                    </div>
                    <h3 className="text-xl font-bold text-white">{tip.title}</h3>
                  </div>

                  <div
                    className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-xl rounded-2xl p-6 border border-purple-400/30 shadow-[0_0_30px_rgba(168,85,247,0.3)] flex items-center justify-center"
                    style={{
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)"
                    }}
                  >
                    <p className="text-purple-100 text-center leading-relaxed">{tip.tip}</p>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
