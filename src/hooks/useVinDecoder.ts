import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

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
  trim: string;
  engine: string;
  style: string;
  madeIn: string;
  msrp: string;
  invoice: string;
  // Legacy fields for backward compatibility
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
  Make?: string;
  Model?: string;
  ModelYear?: string;
  Notes?: string;
}

export interface ClearVinPreview {
  previewImageURL: string | null;
  imagesAmount: number;
  recalls: RecallRecord[];
  auctionHistoryRecords: number;
  vinSpec: {
    vin: string;
    year: string;
    madeIn: string;
    model: string;
    trim: string;
    engine: string;
    make: string;
    msrp: string;
    style: string;
    invoice: string;
  };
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
  const [clearVinPreview, setClearVinPreview] = useState<ClearVinPreview | null>(null);
  const [reportHtml, setReportHtml] = useState<string | null>(null);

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

  /**
   * handleDecode — FREE preview for everyone (no login, no credits)
   * Calls ClearVin Preview API + NHTSA for supplementary specs.
   */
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
    setClearVinPreview(null);
    setReportHtml(null);

    try {
      // Fetch ClearVin Preview + NHTSA specs + Auction checks in parallel
      // No login or credit check needed — preview is free!
      const [clearVinResponse, decodeResponse, auctionData] = await Promise.all([
        supabase.functions.invoke("clearvin", {
          body: { vin, action: "preview" }
        }),
        fetch(`https://vpic.nhtsa.dot.gov/api/vehicles/decodevin/${vin}?format=json`),
        checkAuctionListings(vin)
      ]);

      // Process NHTSA decode (supplementary specs)
      let nhtsaResults: VinResult[] = [];
      if (decodeResponse.ok) {
        const nhtsaData = await decodeResponse.json();
        nhtsaResults = nhtsaData.Results || [];
      }

      setAllResults(nhtsaResults);
      setAuctionResults(auctionData);

      // Process ClearVin Preview response
      const cvData = clearVinResponse.data;
      
      if (cvData?.status === "ok" && cvData?.result) {
        // ClearVin returned good data — use as primary source
        const preview: ClearVinPreview = cvData.result;
        setClearVinPreview(preview);

        // Set recalls from ClearVin
        if (preview.recalls && preview.recalls.length > 0) {
          setRecalls(preview.recalls);
        }

        // Build DecodedInfo from ClearVin vinSpec
        const spec = preview.vinSpec;
        const decodedData: DecodedInfo = {
          make: spec.make || "N/A",
          model: spec.model || "N/A",
          year: spec.year || "N/A",
          trim: spec.trim || "N/A",
          engine: spec.engine || "N/A",
          style: spec.style || "N/A",
          madeIn: spec.madeIn || "N/A",
          msrp: spec.msrp || "N/A",
          invoice: spec.invoice || "N/A",
          country: spec.madeIn || "N/A",
          manufacturer: spec.make || "N/A",
          vehicleType: spec.style || "N/A",
          engineType: spec.engine || "N/A",
          bodyStyle: spec.style || "N/A",
        };
        
        setDecodedInfo(decodedData);
        setIsModalOpen(true);
      } else {
        // ClearVin failed — fall back to NHTSA data
        console.warn("ClearVin preview failed, falling back to NHTSA:", cvData);
        
        const getValue = (variableId: number): string => {
          const item = nhtsaResults.find((r: VinResult) => r.VariableId === variableId);
          return item?.Value || "N/A";
        };

        const decodedData: DecodedInfo = {
          make: getValue(26),
          model: getValue(28),
          year: getValue(29),
          trim: "N/A",
          engine: `${getValue(13)} ${getValue(71)}`.trim() || getValue(24),
          style: getValue(5),
          madeIn: getValue(10),
          msrp: "N/A",
          invoice: "N/A",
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
          setIsModalOpen(true);
        }
      }
    } catch (err) {
      console.error("VIN decode error:", err);
      setError("Failed to decode VIN. Please try again.");
    } finally {
      setIsDecoding(false);
    }
  };

  /**
   * fetchFullReport — PAID, requires login + credits
   * Deducts 1 credit, fetches full HTML report from ClearVin, saves to DB.
   */
  const fetchFullReport = async (vinNumber: string): Promise<{ html: string | null; error: string | null }> => {
    // 1. Check if user is logged in
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { html: null, error: "login_required" };
    }

    // 2. Check and deduct credits atomically
    const { data: hasCredits, error: rpcError } = await supabase.rpc("decrement_user_credits", {
      p_user_id: user.id,
      p_amount: 1
    });

    if (rpcError || !hasCredits) {
      return { html: null, error: "no_credits" };
    }

    // 3. Fetch the full HTML report from ClearVin
    try {
      const { data, error: fnError } = await supabase.functions.invoke("clearvin", {
        body: { vin: vinNumber, action: "report_html" }
      });

      if (fnError || data?.status !== "ok") {
        console.error("Full report fetch failed:", fnError || data);
        return { html: null, error: "api_error" };
      }

      const html = data.html;
      setReportHtml(html);

      // 4. Save the report to their account
      try {
        await supabase.from("reports").insert({
          user_id: user.id,
          vin: vinNumber,
          make: decodedInfo?.make || "N/A",
          model: decodedInfo?.model || "N/A",
          year: decodedInfo?.year || "N/A",
          full_data: {
            specs: decodedInfo,
            recalls: recalls,
            auctions: auctionResults,
            clearvin_preview: clearVinPreview,
            previewImageURL: clearVinPreview?.previewImageURL,
            auctionHistoryRecords: clearVinPreview?.auctionHistoryRecords,
            hasFullReport: true,
          } as unknown as Json
        });
      } catch (saveError) {
        console.error("Failed to save report to DB:", saveError);
      }

      return { html, error: null };
    } catch (err) {
      console.error("Full report error:", err);
      return { html: null, error: "api_error" };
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
    clearVinPreview,
    reportHtml,
    fetchFullReport,
  };
};
