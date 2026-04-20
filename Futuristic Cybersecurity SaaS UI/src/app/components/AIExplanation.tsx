import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Bot, User } from "lucide-react";

export default function AIExplanation() {
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([
    { role: "user", content: "Why is this email flagged as phishing?" }
  ]);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTyping(true);
      setTimeout(() => {
        setMessages([
          ...messages,
          {
            role: "ai",
            content: "This email exhibits multiple phishing indicators: 1) The sender domain doesn't match the claimed organization, 2) Contains urgent language designed to bypass critical thinking, 3) Requests sensitive credentials via an unverified link, 4) Has grammatical inconsistencies typical of phishing attempts."
          }
        ]);
        setTyping(false);
      }, 2000);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="py-20 bg-[#0B0F1A]">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-white mb-4">AI-Powered Explanations</h2>
          <p className="text-gray-400">Understand why content is flagged as malicious</p>
        </motion.div>

        <div className="max-w-3xl mx-auto">
          <div className="bg-[#111827]/50 backdrop-blur-xl rounded-3xl p-6 border border-white/10 shadow-[0_0_50px_rgba(168,85,247,0.2)] space-y-4">
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.3 }}
                className={`flex gap-4 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "ai" && (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0 shadow-[0_0_20px_rgba(168,85,247,0.5)]">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                )}
                <div
                  className={`max-w-[70%] px-6 py-4 rounded-2xl ${
                    msg.role === "user"
                      ? "bg-blue-500/20 border border-blue-500/30 text-blue-100"
                      : "bg-purple-500/10 border border-purple-500/30 text-purple-100"
                  }`}
                >
                  <p className="leading-relaxed">{msg.content}</p>
                </div>
                {msg.role === "user" && (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                    <User className="w-6 h-6 text-white" />
                  </div>
                )}
              </motion.div>
            ))}

            {typing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-4"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div className="bg-purple-500/10 border border-purple-500/30 px-6 py-4 rounded-2xl">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 bg-purple-400 rounded-full"
                        animate={{ y: [0, -8, 0] }}
                        transition={{
                          duration: 0.6,
                          repeat: Infinity,
                          delay: i * 0.2,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
