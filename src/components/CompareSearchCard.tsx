"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Swords } from "lucide-react";
import { cn } from "@/lib/utils";

import { useTranslation } from "react-i18next";

interface CompareSearchCardProps {
  className?: string;
  vin1: string;
  vin2: string;
  onVin1Change: (v: string) => void;
  onVin2Change: (v: string) => void;
  onCompare: () => void;
  isComparing: boolean;
  error: string;
}

const CompareSearchCard = ({
  className,
  vin1,
  vin2,
  onVin1Change,
  onVin2Change,
  onCompare,
  isComparing,
  error,
}: CompareSearchCardProps) => {
  const { t } = useTranslation();
  const bothValid = vin1.length === 17 && vin2.length === 17;

  return (
    <div className={cn("relative w-full", className)}>
      <div className="border border-border bg-card p-4 sm:p-8 md:p-10 relative shadow-sm">
        {/* Corner accents */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-foreground" />
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-foreground" />
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-foreground" />
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-foreground" />

        <div className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-6">
          {t("compareSearch.title")}
        </div>

        {/* Two VIN Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 md:gap-0 items-start">
          {/* VIN 1 */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
              {t("compareSearch.vehicleA")}
            </label>
            <Input
              id="compare-vin1-input"
              type="text"
              placeholder={t("compareSearch.placeholder")}
              value={vin1}
              onChange={(e) => onVin1Change(e.target.value.toUpperCase().slice(0, 17))}
              className="h-12 sm:h-14 font-mono text-sm sm:text-base tracking-[0.15em] sm:tracking-[0.2em] uppercase bg-background border-border text-center focus-visible:ring-foreground"
              maxLength={17}
              aria-label="Vehicle A VIN number"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground px-1">
              <span className="font-mono opacity-60">{t("compareSearch.carA")}</span>
              <span className="font-mono">{vin1.length}/17</span>
            </div>
          </div>

          {/* VS Divider */}
          <div className="hidden md:flex flex-col items-center justify-center px-6 pt-6">
            <div className="w-10 h-10 border border-foreground/20 bg-muted/30 flex items-center justify-center">
              <Swords className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="w-px h-8 bg-border mt-2" />
          </div>

          {/* Mobile VS */}
          <div className="flex md:hidden items-center gap-4">
            <div className="flex-1 h-px bg-border" />
            <div className="w-8 h-8 border border-foreground/20 bg-muted/30 flex items-center justify-center flex-shrink-0">
              <Swords className="w-3 h-3 text-muted-foreground" />
            </div>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* VIN 2 */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
              {t("compareSearch.vehicleB")}
            </label>
            <Input
              id="compare-vin2-input"
              type="text"
              placeholder={t("compareSearch.placeholder")}
              value={vin2}
              onChange={(e) => onVin2Change(e.target.value.toUpperCase().slice(0, 17))}
              className="h-12 sm:h-14 font-mono text-sm sm:text-base tracking-[0.15em] sm:tracking-[0.2em] uppercase bg-background border-border text-center focus-visible:ring-foreground"
              maxLength={17}
              aria-label="Vehicle B VIN number"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground px-1">
              <span className="font-mono opacity-60">{t("compareSearch.carB")}</span>
              <span className="font-mono">{vin2.length}/17</span>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-4 text-xs text-destructive font-medium text-center">
            {error}
          </div>
        )}

        {/* Compare Button */}
        <div className="mt-6">
          <Button
            id="compare-vehicles-button"
            className="w-full h-12 sm:h-14 gap-3 text-xs sm:text-sm font-semibold tracking-wide uppercase group bg-foreground text-background hover:bg-foreground/90 rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-transform active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
            onClick={onCompare}
            disabled={isComparing || !bothValid}
            aria-label="Compare two vehicles side by side"
          >
            {isComparing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {t("compareSearch.scanning")}
              </>
            ) : (
              <>
                <Swords className="w-4 h-4" />
                {t("compareSearch.compareBtn")}
              </>
            )}
          </Button>
        </div>

        <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-border">
          <p className="text-[10px] sm:text-[11px] text-muted-foreground leading-relaxed text-center">
            {t("compareSearch.description")}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CompareSearchCard;
