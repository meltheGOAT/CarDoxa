"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <p className="text-[10px] font-mono text-muted-foreground tracking-[0.3em] uppercase mb-6">
          {t("notFound.title")}
        </p>
        <h1 className="text-8xl font-black tracking-tighter text-foreground leading-none mb-4">
          404
        </h1>
        <div className="w-16 h-[2px] bg-foreground mx-auto mb-6" />
        <p className="text-sm text-muted-foreground leading-relaxed mb-10">
          {t("notFound.description")}
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-8 py-4 bg-foreground text-background text-[10px] font-black uppercase tracking-[0.2em] hover:opacity-90 transition-opacity"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t("notFound.backToHome", "Back to Home")}
        </Link>
      </div>
    </div>
  );
}
