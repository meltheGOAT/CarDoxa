"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Loader2, ArrowRight } from "lucide-react";
import { useVinDecoder } from "@/hooks/useVinDecoder";
import VinResultModal from "./VinResultModal";
import AuthModal from "./AuthModal";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useTranslation } from "react-i18next";

interface VinSearchCardProps {
  className?: string;
  title?: string;
}

const VinSearchCard = ({ className, title }: VinSearchCardProps) => {
  const { t } = useTranslation();
  const {
    vin,
    setVin,
    isDecoding,
    decodedInfo,
    allResults,
    recalls,
    isModalOpen,
    setIsModalOpen,
    error,
    handleDecode,
    clearVinPreview,
    reportHtml,
    fetchFullReport,
  } = useVinDecoder();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const displayTitle = title || t("vinSearch.title");

  return (
    <div className={cn("relative", className)}>
      <div className="border border-border bg-card p-4 sm:p-8 md:p-10 relative shadow-sm">

        {/* Corner accents */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-foreground" />
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-foreground" />
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-foreground" />
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-foreground" />

        <div className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-6">
          {displayTitle}
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-muted-foreground mb-2 block font-medium">
              {t("vinSearch.label")}
            </label>
            <Input
              id="vin-search-input"
              type="text"
              placeholder={t("vinSearch.placeholder")}
              value={vin}
              onChange={(e) => setVin(e.target.value)}
              className="h-12 sm:h-14 font-mono text-base sm:text-lg tracking-[0.2em] sm:tracking-[0.3em] uppercase bg-background border-border text-center focus-visible:ring-foreground"
              maxLength={17}
              aria-label={t("vinSearch.placeholder")}
            />
            <div className="flex justify-between mt-2 text-[10px] text-muted-foreground px-1">
              <span>{error && <span className="text-foreground font-medium">{error}</span>}</span>
              <span className="font-mono">{vin.length}/17</span>
            </div>
          </div>

          <Button
            id="vin-search-button"
            className="w-full h-12 sm:h-14 gap-3 text-xs sm:text-sm font-semibold tracking-wide uppercase group bg-foreground text-background hover:bg-foreground/90 rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-transform active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
            onClick={handleDecode}
            disabled={isDecoding || vin.length !== 17}
            aria-label={t("vinSearch.runCheck")}
          >
            {isDecoding ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {t("vinSearch.scanning")}
              </>
            ) : (
              <>
                {t("vinSearch.runCheck")}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </div>

        <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-border">
          <p className="text-[10px] sm:text-[11px] text-muted-foreground leading-relaxed">
            {t("vinSearch.description")}
          </p>
        </div>
      </div>

      <VinResultModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        vin={vin}
        results={allResults}
        recalls={recalls}
        decodedInfo={decodedInfo}
        clearVinPreview={clearVinPreview}
        reportHtml={reportHtml}
        onFetchFullReport={fetchFullReport}
        onShowAuthModal={() => setIsAuthModalOpen(true)}
      />
      <AuthModal open={isAuthModalOpen} onOpenChange={setIsAuthModalOpen} />
    </div>
  );
};

export default VinSearchCard;
