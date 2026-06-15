"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { pricingPlans, PricingPlan } from "@/data/pricingPlans";
import PricingCard from "@/components/PricingCard";
import AuthModal from "@/components/AuthModal";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useTranslation } from "react-i18next";

const PricingSection = () => {
  const { t } = useTranslation();
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation();
  const { ref: gridRef, isVisible: gridVisible } = useScrollAnimation();

  const handlePlanClick = (plan: PricingPlan) => {
    if (loading) return;
    
    if (!user) {
      setIsAuthModalOpen(true);
    } else {
      router.push("/dashboard/purchase");
    }
  };

  return (
    <section id="pricing" className="py-16 sm:py-24 md:py-32 lg:py-40 px-4 sm:px-6 bg-background relative">
      {/* Grid lines */}
      <div className="absolute inset-0 pointer-events-none hidden sm:block">
        <div className="absolute top-0 left-1/4 w-px h-full bg-border/40" />
        <div className="absolute top-0 left-2/4 w-px h-full bg-border/40" />
        <div className="absolute top-0 left-3/4 w-px h-full bg-border/40" />
      </div>

      <div className="container relative">
        <div
          ref={headerRef}
          className={`grid lg:grid-cols-2 gap-6 sm:gap-8 mb-12 sm:mb-16 md:mb-20 transition-all duration-700 ease-out ${
            headerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div>
            <span className="text-[11px] font-semibold tracking-widest uppercase text-muted-foreground">
              {t("pricing.title")}
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-foreground leading-[0.95] tracking-tighter mt-3 sm:mt-4">
              {t("pricing.headingMain")}
              <br />
              <span className="text-muted-foreground italic font-light">{t("pricing.headingItalic")}</span>
            </h2>
          </div>
          <div className="flex items-end">
            <p className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed">
              {t("pricing.subtext")}
            </p>
          </div>
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 border-t border-l border-border"
        >
          {pricingPlans.map((plan, index) => (
            <PricingCard 
              key={index} 
              plan={plan} 
              index={index} 
              isVisible={gridVisible} 
              onClick={handlePlanClick}
            />
          ))}
        </div>

        <p className="text-center text-[11px] sm:text-xs text-muted-foreground mt-8 sm:mt-12">
          {t("pricing.secureFooter")}
        </p>
      </div>

      <AuthModal 
        open={isAuthModalOpen} 
        onOpenChange={setIsAuthModalOpen} 
        defaultTab="login"
      />
    </section>
  );
};


export default PricingSection;
