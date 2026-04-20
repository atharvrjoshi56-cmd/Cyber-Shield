import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Mail, Lock, User, Chrome } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiLogin, apiSignup } from "../services/api";

interface AuthModalsProps {
  isOpen: boolean;
  onClose: () => void;
  type: "login" | "signup";
}

export default function AuthModals({ isOpen, onClose, type: initialType }: AuthModalsProps) {
  const [type, setType] = useState<"login" | "signup">(initialType);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const fn = type === "login" ? apiLogin : apiSignup;
      const res = await fn(email, name || "User");
      login(res.user.email, res.user.name);
      onClose();
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-8 md:p-10 border border-white/50"
          >
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>

            <div className="text-center mb-8">
              <h3 className="text-3xl font-bold text-gray-900 mb-2">
                {type === "login" ? "Welcome Back" : "Create Account"}
              </h3>
              <p className="text-gray-500">
                {type === "login" ? "Security check required to continue." : "Start your 7-day free trial today."}
              </p>
            </div>

            <div className="space-y-4 mb-8">
              <button 
                onClick={() => login("demo@google.com", "Google User")}
                className="w-full flex items-center justify-center gap-3 py-3.5 border-2 border-gray-100 rounded-2xl font-semibold text-gray-700 hover:bg-gray-50 transition-all"
              >
                <Chrome className="w-5 h-5 text-red-500" />
                Continue with Google
              </button>
              
              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-gray-100"></div>
                <span className="flex-shrink mx-4 text-gray-400 text-xs uppercase font-bold tracking-widest">Or email</span>
                <div className="flex-grow border-t border-gray-100"></div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {type === "signup" && (
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Full Name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-12 pr-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:border-blue-500 transition-all outline-none"
                  />
                </div>
              )}
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input 
                  type="email" 
                  placeholder="Email Address"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:border-blue-500 transition-all outline-none"
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input 
                  type="password" 
                  placeholder="Password"
                  required
                  className="w-full pl-12 pr-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:border-blue-500 transition-all outline-none"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={loading}
                className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl shadow-xl hover:bg-gray-800 transition-all mt-4 disabled:opacity-60"
              >
                {loading ? "Please wait..." : type === "login" ? "Sign In" : "Create Account"}
              </motion.button>
              {error && <p className="text-red-500 text-sm text-center mt-2">{error}</p>}
            </form>

            <div className="mt-8 text-center text-sm text-gray-500">
              {type === "login" ? (
                <>
                  Don't have an account?{" "}
                  <button onClick={() => setType("signup")} className="text-blue-600 font-bold hover:underline">Sign Up</button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button onClick={() => setType("login")} className="text-blue-600 font-bold hover:underline">Sign In</button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
