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
            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-foreground leading-[0.9] tracking-tighter mb-6 sm:mb-8">
              Don't
              <br />
              buy
              <br />
              <span className="text-muted-foreground italic font-light">
                blind.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed mb-8 sm:mb-12">
              Run any VIN through 900+ databases instantly. Accidents, recalls,
              ownership — everything surfaces.
            </p>

            {/* Stats row */}
            <div className="flex gap-8 sm:gap-12">
              {[
                { value: "900+", label: "Databases" },
                { value: "50K+", label: "Users" },
                { value: "<3s", label: "Results" },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className={`transition-all duration-500 ease-out ${
                    leftVisible
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-4"
                  }`}
                  style={{ transitionDelay: `${400 + i * 150}ms` }}
                >
                  <div className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
                    {stat.value}
                  </div>
                  <div className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">
                    {stat.label}
                  </div>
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
