"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import CompareSearchCard from "@/components/CompareSearchCard";
import CompareResults from "@/components/CompareResults";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";

interface VinResult {
  Variable: string;
  VariableId: number;
  Value: string | null;
  ValueId: string | null;
}

export interface DecodedCar {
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

// VIN format: 17 alphanumeric characters, excluding I, O, Q (ISO 3779)
const VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/;

const isValidVin = (vin: string): boolean => VIN_REGEX.test(vin);

const getValue = (results: VinResult[], variableId: number): string => {
  const item = results.find((r) => r.VariableId === variableId);
  return item?.Value || "N/A";
};

const decodeFromClearVin = async (
  vin: string
): Promise<DecodedCar> => {
  const { data: cvData, error: cvError } = await supabase.functions.invoke("clearvin", {
    body: { vin, action: "preview" }
  });

  if (cvError || cvData?.status !== "ok" || !cvData?.result) {
    throw new Error("Failed to decode VIN with ClearVin API");
  }

  const preview = cvData.result;
  const spec = preview.vinSpec;

  return {
    vin,
    make: spec.make || "N/A",
    model: spec.model || "N/A",
    year: spec.year || "N/A",
    trim: spec.trim || "N/A",
    engine: spec.engine || "N/A",
    style: spec.style || "N/A",
    madeIn: spec.madeIn || "N/A",
    manufacturer: spec.make || "N/A",
    vehicleType: spec.style || "N/A",
    driveType: "N/A",
    transmission: "N/A",
    fuelType: "N/A",
    cylinders: "N/A",
    displacement: "N/A",
    horsepower: "N/A",
    doors: "N/A",
    recallCount: preview.recalls?.length || 0,
  };
};

export default function CompareTool() {
  const { t } = useTranslation();
  const [vin1, setVin1] = useState("");
  const [vin2, setVin2] = useState("");
  const [isComparing, setIsComparing] = useState(false);
  const [error, setError] = useState("");
  const [carA, setCarA] = useState<DecodedCar | null>(null);
  const [carB, setCarB] = useState<DecodedCar | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const { user } = useAuth();
  const searchParams = useSearchParams();

  const handleCompare = React.useCallback(async () => {
    setError("");

    if (!isValidVin(vin1) || !isValidVin(vin2)) {
      setError(t("compareSearch.errors.invalidFormat"));
      return;
    }

    if (vin1 === vin2) {
      setError(t("compareSearch.errors.sameVin"));
      return;
    }

    setIsComparing(true);
    setCarA(null);
    setCarB(null);

    try {
      const [decodedA, decodedB] = await Promise.all([
        decodeFromClearVin(vin1),
        decodeFromClearVin(vin2),
      ]);

      if (decodedA.make === "N/A" && decodedA.model === "N/A") {
        setError(t("compareSearch.errors.cannotDecodeA"));
        return;
      }
      if (decodedB.make === "N/A" && decodedB.model === "N/A") {
        setError(t("compareSearch.errors.cannotDecodeB"));
        return;
      }

      setCarA(decodedA);
      setCarB(decodedB);

      // Check if this pair is already unlocked for the user
      if (user) {
        // First check for reports to get premium data
        const { data: reports } = await supabase
          .from("reports")
          .select("*")
          .in("vin", [vin1, vin2])
          .eq("user_id", user.id);
          
        const reportA = reports?.find(r => r.vin === vin1);
        const reportB = reports?.find(r => r.vin === vin2);

        if (reportA?.full_data) {
          const fd = reportA.full_data as any;
          const cv = fd.clearvin_preview;
          decodedA.accidents = (fd.auctionHistoryRecords > 0 || (cv?.auctionHistoryRecords > 0)) 
            ? t("compareResults.values.recordsFound") 
            : t("compareResults.values.noneFound");
          decodedA.titleBrand = t("compareResults.values.verified"); // Placeholder until we have more granular data
          decodedA.odometer = t("compareResults.values.verified");
        }
        if (reportB?.full_data) {
          const fd = reportB.full_data as any;
          const cv = fd.clearvin_preview;
          decodedB.accidents = (fd.auctionHistoryRecords > 0 || (cv?.auctionHistoryRecords > 0)) 
            ? t("compareResults.values.recordsFound") 
            : t("compareResults.values.noneFound");
          decodedB.titleBrand = t("compareResults.values.verified");
          decodedB.odometer = t("compareResults.values.verified");
        }

        const { data: allBattles } = await supabase
          .from("comparisons")
          .select("id, vin_a, vin_b")
          .eq("user_id", user.id)
          .eq("status", "completed");
        
        const existingBattle = allBattles?.find(b => 
          (b.vin_a === vin1 && b.vin_b === vin2) || 
          (b.vin_a === vin2 && b.vin_b === vin1)
        );
        
        setIsUnlocked(!!existingBattle);
      } else {
        setIsUnlocked(false);
      }
    } catch (err) {
      console.error("Compare error:", err);
      setError(t("compareSearch.errors.failed"));
    } finally {
      setIsComparing(false);
    }
  }, [vin1, vin2, user]);

  useEffect(() => {
    const v1 = searchParams.get("vin1")?.toUpperCase() || "";
    const v2 = searchParams.get("vin2")?.toUpperCase() || "";
    // Only accept valid VIN format from URL params to prevent injection
    if (v1 && v2 && isValidVin(v1) && isValidVin(v2)) {
      setVin1(v1);
      setVin2(v2);
      // Clear previous results to allow re-triggering handleCompare
      setCarA(null);
      setCarB(null);
    }
  }, [searchParams]);

  // To handle the auto-trigger after state sync:
  useEffect(() => {
    if (vin1.length === 17 && vin2.length === 17 && !carA && !carB && !isComparing) {
      handleCompare();
    }
  }, [vin1, vin2, carA, carB, isComparing, handleCompare]);

  return (
    <div className="w-full flex flex-col gap-12">
      {/* Search Card */}
      <div className="w-full max-w-4xl mx-auto">
        <CompareSearchCard
          vin1={vin1}
          vin2={vin2}
          onVin1Change={setVin1}
          onVin2Change={setVin2}
          onCompare={handleCompare}
          isComparing={isComparing}
          error={error}
        />
      </div>

      {/* Results */}
      {carA && carB && (
        <div className="w-full max-w-5xl mx-auto animate-in fade-in duration-500">
          <CompareResults carA={carA} carB={carB} isUnlocked={isUnlocked} />
        </div>
      )}
    </div>
  );
}
