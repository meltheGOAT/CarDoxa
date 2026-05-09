import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { analytics, AnalyticsEvents } from "@/lib/analytics";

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
    // VIN format: 17 alphanumeric characters, excluding I, O, Q (ISO 3779)
    const VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/;
    if (!VIN_REGEX.test(vin)) {
      setError("VIN must be exactly 17 valid characters (A-Z, 0-9, excluding I, O, Q).");
      return;
    }

    setError("");
    setIsDecoding(true);
    analytics.trackEvent(AnalyticsEvents.VIN_SEARCH, { vin });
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
        analytics.trackEvent(AnalyticsEvents.VIN_DECODE_SUCCESS, { vin, source: "clearvin", make: decodedData.make, model: decodedData.model });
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
          analytics.trackEvent(AnalyticsEvents.VIN_DECODE_SUCCESS, { vin, source: "nhtsa", make: decodedData.make, model: decodedData.model });
        }
      }
    } catch (err) {
      console.error("VIN decode error:", err);
      setError("Failed to decode VIN. Please try again.");
      analytics.trackEvent(AnalyticsEvents.VIN_DECODE_ERROR, { vin });
    } finally {
      setIsDecoding(false);
    }
  };

  /**
   * fetchFullReport — PAID, requires login + credits
   * Calls the secure fetch-report Edge Function which atomically:
   * 1. Verifies authentication
   * 2. Checks and deducts credits
   * 3. Fetches the full HTML report from ClearVin
   * 4. Saves the report to the user's account
   * 5. Refunds credits if the API call fails
   */
  const fetchFullReport = async (vinNumber: string): Promise<{ html: string | null; error: string | null }> => {
    analytics.trackEvent(AnalyticsEvents.FULL_REPORT_REQUESTED, { vin: vinNumber });
    try {
      const { data, error: fnError } = await supabase.functions.invoke("fetch-report", {
        body: {
          vin: vinNumber,
          format: "html",
          make: decodedInfo?.make,
          model: decodedInfo?.model,
          year: decodedInfo?.year,
          decodedInfo: decodedInfo,
          rawResults: allResults,
          recalls: recalls,
          auctions: auctionResults,
          clearVinPreview: clearVinPreview,
        }
      });

      if (fnError) {
        console.error("fetch-report invocation error:", fnError);
        return { html: null, error: "api_error" };
      }

      if (data?.error) {
        return { html: null, error: data.error };
      }

      if (data?.status === "ok" && data?.html) {
        setReportHtml(data.html);
        analytics.trackEvent(AnalyticsEvents.FULL_REPORT_SUCCESS, { vin: vinNumber });
        return { html: data.html, error: null };
      }

      return { html: null, error: "api_error" };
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
