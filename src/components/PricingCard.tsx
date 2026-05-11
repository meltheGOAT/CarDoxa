import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pricingPlans, PricingPlan } from "@/data/pricingPlans";
import { cn } from "@/lib/utils";

interface PricingCardProps {
  plan: PricingPlan;
  index: number;
  isVisible?: boolean;
  onClick?: (plan: PricingPlan) => void;
}

const PricingCard = ({ plan, index, isVisible = true, onClick }: PricingCardProps) => {
  return (
    <div
      className={cn(
        "relative flex flex-col border-b border-r border-border p-6 sm:p-8 transition-all duration-500 ease-out",
        plan.featured ? "bg-foreground text-background" : "bg-background hover:bg-card",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      )}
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
        <span className={cn(
          "text-xs font-mono",
          plan.featured ? "text-background/50" : "text-muted-foreground"
        )}>
          {String(index + 1).padStart(2, "0")}
        </span>
        <h3 className={cn(
          "text-base sm:text-lg font-bold mt-2",
          plan.featured ? "text-background" : "text-foreground"
        )}>
          {plan.name}
        </h3>
        <p className={cn(
          "text-[11px] sm:text-xs mt-1",
          plan.featured ? "text-background/60" : "text-muted-foreground"
        )}>
          {plan.description}
        </p>
      </div>

      <div className="mb-6 sm:mb-8">
        <span className={cn(
          typeof plan.price === 'string' ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl",
          "font-black tracking-tighter",
          plan.featured ? "text-background" : "text-foreground"
        )}>
          {typeof plan.price === 'number' ? `₦${plan.price.toLocaleString()}` : plan.price}
        </span>
        {typeof plan.price === 'number' && (
          <span className={cn(
            "text-[10px] sm:text-xs ml-1",
            plan.featured ? "text-background/50" : "text-muted-foreground"
          )}>
            /{plan.period}
          </span>
        )}
      </div>

      <ul className="space-y-2.5 sm:space-y-3 flex-1 mb-6 sm:mb-8">
        {plan.features.map((feature, featureIndex) => (
          <li key={featureIndex} className="flex items-start gap-2.5">
            <Check className={cn(
              "w-3 h-3 mt-0.5 flex-shrink-0",
              plan.featured ? "text-background/60" : "text-muted-foreground"
            )} />
            <span className={cn(
              "text-[11px] sm:text-xs leading-relaxed",
              plan.featured ? "text-background/80" : "text-muted-foreground"
            )}>
              {feature}
            </span>
          </li>
        ))}
      </ul>

      <Button
        onClick={() => onClick?.(plan)}
        className={cn(
          "w-full gap-2 text-[11px] sm:text-xs font-semibold tracking-wide uppercase transition-transform duration-200 hover:scale-[1.02]",
          plan.featured ? "bg-background text-foreground hover:bg-background/90" : ""
        )}
        variant={plan.featured ? "default" : "outline"}
      >
        {plan.cta}
        <ArrowRight className="w-3 h-3" />
      </Button>
    </div>
  );
};


export default PricingCard;
