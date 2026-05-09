"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import CompareSearchCard from "@/components/CompareSearchCard";
import CompareResults from "@/components/CompareResults";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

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

const decodeFromNHTSA = async (
  vin: string
): Promise<DecodedCar> => {
  // Fetch NHTSA decode + recalls in parallel
  const [decodeRes, recallsRes] = await Promise.all([
    fetch(
      `https://vpic.nhtsa.dot.gov/api/vehicles/decodevin/${vin}?format=json`
    ),
    fetch(
      `https://api.nhtsa.gov/recalls/recallsByVehicle?make=&model=&modelYear=&vin=${vin}`
    ).catch(() => null),
  ]);

  let results: VinResult[] = [];
  if (decodeRes.ok) {
    const data = await decodeRes.json();
    results = data.Results || [];
  }

  let recallCount = 0;
  if (recallsRes && recallsRes.ok) {
    try {
      const recallData = await recallsRes.json();
      recallCount = recallData.results?.length || 0;
    } catch {
      recallCount = 0;
    }
  }

  return {
    vin,
    make: getValue(results, 26),
    model: getValue(results, 28),
    year: getValue(results, 29),
    trim: getValue(results, 38),
    engine: `${getValue(results, 13)} ${getValue(results, 71)}`.trim() || getValue(results, 24),
    style: getValue(results, 5),
    madeIn: getValue(results, 10),
    manufacturer: getValue(results, 27),
    vehicleType: getValue(results, 39),
    driveType: getValue(results, 15),
    transmission: getValue(results, 37),
    fuelType: getValue(results, 24),
    cylinders: getValue(results, 9),
    displacement: getValue(results, 11),
    horsepower: getValue(results, 71),
    doors: getValue(results, 14),
    recallCount,
  };
};

export default function CompareTool() {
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
      setError("Both VINs must be exactly 17 valid characters (A-Z, 0-9, excluding I, O, Q).");
      return;
    }

    if (vin1 === vin2) {
      setError("Please enter two different VINs to compare.");
      return;
    }

    setIsComparing(true);
    setCarA(null);
    setCarB(null);

    try {
      const [decodedA, decodedB] = await Promise.all([
        decodeFromNHTSA(vin1),
        decodeFromNHTSA(vin2),
      ]);

      if (decodedA.make === "N/A" && decodedA.model === "N/A") {
        setError("Could not decode Vehicle A. Please check the VIN.");
        return;
      }
      if (decodedB.make === "N/A" && decodedB.model === "N/A") {
        setError("Could not decode Vehicle B. Please check the VIN.");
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
          decodedA.accidents = (fd.auctionHistoryRecords > 0 || (cv?.auctionHistoryRecords > 0)) ? "Records Found" : "None Found";
          decodedA.titleBrand = "Verified"; // Placeholder until we have more granular data
          decodedA.odometer = "Verified";
        }
        if (reportB?.full_data) {
          const fd = reportB.full_data as any;
          const cv = fd.clearvin_preview;
          decodedB.accidents = (fd.auctionHistoryRecords > 0 || (cv?.auctionHistoryRecords > 0)) ? "Records Found" : "None Found";
          decodedB.titleBrand = "Verified";
          decodedB.odometer = "Verified";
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
      setError("Failed to decode one or both VINs. Please try again.");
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
