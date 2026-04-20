import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Shield, Menu, X, User, ChevronDown, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthModals from "./AuthModals";

const navLinks = [
  { id: "nav-home", label: "Home", href: "#home" },
  { id: "nav-features", label: "Features", href: "#features" },
  { id: "nav-pricing", label: "Pricing", href: "#pricing" },
  { id: "nav-contact", label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [authModal, setAuthModal] = useState<{ open: boolean; type: "login" | "signup" }>({ open: false, type: "login" });
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, logout, isLoggedIn } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      const sections = ["home", "features", "pricing", "contact"];
      for (const section of sections.reverse()) {
        const el = document.getElementById(section);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 120) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (href: string) => {
    const id = href.replace("#", "");
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled || mobileOpen
            ? "bg-white/80 backdrop-blur-2xl shadow-[0_4px_30px_rgba(0,0,0,0.05)] border-b border-gray-100"
            : "bg-transparent"
        }`}
      >
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between h-16 md:h-20">
            <motion.a
              href="#home"
              onClick={(e) => { e.preventDefault(); scrollTo("#home"); }}
              className="flex items-center gap-3 group"
            >
              <div className="p-2 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl shadow-lg ring-4 ring-blue-500/10">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-black text-gray-900 tracking-tight italic">CyberShield<span className="text-blue-600">.AI</span></span>
            </motion.a>

            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive = activeSection === link.href.replace("#", "");
                return (
                  <button
                    key={link.id}
                    onClick={() => scrollTo(link.href)}
                    className={`relative px-5 py-2 text-sm font-semibold transition-all duration-300 ${
                      isActive ? "text-blue-600" : "text-gray-500 hover:text-gray-900"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeNav"
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-1 bg-blue-600 rounded-full"
                      />
                    )}
                    {link.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden md:flex items-center gap-4">
              {isLoggedIn ? (
                <div className="relative">
                  <motion.button
                    onClick={() => setProfileOpen(!profileOpen)}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-3 px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-full hover:bg-gray-100 transition-all"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs uppercase">
                      {user?.name[0]}
                    </div>
                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${profileOpen ? "rotate-180" : ""}`} />
                  </motion.button>
                  
                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-3 w-56 bg-white rounded-3xl shadow-2xl border border-gray-100 p-2"
                      >
                        <div className="px-4 py-3 border-b border-gray-50 mb-1">
                          <p className="text-sm font-bold text-gray-900">{user?.name}</p>
                          <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                          <div className="mt-2 inline-flex items-center px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-full">{user?.plan} Plan</div>
                        </div>
                        <button 
                          onClick={() => { logout(); setProfileOpen(false); }}
                          className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 font-bold hover:bg-red-50 rounded-2xl transition-all"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <button 
                    onClick={() => setAuthModal({ open: true, type: "login" })}
                    className="text-sm font-bold text-gray-700 hover:text-blue-600 px-4 transition-colors"
                  >
                    Sign In
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setAuthModal({ open: true, type: "signup" })}
                    className="px-6 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-2xl hover:bg-gray-800 transition-all"
                  >
                    Get Started
                  </motion.button>
                </>
              )}
            </div>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-xl text-gray-700 bg-gray-50"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.button>
          </div>
        </div>
      </motion.nav>

      <AuthModals 
        isOpen={authModal.open} 
        onClose={() => setAuthModal({ ...authModal, open: false })} 
        type={authModal.type} 
      />
    </>
  );
}
