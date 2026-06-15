"use client";

import React from "react";
import CompareTool from "@/components/CompareTool";
import { useTranslation } from "react-i18next";

export default function ComparePage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background grid lines */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-px h-full bg-border/30" />
        <div className="absolute top-0 left-2/4 w-px h-full bg-border/30 hidden sm:block" />
        <div className="absolute top-0 left-3/4 w-px h-full bg-border/30" />
      </div>

      <div className="container relative z-10 pt-28 sm:pt-32 pb-16 px-4 sm:px-6">
        {/* Page Header */}
        <div className="max-w-3xl mx-auto text-center mb-10 sm:mb-14">
          <div className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-[0.3em] mb-4">
            {t("compare.title")}
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tighter leading-[0.9] mb-4">
            {t("compare.vin")}
            <br />
            <span className="text-muted-foreground italic font-light">
              {t("compare.battle")}
            </span>
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto leading-relaxed">
            {t("compare.subtitle")}
          </p>
        </div>

        <React.Suspense fallback={<div className="h-48 animate-pulse bg-muted/20" />}>
          <CompareTool />
        </React.Suspense>
      </div>
    </div>
  );
}
