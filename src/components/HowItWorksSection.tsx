"use client";

import { Search, FileText, CheckCircle } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const steps = [
  {
    icon: Search,
    number: "01",
    title: "Enter Your VIN",
    description: "Find the 17-character VIN on the dashboard or door frame and enter it in our search.",
  },
  {
    icon: FileText,
    number: "02",
    title: "We Scan Databases",
    description: "Our system checks multiple data sources including government records and insurance databases.",
  },
  {
    icon: CheckCircle,
    number: "03",
    title: "Get Your Report",
    description: "Receive a comprehensive report with the vehicle's complete history in seconds.",
  },
];

const HowItWorksSection = () => {
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation();
  const { ref: stepsRef, isVisible: stepsVisible } = useScrollAnimation();

  return (
    <section id="how-it-works" className="py-16 sm:py-24 md:py-32 lg:py-40 px-4 sm:px-6 bg-card relative overflow-hidden">
      <div className="container relative">
        <div className="grid lg:grid-cols-[1fr,2fr] gap-10 sm:gap-12 lg:gap-24">
          {/* Left — header */}
          <div
            ref={headerRef}
            className={`transition-all duration-700 ease-out ${
              headerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <span className="text-[11px] font-semibold tracking-widest uppercase text-muted-foreground">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-foreground leading-[0.95] tracking-tighter mt-3 sm:mt-4 mb-4 sm:mb-6">
              Three
              <br />
              steps to
              <br />
              <span className="text-muted-foreground italic font-light">clarity.</span>
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xs">
              From VIN to full report in under 3 seconds. No fluff, no waiting.
            </p>
          </div>

          {/* Right — steps */}
          <div ref={stepsRef} className="space-y-0 border-t border-border">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`group grid grid-cols-[auto,1fr] gap-4 sm:gap-8 md:gap-12 py-8 sm:py-10 border-b border-border items-start transition-all duration-600 ease-out ${
                  stepsVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"
                }`}
                style={{ transitionDelay: `${index * 150}ms` }}
              >
                <div className="relative">
                  <span className="text-5xl sm:text-6xl md:text-7xl font-black text-foreground/[0.07] leading-none tracking-tighter">
                    {step.number}
                  </span>
                  <step.icon className="w-4 sm:w-5 h-4 sm:h-5 text-foreground absolute bottom-0 left-0 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1 sm:mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-md">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
