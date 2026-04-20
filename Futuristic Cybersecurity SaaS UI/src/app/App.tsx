import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import SpecializationBlocks from "./components/SpecializationBlocks";
import URLScanner from "./components/URLScanner";
import EmailAnalyzer from "./components/EmailAnalyzer";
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

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-white overflow-x-hidden selection:bg-blue-100 selection:text-blue-900">
        <Navbar />
        <Hero />
        
        <div id="features" className="scroll-mt-20">
          <SpecializationBlocks />
          <URLScanner />
          <EmailAnalyzer />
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
      </div>
    </AuthProvider>
  );
}