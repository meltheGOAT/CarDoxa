"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useTranslation } from "react-i18next";

const FAQSection = () => {
  const { t } = useTranslation();
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation();
  const { ref: accordionRef, isVisible: accordionVisible } = useScrollAnimation();

  const faqItems = t("faq.items", { returnObjects: true }) as Array<{
    question: string;
    answer: string;
  }>;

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
              {t("faq.title")}
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-foreground leading-[0.95] tracking-tighter mt-3 sm:mt-4 mb-4 sm:mb-6">
              {t("faq.got")}
              <br />
              {t("faq.questions")}<span className="text-muted-foreground italic font-light">?</span>
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xs">
              {t("faq.subtext")}
            </p>
            <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-border">
              <p className="text-xs sm:text-sm text-muted-foreground">
                {t("faq.stillNeedHelp")}{" "}
                <a href="#" className="text-foreground underline underline-offset-4 hover:no-underline font-medium">
                  {t("faq.contactSupport")}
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
              {Array.isArray(faqItems) && faqItems.map((faq, index) => (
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
