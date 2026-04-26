"use client";

import { Shield, Clock, DollarSign, FileSearch, AlertTriangle, Car } from "lucide-react";
import { useScrollAnimation, useStaggerAnimation } from "@/hooks/useScrollAnimation";

const features = [
  {
    icon: Shield,
    title: "Avoid Expensive Mistakes",
    description: "Spot past damage, mileage clocking, or hidden issues early – and walk away from money pits.",
  },
  {
    icon: Clock,
    title: "Find the Right Car Faster",
    description: "Avoid pointless test drives by checking facts online and only inspecting worthy vehicles.",
  },
  {
    icon: DollarSign,
    title: "Know More, Pay Less",
    description: "Learn the car's story, know more than the seller expects, and negotiate a better price.",
  },
  {
    icon: FileSearch,
    title: "Full History Report",
    description: "Get comprehensive details including ownership, accidents, title status, and service records.",
  },
  {
    icon: AlertTriangle,
    title: "Recall Alerts",
    description: "Check if the vehicle has any open safety recalls that haven't been addressed yet.",
  },
  {
    icon: Car,
    title: "Specs & Equipment",
    description: "Verify the exact specifications, factory equipment, and optional features installed.",
  },
];

const FeaturesSection = () => {
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation();
  const { ref: gridRef, isVisible: gridVisible } = useScrollAnimation();

  return (
    <section id="features" className="py-16 sm:py-24 md:py-32 lg:py-40 px-4 sm:px-6 bg-background relative">
      {/* Vertical grid lines */}
      <div className="absolute inset-0 pointer-events-none hidden sm:block">
        <div className="absolute top-0 left-1/4 w-px h-full bg-border/40" />
        <div className="absolute top-0 left-2/4 w-px h-full bg-border/40" />
        <div className="absolute top-0 left-3/4 w-px h-full bg-border/40" />
      </div>

      <div className="container relative">
        {/* Section header */}
        <div
          ref={headerRef}
          className={`grid lg:grid-cols-2 gap-6 sm:gap-8 mb-12 sm:mb-16 md:mb-20 transition-all duration-700 ease-out ${
            headerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div>
            <span className="text-[11px] font-semibold tracking-widest uppercase text-muted-foreground">
              Why Choose Us
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-foreground leading-[0.95] tracking-tighter mt-3 sm:mt-4">
              Why smart
              <br />
              buyers start
              <br />
              <span className="text-muted-foreground italic font-light">here.</span>
            </h2>
          </div>
          <div className="flex items-end">
            <p className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed">
              A vehicle history report is your first line of defense.
              Know what you're buying before you spend a dime.
            </p>
          </div>
        </div>

        {/* Feature cards */}
        <div
          ref={gridRef}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-border"
        >
          {features.map((feature, index) => (
            <div
              key={index}
              className={`group border-b border-r border-border p-6 sm:p-8 md:p-10 relative hover:bg-card transition-all duration-500 ease-out ${
                gridVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
              }`}
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              {/* Corner accent on hover */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="flex items-start justify-between mb-4 sm:mb-6">
                <feature.icon className="w-5 h-5 text-foreground transition-transform duration-300 group-hover:scale-110" strokeWidth={1.5} />
                <span className="text-xs font-mono text-muted-foreground">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-semibold text-foreground mb-2 sm:mb-3">{feature.title}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
