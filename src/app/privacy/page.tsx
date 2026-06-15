"use client";

import React from "react";
import { useTranslation } from "react-i18next";

const PrivacyPolicy = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
            
      <main className="flex-1 pt-32 pb-20 container max-w-4xl">
        <div className="space-y-12">
          <header className="space-y-4">
            <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">{t("privacy.legalDoc")}</p>
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-foreground">
              {t("privacy.title")}
            </h1>
            <p className="text-sm text-muted-foreground">{t("privacy.lastUpdated")}</p>
          </header>
 
          <div className="prose prose-sm md:prose-base prose-invert max-w-none text-muted-foreground space-y-8">
            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">{t("privacy.sec1Title")}</h2>
              <p>
                {t("privacy.sec1Intro")}
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>{t("privacy.accountInfoLabel")}</strong>{t("privacy.accountInfoText")}</li>
                <li><strong>{t("privacy.paymentInfoLabel")}</strong>{t("privacy.paymentInfoText")}</li>
                <li><strong>{t("privacy.usageDataLabel")}</strong>{t("privacy.usageDataText")}</li>
                <li><strong>{t("privacy.techDataLabel")}</strong>{t("privacy.techDataText")}</li>
              </ul>
            </section>
 
            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">{t("privacy.sec2Title")}</h2>
              <p>{t("privacy.sec2Intro")}</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>{t("privacy.use1")}</li>
                <li>{t("privacy.use2")}</li>
                <li>{t("privacy.use3")}</li>
                <li>{t("privacy.use4")}</li>
                <li>{t("privacy.use5")}</li>
              </ul>
            </section>
 
            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">{t("privacy.sec3Title")}</h2>
              <p>
                {t("privacy.sec3Intro")}
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>{t("privacy.serviceProvidersLabel")}</strong>{t("privacy.serviceProvidersText")}</li>
                <li><strong>{t("privacy.legalReqLabel")}</strong>{t("privacy.legalReqText")}</li>
              </ul>
            </section>
 
            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">{t("privacy.sec4Title")}</h2>
              <p>
                {t("privacy.sec4Text")}
              </p>
            </section>
 
            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">{t("privacy.sec5Title")}</h2>
              <p>
                {t("privacy.sec5Text")}
              </p>
            </section>
 
            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">{t("privacy.sec6Title")}</h2>
              <p>
                {t("privacy.sec6Text")}
              </p>
            </section>
          </div>
        </div>
      </main>
 
          </div>
  );
};

export default PrivacyPolicy;
