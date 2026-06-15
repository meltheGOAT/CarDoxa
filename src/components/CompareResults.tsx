"use client";

import {
  Car,
  Settings,
  Factory,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Fuel,
  Gauge,
  MapPin,
  Calendar,
  Swords,
  Download,
  FileText,
  Crown,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

interface DecodedCar {
  vin: string;
  make: string;
  model: string;
  year: string;
  trim: string;
  engine: string;
  style: string;
  madeIn: string;
  manufacturer: string;
  vehicleType: string;
  driveType: string;
  transmission: string;
  fuelType: string;
  cylinders: string;
  displacement: string;
  horsepower: string;
  doors: string;
  recallCount: number;
  accidents?: string;
  titleBrand?: string;
  odometer?: string;
}

interface CompareResultsProps {
  carA: DecodedCar;
  carB: DecodedCar;
  isUnlocked?: boolean;
}

interface CompareRow {
  label: string;
  icon: React.ElementType;
  keyA: keyof DecodedCar;
  keyB: keyof DecodedCar;
  highlight?: "higher" | "lower" | "none";
  category: string;
}

const rows: CompareRow[] = [
  { label: "Year", icon: Calendar, keyA: "year", keyB: "year", highlight: "higher", category: "general" },
  { label: "Make", icon: Car, keyA: "make", keyB: "make", highlight: "none", category: "general" },
  { label: "Model", icon: Car, keyA: "model", keyB: "model", highlight: "none", category: "general" },
  { label: "Trim", icon: Crown, keyA: "trim", keyB: "trim", highlight: "none", category: "general" },
  { label: "Body Style", icon: Car, keyA: "style", keyB: "style", highlight: "none", category: "general" },
  { label: "Doors", icon: Car, keyA: "doors", keyB: "doors", highlight: "none", category: "general" },
  { label: "Made In", icon: MapPin, keyA: "madeIn", keyB: "madeIn", highlight: "none", category: "general" },
  { label: "Manufacturer", icon: Factory, keyA: "manufacturer", keyB: "manufacturer", highlight: "none", category: "general" },
  { label: "Engine", icon: Settings, keyA: "engine", keyB: "engine", highlight: "none", category: "powertrain" },
  { label: "Horsepower", icon: Gauge, keyA: "horsepower", keyB: "horsepower", highlight: "higher", category: "powertrain" },
  { label: "Cylinders", icon: Settings, keyA: "cylinders", keyB: "cylinders", highlight: "none", category: "powertrain" },
  { label: "Displacement (L)", icon: Settings, keyA: "displacement", keyB: "displacement", highlight: "none", category: "powertrain" },
  { label: "Transmission", icon: Settings, keyA: "transmission", keyB: "transmission", highlight: "none", category: "powertrain" },
  { label: "Drive Type", icon: Car, keyA: "driveType", keyB: "driveType", highlight: "none", category: "powertrain" },
  { label: "Fuel Type", icon: Fuel, keyA: "fuelType", keyB: "fuelType", highlight: "none", category: "powertrain" },
  { label: "Open Recalls", icon: AlertTriangle, keyA: "recallCount", keyB: "recallCount", highlight: "lower", category: "safety" },
  { label: "Accident History", icon: AlertTriangle, keyA: "accidents" as any, keyB: "accidents" as any, highlight: "lower", category: "premium" },
  { label: "Title Records", icon: Shield, keyA: "titleBrand" as any, keyB: "titleBrand" as any, highlight: "none", category: "premium" },
  { label: "Mileage Records", icon: Gauge, keyA: "odometer" as any, keyB: "odometer" as any, highlight: "lower", category: "premium" },
];

const categories = [
  { id: "general", label: "General Information", icon: Car },
  { id: "powertrain", label: "Engine & Powertrain", icon: Settings },
  { id: "safety", label: "Safety & Recalls", icon: Shield },
  { id: "premium", label: "History & Ownership", icon: Crown },
];

const isNA = (val: string | number) => val === "N/A" || val === "" || val === 0;

const getWinner = (
  valA: string | number,
  valB: string | number,
  highlight: "higher" | "lower" | "none"
): "a" | "b" | "none" => {
  if (highlight === "none") return "none";
  const numA = typeof valA === "number" ? valA : parseFloat(String(valA));
  const numB = typeof valB === "number" ? valB : parseFloat(String(valB));
  if (isNaN(numA) || isNaN(numB)) return "none";
  if (numA === numB) return "none";
  if (highlight === "higher") return numA > numB ? "a" : "b";
  if (highlight === "lower") return numA < numB ? "a" : "b";
  return "none";
};

/** Type-safe property accessor using dot notation — avoids dynamic bracket notation. */
function getCarProp(car: DecodedCar, key: keyof DecodedCar): string | number {
  switch (key) {
    case "vin": return car.vin;
    case "make": return car.make;
    case "model": return car.model;
    case "year": return car.year;
    case "trim": return car.trim;
    case "engine": return car.engine;
    case "style": return car.style;
    case "madeIn": return car.madeIn;
    case "manufacturer": return car.manufacturer;
    case "vehicleType": return car.vehicleType;
    case "driveType": return car.driveType;
    case "transmission": return car.transmission;
    case "fuelType": return car.fuelType;
    case "cylinders": return car.cylinders;
    case "displacement": return car.displacement;
    case "horsepower": return car.horsepower;
    case "doors": return car.doors;
    case "recallCount": return car.recallCount;
    case "accidents": return car.accidents ?? "N/A";
    case "titleBrand": return car.titleBrand ?? "N/A";
    case "odometer": return car.odometer ?? "N/A";
    default:
      return "N/A";
  }
}

const CompareResults = ({ carA, carB, isUnlocked }: CompareResultsProps) => {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <div className="w-full animate-fade-in">
      {/* Header Cards */}
      <div className="grid grid-cols-[1fr_auto_1fr] gap-0 mb-8">
        {/* Car A Header */}
        <div className="border border-border bg-card p-4 sm:p-6 relative">
          <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-foreground" />
          <p className="text-[9px] font-mono font-bold text-muted-foreground uppercase tracking-widest mb-1">
            {t("compareResults.vehicleA")}
          </p>
          <h3 className="text-lg sm:text-xl font-black uppercase tracking-tighter leading-tight">
            {carA.year} {carA.make}
          </h3>
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-tight">
            {carA.model} {carA.trim !== "N/A" ? carA.trim : ""}
          </p>
          <p className="text-[9px] font-mono text-muted-foreground/60 mt-2 tracking-widest">
            {carA.vin}
          </p>
        </div>

        {/* VS Badge */}
        <div className="flex items-center justify-center px-3 sm:px-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 border-2 border-foreground bg-foreground text-background flex items-center justify-center">
            <Swords className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        {/* Car B Header */}
        <div className="border border-border bg-card p-4 sm:p-6 relative">
          <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-foreground" />
          <p className="text-[9px] font-mono font-bold text-muted-foreground uppercase tracking-widest mb-1 text-right">
            {t("compareResults.vehicleB")}
          </p>
          <h3 className="text-lg sm:text-xl font-black uppercase tracking-tighter leading-tight text-right">
            {carB.year} {carB.make}
          </h3>
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-tight text-right">
            {carB.model} {carB.trim !== "N/A" ? carB.trim : ""}
          </p>
          <p className="text-[9px] font-mono text-muted-foreground/60 mt-2 tracking-widest text-right">
            {carB.vin}
          </p>
        </div>
      </div>

      {/* Full Report CTA */}
      {!isUnlocked && (
        <div className="mb-12 border-2 border-dashed border-foreground/20 bg-muted/10 p-6 sm:p-8 relative">
          <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-foreground" />
          <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-foreground" />
          <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-foreground" />
          <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-foreground" />

          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-2">
              <Lock className="w-4 h-4 text-muted-foreground" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                {t("compareResults.premiumComparison")}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tighter">
              {t("compareResults.unlockTitle")}
            </h3>

            <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
              {t("compareResults.unlockDesc")}
            </p>

            <div className="flex items-center justify-center gap-3 my-4">
              <span className="text-sm text-muted-foreground line-through">₦30,000</span>
              <span className="text-2xl font-black text-foreground">₦22,000</span>
              <span className="text-[9px] font-bold uppercase tracking-widest bg-foreground text-background px-2 py-1">
                {t("compareResults.savePercent")}
              </span>
            </div>

            <Button
              className="h-12 sm:h-14 px-8 sm:px-12 gap-3 text-xs sm:text-sm font-semibold tracking-wide uppercase group bg-foreground text-background hover:bg-foreground/90 rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-transform active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
              onClick={() => {
                router.push(`/checkout?type=compare&vin1=${carA.vin}&vin2=${carB.vin}`);
              }}
            >
              <FileText className="w-4 h-4" />
              {t("compareResults.unlockButton")}
            </Button>

            <p className="text-[9px] text-muted-foreground/60 uppercase tracking-widest">
              {t("compareResults.includesReports")}
            </p>
          </div>
        </div>
      )}

      {/* Comparison Table by Category */}
      {categories.map((cat) => {
        const catRows = rows.filter((r) => r.category === cat.id);
        if (catRows.length === 0) return null;
        if (cat.id === "premium" && !isUnlocked) return null;

        return (
          <div key={cat.id} className="mb-6">
            {/* Category Header */}
            <div className="flex items-center gap-3 mb-3 px-1">
              <cat.icon className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                {t(`compareResults.categories.${cat.id}`)}
              </span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {/* Rows */}
            <div className="border border-border overflow-hidden">
              {catRows.map((row, idx) => {
                const valA = getCarProp(carA, row.keyA);
                const valB = getCarProp(carB, row.keyB);
                const winner = getWinner(valA, valB, row.highlight || "none");

                return (
                  <div
                    key={row.keyA}
                    className={cn(
                      "grid grid-cols-[1fr_auto_1fr] items-center",
                      idx !== catRows.length - 1 && "border-b border-border"
                    )}
                  >
                    {/* Car A Value */}
                    <div
                      className={cn(
                        "p-3 sm:p-4 text-sm font-semibold text-center transition-colors",
                        winner === "a" && "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
                        winner === "b" && "bg-rose-500/10 text-rose-700 dark:text-rose-400",
                        isNA(valA) && "text-muted-foreground/40"
                      )}
                    >
                      <span className="flex items-center justify-center gap-2">
                        {winner === "a" && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                        )}
                        {row.keyA === "recallCount" && typeof valA === "number" && valA > 0 && winner !== "a" && (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                        )}
                        {valA === "N/A" ? t("compareResults.values.na") : String(valA)}
                      </span>
                    </div>

                    {/* Label */}
                    <div className="px-3 sm:px-4 py-3 bg-muted/30 border-x border-border min-w-[120px] sm:min-w-[160px]">
                      <div className="flex items-center justify-center gap-2">
                        <row.icon className="w-3 h-3 text-muted-foreground/60 flex-shrink-0 hidden sm:block" />
                        <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-muted-foreground text-center">
                          {t(`compareResults.labels.${String(row.keyA)}`)}
                        </span>
                      </div>
                    </div>

                    {/* Car B Value */}
                    <div
                      className={cn(
                        "p-3 sm:p-4 text-sm font-semibold text-center transition-colors",
                        winner === "b" && "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
                        winner === "a" && "bg-rose-500/10 text-rose-700 dark:text-rose-400",
                        isNA(valB) && "text-muted-foreground/40"
                      )}
                    >
                      <span className="flex items-center justify-center gap-2">
                        {valB === "N/A" ? t("compareResults.values.na") : String(valB)}
                        {winner === "b" && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                        )}
                        {row.keyB === "recallCount" && typeof valB === "number" && valB > 0 && winner !== "b" && (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Mini CTA at bottom */}
      {!isUnlocked && (
        <div className="mt-12 p-8 border border-border bg-muted/5 text-center space-y-6">
          <div className="space-y-2">
            <h4 className="text-lg font-black uppercase tracking-tight">{t("compareResults.undecided")}</h4>
            <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em]">
              {t("compareResults.undecidedDesc")}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-black">₦22,000</span>
              <span className="text-[10px] text-muted-foreground line-through">₦30,000</span>
            </div>
            
            <Button
              size="sm"
              className="h-10 px-8 gap-2 text-[10px] font-black uppercase tracking-widest bg-foreground text-background hover:bg-foreground/90 rounded-none transition-all"
              onClick={() => router.push(`/checkout?type=compare&vin1=${carA.vin}&vin2=${carB.vin}`)}
            >
              <Crown className="w-3 h-3" />
              {t("compareResults.getReportButton")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompareResults;
