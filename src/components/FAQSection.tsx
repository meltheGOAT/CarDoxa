"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const faqs = [
  {
    question: "Why should I check a VIN before buying an imported car in Africa?",
    answer: "Many vehicles sold in Africa are imported from the US, Europe, and Japan. These cars may have hidden histories including accidents, flood damage, salvage titles, or odometer rollbacks. A VIN check reveals the complete history before it reaches African shores, protecting you from costly surprises.",
  },
  {
    question: "What countries in Africa does CarDoxa cover?",
    answer: "CarDoxa serves car buyers across all African countries including Nigeria, Kenya, Ghana, South Africa, Tanzania, Uganda, Ethiopia, Cameroon, and more. Our reports cover vehicles imported from the US, Canada, Europe, Japan, Korea, and UAE—the most common import sources for African markets.",
  },
  {
    question: "How do I find the VIN on an imported vehicle?",
    answer: "The VIN is a unique 17-character code found on the dashboard (visible through the windshield), driver's side door jamb, or on import documents. For vehicles at auction or with dealers, always request the VIN before purchase and verify it matches the paperwork.",
  },
  {
    question: "What does your report reveal about US auction vehicles?",
    answer: "Our reports show complete auction history including photos from Copart, IAAI, and Manheim auctions. You'll see the condition grade, damage type (front-end, rear-end, flood, etc.), final bid price, and whether the vehicle was declared a total loss—critical information for African buyers.",
  },
  {
    question: "Can you detect odometer rollback on imported cars?",
    answer: "Yes! Odometer fraud is common with imported vehicles. Our reports track mileage readings from multiple checkpoints—service records, inspections, and sales—to flag any discrepancies or rollbacks before the car was shipped to Africa.",
  },
  {
    question: "What's the difference between salvage, rebuilt, and clean titles?",
    answer: "A clean title means no major damage. A salvage title indicates the vehicle was declared a total loss by insurance. A rebuilt title means a salvage vehicle was repaired and passed inspection. Many salvage/rebuilt vehicles are exported to Africa—our reports clearly identify title status.",
  },
  {
    question: "How quickly will I receive my report?",
    answer: "Most reports are generated instantly within 2-3 seconds. For vehicles from less common sources, it may take up to a few minutes. You'll receive an email notification when your comprehensive report is ready.",
  },
  {
    question: "Is CarDoxa different from free VIN decoders?",
    answer: "Absolutely. Free VIN decoders only show basic specs (make, model, year). CarDoxa pulls from 900+ databases to reveal accidents, title problems, auction history, theft records, recalls, and true mileage—the information that actually protects African car buyers from fraud.",
  },
];

const FAQSection = () => {
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation();
  const { ref: accordionRef, isVisible: accordionVisible } = useScrollAnimation();

  return (
    <section id="faq" className="py-16 sm:py-24 md:py-32 lg:py-40 px-4 sm:px-6 bg-background relative">
      {/* Grid lines */}
      <div className="absolute inset-0 pointer-events-none hidden sm:block">
        <div className="absolute top-0 left-1/4 w-px h-full bg-border/40" />
        <div className="absolute top-0 left-2/4 w-px h-full bg-border/40" />
        <div className="absolute top-0 left-3/4 w-px h-full bg-border/40" />
      </div>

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
              FAQ
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-foreground leading-[0.95] tracking-tighter mt-3 sm:mt-4 mb-4 sm:mb-6">
              Got
              <br />
              questions<span className="text-muted-foreground italic font-light">?</span>
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xs">
              Everything you need to know about our vehicle history reports.
            </p>
            <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-border">
              <p className="text-xs sm:text-sm text-muted-foreground">
                Still need help?{" "}
                <a href="#" className="text-foreground underline underline-offset-4 hover:no-underline font-medium">
                  Contact support
                </a>
              </p>
            </div>
          </div>

          {/* Right — accordion */}
          <div
            ref={accordionRef}
            className={`transition-all duration-700 ease-out delay-150 ${
              accordionVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <Accordion type="single" collapsible className="space-y-0">
              {faqs.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="border-b border-border first:border-t px-0"
                >
                  <AccordionTrigger className="text-left text-xs sm:text-sm font-medium py-4 sm:py-6 hover:no-underline gap-3 sm:gap-4 text-foreground">
                    <span className="flex items-start gap-3 sm:gap-4">
                      <span className="text-[10px] sm:text-xs font-mono text-muted-foreground mt-0.5 flex-shrink-0">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {faq.question}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-xs sm:text-sm leading-relaxed pb-4 sm:pb-6 pl-8 sm:pl-10">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
