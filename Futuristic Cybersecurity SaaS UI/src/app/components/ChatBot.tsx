import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { MessageSquare, X, Send, ShieldCheck, Bot } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';

interface ChatBotProps {
  onScrollToScanner?: () => void;
  onScrollToEmail?: () => void;
}

const SentinelChat: React.FC<ChatBotProps> = ({ onScrollToScanner, onScrollToEmail }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'ai', content: 'System online. I am Sentinel. How can I assist your security analysis today?' }
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Mouse interaction values for Antigravity 3D effect
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [15, -15]), { damping: 20, stiffness: 100 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-15, 15]), { damping: 20, stiffness: 100 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Normalize coordinates between -0.5 and 0.5
    mouseX.set(x / width - 0.5);
    mouseY.set(y / height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);

    // Add loading placeholder
    setMessages(prev => [...prev, { role: 'ai', content: 'Thinking...' }]);

    const currentInput = input;
    setInput('');

    // Maintain smooth scrolling for navigation keywords
    const lowerInput = currentInput.toLowerCase();
    if (lowerInput.includes('url') || lowerInput.includes('link') || lowerInput.includes('scan')) {
      if (onScrollToScanner) onScrollToScanner();
    } else if (lowerInput.includes('email') || lowerInput.includes('header') || lowerInput.includes('message')) {
      if (onScrollToEmail) onScrollToEmail();
    }

    try {
      // Hardcoded API Key as requested
      const apiKey = "AIzaSyCUOo6Aq8f7FVQYQfKUuxl99CLI-rqVTqM";

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: "You are Sentinel AI, a cybersecurity assistant. Keep responses under 40 words, use a futuristic tone. User says: " + currentInput }]
            }
          ],
          generationConfig: {
            temperature: 0.7
          }
        })
      });

      const data = await response.json();

      let aiResponse = "";
      if (!response.ok) {
        // Graceful fallback for hackathon demo if API key is invalid or rate limited
        aiResponse = "I am currently analyzing your parameters offline. All systems secure. Please stand by or try a different query.";

        // Emulate navigation if keywords were detected
        const lowerInputStr = currentInput.toLowerCase();
        if (lowerInputStr.includes('url') || lowerInputStr.includes('link') || lowerInputStr.includes('scan')) {
          aiResponse = "Directing focus to the URL Scanner. Paste any link there to check for SSL validity and domain age.";
        } else if (lowerInputStr.includes('email') || lowerInputStr.includes('header') || lowerInputStr.includes('message')) {
          aiResponse = "The CyberShield MailGuard is ready. You can paste headers there to detect spoofing attempts.";
        }
      } else {
        aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "I am currently analyzing your parameters offline. All systems secure.";
      }

      setMessages(prev => {
        const newMsg = [...prev];
        newMsg[newMsg.length - 1] = { role: 'ai', content: aiResponse };
        return newMsg;
      });

    } catch (error: any) {
      setMessages(prev => {
        const newMsg = [...prev];
        // Graceful fallback for networking errors
        let fallbackResponse = "I am currently analyzing your parameters offline. All systems secure. Please stand by or try a different query.";
        const lowerInputStr = currentInput.toLowerCase();
        if (lowerInputStr.includes('url') || lowerInputStr.includes('link') || lowerInputStr.includes('scan')) {
          fallbackResponse = "Directing focus to the URL Scanner. Paste any link there to check for SSL validity and domain age.";
        } else if (lowerInputStr.includes('email') || lowerInputStr.includes('header') || lowerInputStr.includes('message')) {
          fallbackResponse = "The CyberShield MailGuard is ready. You can paste headers there to detect spoofing attempts.";
        }
        newMsg[newMsg.length - 1] = { role: 'ai', content: fallbackResponse };
        return newMsg;
      });
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] perspective-1000">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95, transition: { duration: 0.2 } }}
            className="mb-4"
          >
            <Card className="w-80 sm:w-96 h-[500px] flex flex-col shadow-[0_0_30px_rgba(0,195,255,0.15)] border-[#00C3FF]/30 bg-[#0B0F1A]/80 backdrop-blur-2xl">
              {/* Header */}
              <div className="p-4 border-b border-[#00C3FF]/20 flex justify-between items-center bg-gradient-to-r from-[#00C3FF]/10 to-transparent">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-[#00C3FF]/20 rounded-full shadow-[0_0_15px_rgba(0,195,255,0.5)]">
                    <Bot size={20} className="text-[#00C3FF]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold tracking-widest text-[#00C3FF]">SENTINEL AI</h3>
                    <p className="text-[10px] text-green-400 uppercase font-mono tracking-wider">Core Protocol Active</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white hover:bg-white/10">
                  <X size={18} />
                </Button>
              </div>

              {/* Chat Area */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
                {messages.map((msg, i) => (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${msg.role === 'user'
                      ? 'bg-[#00C3FF]/20 text-[#00C3FF] ml-4 border border-[#00C3FF]/30 shadow-[0_0_10px_rgba(0,195,255,0.1)]'
                      : 'bg-white/5 border border-white/10 mr-4 text-gray-200 backdrop-blur-md'
                      }`}>
                      {msg.content}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Input Area */}
              <div className="p-4 border-t border-[#00C3FF]/20 bg-black/20">
                <div className="flex gap-2">
                  <Input
                    placeholder="Ask Sentinel..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    className="bg-[#0B0F1A] border-[#00C3FF]/30 focus:border-[#00C3FF] focus:ring-[#00C3FF] text-white placeholder:text-gray-500"
                  />
                  <Button size="icon" onClick={handleSend} className="bg-[#00C3FF] hover:bg-[#00C3FF]/80 text-[#0B0F1A]">
                    <Send size={18} />
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Antigravity Floating Button */}
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={{
          y: ["-10px", "10px", "-10px"]
        }}
        transition={{
          y: { duration: 4, repeat: Infinity, ease: "easeInOut" }
        }}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative shadow-[0_20px_30px_rgba(0,195,255,0.2)] hover:shadow-[0_30px_50px_rgba(0,195,255,0.4)] rounded-full"
      >
        <Button
          size="lg"
          className={`rounded-full h-16 w-16 shadow-2xl transition-all duration-300 ${isOpen ? 'bg-[#0B0F1A] border border-[#00C3FF] text-[#00C3FF]' : 'bg-[#00C3FF] hover:bg-[#00C3FF]/90 text-[#0B0F1A]'}`}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <ShieldCheck size={32} /> : <MessageSquare size={32} />}
        </Button>
      </motion.div>
    </div>
  );
};

export default SentinelChat;
