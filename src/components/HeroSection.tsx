"use client";

import { Button } from "@/components/ui/button";
import { Search, Loader2, ArrowRight } from "lucide-react";
import VinSearchCard from "./VinSearchCard";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const HeroSection = () => {
  const { ref: leftRef, isVisible: leftVisible } = useScrollAnimation({
    threshold: 0.2,
  });
  const { ref: rightRef, isVisible: rightVisible } = useScrollAnimation({
    threshold: 0.2,
  });

  return (
    <section className="min-h-screen flex items-center px-4 sm:px-6 bg-background relative overflow-hidden pt-20 md:pt-24 lg:pt-0">
      {/* Animated grid lines */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-px h-full bg-border/40" />
        <div className="absolute top-0 left-2/4 w-px h-full bg-border/40 hidden sm:block" />
        <div className="absolute top-0 left-3/4 w-px h-full bg-border/40" />
        <div className="absolute top-1/3 left-0 w-full h-px bg-border/40" />
        <div className="absolute top-2/3 left-0 w-full h-px bg-border/40" />
      </div>

      {/* Large decorative text */}
      <div className="absolute -right-8 top-1/2 -translate-y-1/2 pointer-events-none select-none hidden lg:block">
        <span className="text-[20rem] font-black text-foreground/[0.02] leading-none tracking-tighter">
          CARDOXA
        </span>
      </div>

      <div className="container relative z-10">
        <div className="grid lg:grid-cols-2 gap-10 sm:gap-12 lg:gap-20 items-center">
          {/* Left — Content */}
          <div
            ref={leftRef}
            className={`transition-all duration-700 ease-out ${
              leftVisible
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-8"
            }`}
          >
            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-foreground leading-[0.9] tracking-tighter mb-3 sm:mb-4">
              Don't
              <br />
              buy
              <br />
              <span className="text-muted-foreground italic font-light">
                blind.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed mb-4 sm:mb-6">
              Too many car buyers in Nigeria unknowingly purchase accidented,
              tampered, or rolled-back vehicles. CarDoxa helps you uncover
              hidden history before you pay.
            </p>

            {/* Stats row */}
            <div className="flex flex-wrap gap-2 sm:gap-3 mt-4">
              {[
                { value: "US & CA", label: "Vehicle Data" },
                { value: "Official", label: "Auction Records" },
                // { value: "Instant", label: "Report Delivery" },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className={`transition-all duration-500 ease-out flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-foreground/5 border border-border/50 rounded-full ${
                    leftVisible
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-4"
                  }`}
                  style={{ transitionDelay: `${400 + i * 150}ms` }}
                >
                  <span className="text-sm font-bold text-foreground">
                    {stat.value}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-border flex-shrink-0" />
                  <span className="text-xs font-medium text-muted-foreground">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right — VIN Input Card */}
          <div
            ref={rightRef}
            className={`transition-all duration-700 ease-out delay-200 ${
              rightVisible
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-8"
            }`}
          >
            <VinSearchCard />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
