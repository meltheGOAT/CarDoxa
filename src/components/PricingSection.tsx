import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const plans = [
  {
    name: "Basic",
    description: "Quick overview for any vehicle",
    price: 0,
    period: "free",
    features: [
      "Basic Vehicle Summary",
      "VIN Verification",
      "Model & Year Info",
      "Basic Title Check",
      "Limited to 1 Report/Month",
    ],
    featured: false,
    cta: "Get Free Report",
  },
  {
    name: "Single Report",
    description: "Perfect for checking one vehicle",
    price: 19.99,
    period: "one-time",
    features: [
      "1 Vehicle History Report",
      "Accident & Damage History",
      "Title Information",
      "Mileage Verification",
      "Ownership Records",
      "7-Day Access to Report",
    ],
    featured: false,
    cta: "Get Report",
  },
  {
    name: "Multi Check",
    description: "Best for serious car shoppers",
    price: 39.99,
    period: "one-time",
    features: [
      "5 Vehicle History Reports",
      "Everything in Single Report",
      "Recall Information",
      "Market Value Estimate",
      "Service History",
      "30-Day Access to Reports",
      "Priority Support",
    ],
    featured: true,
    cta: "Get 5 Reports",
  },
  {
    name: "Dealer Pro",
    description: "For dealerships & professionals",
    price: 99.99,
    period: "per month",
    features: [
      "Unlimited Reports",
      "Everything in Multi Check",
      "API Access",
      "Branded Report PDFs",
      "Team Management",
      "Dedicated Account Manager",
      "Custom Integrations",
    ],
    featured: false,
    cta: "Start Free Trial",
  },
];

const PricingSection = () => {
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation();
  const { ref: gridRef, isVisible: gridVisible } = useScrollAnimation();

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
              Pricing
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-foreground leading-[0.95] tracking-tighter mt-3 sm:mt-4">
              Transparent.
              <br />
              <span className="text-muted-foreground italic font-light">No surprises.</span>
            </h2>
          </div>
          <div className="flex items-end">
            <p className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed">
              Choose the plan that fits your needs. Every plan comes with our accuracy guarantee.
            </p>
          </div>
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 border-t border-l border-border"
        >
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative flex flex-col border-b border-r border-border p-6 sm:p-8 transition-all duration-500 ease-out ${
                plan.featured ? "bg-foreground text-background" : "bg-background hover:bg-card"
              } ${gridVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              {plan.featured && (
                <div className="absolute -top-px left-0 right-0 h-0.5 bg-background" />
              )}

              {plan.featured && (
                <>
                  <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-background" />
                  <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-background" />
                </>
              )}

              <div className="mb-6 sm:mb-8">
                <span className={`text-xs font-mono ${plan.featured ? "text-background/50" : "text-muted-foreground"}`}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className={`text-base sm:text-lg font-bold mt-2 ${plan.featured ? "text-background" : "text-foreground"}`}>
                  {plan.name}
                </h3>
                <p className={`text-[11px] sm:text-xs mt-1 ${plan.featured ? "text-background/60" : "text-muted-foreground"}`}>
                  {plan.description}
                </p>
              </div>

              <div className="mb-6 sm:mb-8">
                <span className={`text-4xl sm:text-5xl font-black tracking-tighter ${plan.featured ? "text-background" : "text-foreground"}`}>
                  ${plan.price}
                </span>
                <span className={`text-[10px] sm:text-xs ml-1 ${plan.featured ? "text-background/50" : "text-muted-foreground"}`}>
                  /{plan.period}
                </span>
              </div>

              <ul className="space-y-2.5 sm:space-y-3 flex-1 mb-6 sm:mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-2.5">
                    <Check className={`w-3 h-3 mt-0.5 flex-shrink-0 ${plan.featured ? "text-background/60" : "text-muted-foreground"}`} />
                    <span className={`text-[11px] sm:text-xs leading-relaxed ${plan.featured ? "text-background/80" : "text-muted-foreground"}`}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Button
                className={`w-full gap-2 text-[11px] sm:text-xs font-semibold tracking-wide uppercase transition-transform duration-200 hover:scale-[1.02] ${
                  plan.featured
                    ? "bg-background text-foreground hover:bg-background/90"
                    : ""
                }`}
                variant={plan.featured ? "default" : "outline"}
              >
                {plan.cta}
                <ArrowRight className="w-3 h-3" />
              </Button>
            </div>
          ))}
        </div>

        <p className="text-center text-[11px] sm:text-xs text-muted-foreground mt-8 sm:mt-12">
          All payments are secure and encrypted. 30-day money-back guarantee.
        </p>
      </div>
    </section>
  );
};

export default PricingSection;
