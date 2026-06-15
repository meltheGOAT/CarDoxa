"use client";

import { Quote } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useTranslation } from "react-i18next";

const TestimonialsSection = () => {
  const { t } = useTranslation();
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation();
  const { ref: gridRef, isVisible: gridVisible } = useScrollAnimation();

  const testimonialItems = t("testimonials.items", { returnObjects: true }) as Array<{
    name: string;
    location: string;
    avatar: string;
    text: string;
  }>;

  return (
    <section className="py-16 sm:py-24 md:py-32 lg:py-40 px-4 sm:px-6 bg-card relative overflow-hidden">
      <div className="container relative">
        <div
          ref={headerRef}
          className={`grid lg:grid-cols-2 gap-6 sm:gap-8 mb-12 sm:mb-16 md:mb-20 transition-all duration-700 ease-out ${
            headerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div>
            <span className="text-[11px] font-semibold tracking-widest uppercase text-muted-foreground">
              {t("testimonials.title")}
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-foreground leading-[0.95] tracking-tighter mt-3 sm:mt-4">
              {t("testimonials.headingMain")}
              <br />
              {t("testimonials.headingSub")}
              <br />
              <span className="text-muted-foreground italic font-light">{t("testimonials.headingItalic")}</span>
            </h2>
          </div>
          <div className="flex items-end">
            <p className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed">
              {t("testimonials.subtext")}
            </p>
          </div>
        </div>

        <div
          ref={gridRef}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-border"
        >
          {Array.isArray(testimonialItems) && testimonialItems.map((testimonial, index) => (
            <div
              key={index}
              className={`group border-b border-r border-border p-6 sm:p-8 md:p-10 hover:bg-background transition-all duration-500 ease-out relative ${
                gridVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
              }`}
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              <Quote className="w-4 h-4 text-foreground/10 mb-4 sm:mb-6 transition-transform duration-300 group-hover:scale-110" strokeWidth={1.5} />
              <p className="text-xs sm:text-sm text-foreground leading-relaxed mb-6 sm:mb-8">
                &quot;{testimonial.text}&quot;
              </p>
              <div className="flex items-center gap-3 pt-4 sm:pt-6 border-t border-border">
                <div className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-foreground text-background font-semibold text-[9px] sm:text-[10px] tracking-wider">
                  {testimonial.avatar}
                </div>
                <div>
                  <p className="font-medium text-foreground text-xs sm:text-sm">{testimonial.name}</p>
                  <p className="text-muted-foreground text-[10px] sm:text-xs">{testimonial.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;

