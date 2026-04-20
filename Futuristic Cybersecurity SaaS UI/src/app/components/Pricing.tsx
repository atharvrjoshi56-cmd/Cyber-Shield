import { motion } from "motion/react";
import { Check, Shield, Zap, Rocket, Building2 } from "lucide-react";
import { useAuth, Plan } from "../context/AuthContext";

const tiers = [
  {
    name: "Free",
    price: "0",
    description: "Essential protection for individual users.",
    features: [
      "5 scans per day",
      "Basic URL analysis",
      "Community support",
      "Standard detection speed"
    ],
    cta: "Get Started",
    icon: Shield,
    accent: "blue"
  },
  {
    name: "Pro",
    price: "29",
    description: "Advanced AI threat detection for professionals.",
    features: [
      "50 scans per day",
      "Real-time alerts",
      "Deep link inspection",
      "Priority email support",
      "7-day Free Trial"
    ],
    cta: "Start Free Trial",
    icon: Zap,
    accent: "indigo",
    popular: true
  },
  {
    name: "Enterprise",
    price: "199",
    description: "Full-scale security intelligence for teams.",
    features: [
      "Unlimited scans",
      "Bulk API access",
      "Dedicated account manager",
      "Advanced compliance tools",
      "Custom analytics dashboard"
    ],
    cta: "Contact Sales",
    icon: Building2,
    accent: "purple"
  }
];

export default function Pricing() {
  const { upgradePlan, user } = useAuth();

  const handleSelect = (plan: string) => {
    if (plan === "Enterprise") {
        document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
        return;
    }
    upgradePlan(plan as Plan);
    // Ideally redirect to dashboard or show success
  };

  return (
    <section id="pricing" className="py-24 relative overflow-hidden bg-white">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-blue-50/50 to-transparent pointer-events-none" />
      
      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-200/50 rounded-full text-indigo-600 text-sm font-medium mb-6">
            <Rocket className="w-4 h-4" />
            Simple Transparent Pricing
          </div>
          <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            Choose Your Protection Level
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Scale your phishing defense with plans tailored to your needs. No hidden fees, cancel anytime.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {tiers.map((tier, i) => {
            const Icon = tier.icon;
            const isCurrent = user?.plan === tier.name;

            return (
              <motion.div
                key={tier.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative flex flex-col p-8 rounded-3xl transition-all duration-500 bg-white border ${
                  tier.popular 
                    ? "border-indigo-500 shadow-[0_20px_50px_rgba(79,70,229,0.15)] ring-2 ring-indigo-500/20 scale-105 z-10" 
                    : "border-gray-200 shadow-xl shadow-gray-200/20"
                }`}
              >
                {tier.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-indigo-600 text-white text-xs font-bold rounded-full uppercase tracking-wider">
                    Most Popular
                  </div>
                )}

                <div className="mb-8">
                  <div className={`inline-flex p-3 rounded-2xl bg-${tier.accent}-50 text-${tier.accent}-600 mb-4`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{tier.name}</h3>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-4xl font-bold text-gray-900">${tier.price}</span>
                    <span className="text-gray-500">/mo</span>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed">{tier.description}</p>
                </div>

                <ul className="space-y-4 mb-8 flex-1">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-gray-600 text-sm">
                      <div className={`mt-0.5 p-0.5 rounded-full bg-${tier.accent}-100 text-${tier.accent}-600`}>
                        <Check className="w-3 h-3" />
                      </div>
                      {feature}
                    </li>
                  ))}
                </ul>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelect(tier.name)}
                  disabled={isCurrent}
                  className={`w-full py-4 rounded-2xl font-semibold transition-all duration-300 ${
                    isCurrent
                      ? "bg-gray-100 text-gray-400 cursor-default"
                      : tier.popular
                      ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-600/30"
                      : "bg-gray-900 text-white hover:bg-gray-800"
                  }`}
                >
                  {isCurrent ? "Current Plan" : tier.cta}
                </motion.button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
