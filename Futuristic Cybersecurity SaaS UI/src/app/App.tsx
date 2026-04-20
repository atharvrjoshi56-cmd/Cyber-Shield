import { useRef } from "react";
import { AuthProvider } from "./context/AuthContext";
import { ScanProvider } from "./context/ScanContext";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import SpecializationBlocks from "./components/SpecializationBlocks";
import ScannerTabs from "./components/ScannerTabs";
import AIExplanation from "./components/AIExplanation";
import RiskVisualization from "./components/RiskVisualization";
import FeatureExtraction from "./components/FeatureExtraction";
import Dashboard from "./components/Dashboard";
import HowItWorks from "./components/HowItWorks";
import Awareness from "./components/Awareness";
import Roadmap from "./components/Roadmap";
import Pricing from "./components/Pricing";
import About from "./components/About";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import ChatBot from "./components/ChatBot";

export default function App() {
  const scannerRef = useRef<HTMLDivElement>(null);

  const scrollToScanner = () => {
    scannerRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <AuthProvider>
    <ScanProvider>
      <div className="min-h-screen bg-white overflow-x-hidden selection:bg-blue-100 selection:text-blue-900">
        <Navbar />
        <Hero />
        
        <div id="features" className="scroll-mt-20">
          <SpecializationBlocks />
          <div ref={scannerRef}>
            <ScannerTabs />
          </div>
          <AIExplanation />
          <RiskVisualization />
          <FeatureExtraction />
        </div>

        <div className="scroll-mt-20">
          <Dashboard />
        </div>

        <div className="scroll-mt-20">
          <HowItWorks />
        </div>

        <div className="scroll-mt-20">
          <Pricing />
        </div>

        <div className="scroll-mt-20">
          <About />
          <Awareness />
          <Roadmap />
          <Contact />
        </div>

        <Footer />
        <ChatBot onScrollToScanner={scrollToScanner} onScrollToEmail={scrollToScanner} />
      </div>
    </ScanProvider>
    </AuthProvider>
  );
}