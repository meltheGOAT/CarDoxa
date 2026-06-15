"use client";

import React from "react";
import { useTranslation } from "react-i18next";

const TermsOfService = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
            
      <main className="flex-1 pt-32 pb-20 container max-w-4xl">
        <div className="space-y-12">
          <header className="space-y-4">
            <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">{t("terms.legalDoc")}</p>
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-foreground">
              {t("terms.title")}
            </h1>
            <p className="text-sm text-muted-foreground">{t("terms.lastUpdated")}</p>
          </header>

          <div className="prose prose-sm md:prose-base prose-invert max-w-none text-muted-foreground space-y-8">
            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">{t("terms.sec1Title")}</h2>
              <p>
                {t("terms.sec1Text")}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">{t("terms.sec2Title")}</h2>
              <p>
                {t("terms.sec2Text")}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">{t("terms.sec3Title")}</h2>
              <p>
                {t("terms.sec3Text")}
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>{t("terms.sec3Bullets.bullet1")}</li>
                <li>{t("terms.sec3Bullets.bullet2")}</li>
                <li>{t("terms.sec3Bullets.bullet3")}</li>
                <li>{t("terms.sec3Bullets.bullet4")}</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">{t("terms.sec4Title")}</h2>
              <p>
                {t("terms.sec4Text")}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">{t("terms.sec5Title")}</h2>
              <p>
                {t("terms.sec5Text")}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">{t("terms.sec6Title")}</h2>
              <p>
                {t("terms.sec6Text")}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">{t("terms.sec7Title")}</h2>
              <p>
                {t("terms.sec7Text")}
              </p>
            </section>
          </div>
        </div>
      </main>

          </div>
  );
};

export default TermsOfService;
