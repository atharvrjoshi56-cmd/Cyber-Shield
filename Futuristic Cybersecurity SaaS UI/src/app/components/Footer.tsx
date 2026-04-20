import { Shield, Github, Mail, Lock } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 py-12">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-gray-900 font-bold">CyberShield AI</h3>
              <p className="text-gray-600 text-sm">Protecting you from phishing threats</p>
            </div>
          </div>

          <div className="flex gap-6">
            <a href="#" className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors">
              <Github className="w-5 h-5" />
              <span>GitHub</span>
            </a>
            <a href="#" className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors">
              <Mail className="w-5 h-5" />
              <span>Contact</span>
            </a>
            <a href="#" className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors">
              <Lock className="w-5 h-5" />
              <span>Privacy</span>
            </a>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-200 text-center">
          <p className="text-gray-500 text-sm">
            © 2026 CyberShield AI. Built with AI-powered threat detection.
          </p>
        </div>
      </div>
    </footer>
  );
}
