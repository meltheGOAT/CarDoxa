import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface VinResult {
  Variable: string;
  VariableId: number;
  Value: string | null;
  ValueId: string | null;
}

export interface AuctionResult {
  platform: string;
  found: boolean;
  url: string | null;
  message: string;
}

export interface DecodedInfo {
  make: string;
  model: string;
  year: string;
  country: string;
  manufacturer: string;
  vehicleType: string;
  engineType: string;
  bodyStyle: string;
}

export interface RecallRecord {
  Manufacturer: string;
  NHTSACampaignNumber: string;
  Component: string;
  Summary: string;
  Consequence: string;
  Remedy: string;
  ReportReceivedDate: string;
}

// Derive manufacturing region from first VIN character
const getManufacturingRegion = (vin: string): string | null => {
  if (!vin || vin.length < 1) return null;
  const firstChar = vin.charAt(0).toUpperCase();
  
  const regionMap: Record<string, string> = {
    '1': 'North America', '2': 'North America', '3': 'North America',
    '4': 'North America', '5': 'North America',
    '6': 'Oceania', '7': 'Oceania',
    '8': 'South America', '9': 'South America',
    'A': 'Africa', 'B': 'Africa', 'C': 'Africa', 'D': 'Africa',
    'E': 'Africa', 'F': 'Africa', 'G': 'Africa', 'H': 'Africa',
    'J': 'Asia', 'K': 'Asia', 'L': 'Asia', 'M': 'Asia',
    'N': 'Asia', 'P': 'Asia', 'R': 'Asia',
    'S': 'Europe', 'T': 'Europe', 'U': 'Europe', 'V': 'Europe',
    'W': 'Europe', 'X': 'Europe', 'Y': 'Europe', 'Z': 'Europe',
  };
  
  return regionMap[firstChar] || null;
};

export const useVinDecoder = () => {
  const [vin, setVin] = useState("");
  const [isDecoding, setIsDecoding] = useState(false);
  const [decodedInfo, setDecodedInfo] = useState<DecodedInfo | null>(null);
  const [allResults, setAllResults] = useState<VinResult[]>([]);
  const [recalls, setRecalls] = useState<RecallRecord[]>([]);
  const [auctionResults, setAuctionResults] = useState<AuctionResult[]>([]);
  const [isCheckingAuctions, setIsCheckingAuctions] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState("");

  const checkAuctionListings = async (vinNumber: string): Promise<AuctionResult[]> => {
    try {
      setIsCheckingAuctions(true);
      const { data, error } = await supabase.functions.invoke('check-auction-listings', {
        body: { vin: vinNumber }
      });
      
      if (error) {
        console.error('Auction check error:', error);
        return [];
      }
      
      if (data?.success && data?.results) {
        return data.results;
      }
      
      return [];
    } catch (err) {
      console.error('Auction check error:', err);
      return [];
    } finally {
      setIsCheckingAuctions(false);
    }
  };

  const fetchRecalls = async (make: string, model: string, year: string): Promise<RecallRecord[]> => {
    try {
      const response = await fetch(
        `https://api.nhtsa.gov/recalls/recallsByVehicle?make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}&modelYear=${year}`
      );
      
      if (!response.ok) {
        console.error("Failed to fetch recalls");
        return [];
      }

      const data = await response.json();
      return data.results || [];
    } catch (err) {
      console.error("Recalls fetch error:", err);
      return [];
    }
  };

  const handleDecode = async () => {
    if (vin.length !== 17) {
      setError("VIN must be exactly 17 characters");
      return;
    }

    setError("");
    setIsDecoding(true);
    setDecodedInfo(null);
    setAllResults([]);
    setRecalls([]);
    setAuctionResults([]);

    try {
      const [decodeResponse, auctionData] = await Promise.all([
        fetch(`https://vpic.nhtsa.dot.gov/api/vehicles/decodevin/${vin}?format=json`),
        checkAuctionListings(vin)
      ]);
      
      if (!decodeResponse.ok) {
        throw new Error("Failed to decode VIN");
      }

      const data = await decodeResponse.json();
      const results: VinResult[] = data.Results;

      setAllResults(results);
      setAuctionResults(auctionData);

      const getValue = (variableId: number): string => {
        const item = results.find((r: VinResult) => r.VariableId === variableId);
        return item?.Value || "N/A";
      };

      const decodedData: DecodedInfo = {
        make: getValue(26),
        model: getValue(28),
        year: getValue(29),
        country: getValue(10),
        manufacturer: getValue(27),
        vehicleType: getValue(39),
        engineType: `${getValue(13)} ${getValue(71)}`.trim() || getValue(24),
        bodyStyle: getValue(5),
      };

      if (decodedData.make === "N/A" && decodedData.model === "N/A") {
        setError("Could not decode this VIN. Please check and try again.");
      } else {
        setDecodedInfo(decodedData);
        
        if (decodedData.make !== "N/A" && decodedData.model !== "N/A" && decodedData.year !== "N/A") {
          fetchRecalls(decodedData.make, decodedData.model, decodedData.year)
            .then(recallData => setRecalls(recallData));
        }
        
        setIsModalOpen(true);
      }
    } catch (err) {
      console.error("VIN decode error:", err);
      setError("Failed to decode VIN. Please try again.");
    } finally {
      setIsDecoding(false);
    }
  };

  const manufacturingRegion = getManufacturingRegion(vin);

  const updateVin = (newVin: string) => {
    setVin(newVin.toUpperCase().slice(0, 17));
    setError("");
  };

  return {
    vin,
    setVin: updateVin,
    isDecoding,
    decodedInfo,
    allResults,
    recalls,
    auctionResults,
    isCheckingAuctions,
    isModalOpen,
    setIsModalOpen,
    error,
    handleDecode,
    manufacturingRegion,
  };
};
