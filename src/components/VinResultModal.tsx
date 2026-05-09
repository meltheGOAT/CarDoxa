"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Download,
  Car,
  Settings,
  Factory,
  Shield,
  Info,
  AlertTriangle,
  ExternalLink,
  Gavel,
  CheckCircle2,
  ChevronDown,
  FileText,
  ArrowRight,
  ImageIcon,
  DollarSign,
  Loader2,
  Lock,
  LogIn,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import jsPDF from "jspdf";
import type {
  RecallRecord,
  DecodedInfo,
  ClearVinPreview,
} from "@/hooks/useVinDecoder";

const RecallItem = ({
  recall,
  index,
}: {
  recall: RecallRecord;
  index: number;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="border-b border-border last:border-b-0">
        <CollapsibleTrigger className="w-full p-4 flex items-start gap-4 hover:bg-muted/50 transition-colors cursor-pointer text-left">
          <span className="font-mono text-xs text-muted-foreground mt-1 w-6 flex-shrink-0">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-foreground text-sm uppercase tracking-wide">
              {recall.Component}
            </p>
            <p className="text-xs text-muted-foreground font-mono mt-1">
              #{recall.NHTSACampaignNumber}
              {recall.ReportReceivedDate && ` — ${recall.ReportReceivedDate}`}
            </p>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-muted-foreground transition-transform duration-200 flex-shrink-0 mt-1 ${isOpen ? "rotate-180" : ""}`}
          />
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-4 pb-4 pl-14 space-y-3 text-sm">
            {recall.Summary && (
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1">
                  Summary
                </p>
                <p className="text-foreground/80 leading-relaxed">
                  {recall.Summary}
                </p>
              </div>
            )}
            {recall.Consequence && (
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1">
                  Risk
                </p>
                <p className="text-foreground/80 leading-relaxed">
                  {recall.Consequence}
                </p>
              </div>
            )}
            {recall.Remedy && (
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1">
                  Remedy
                </p>
                <p className="text-foreground/80 leading-relaxed">
                  {recall.Remedy}
                </p>
              </div>
            )}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
};

interface VinResult {
  Variable: string;
  VariableId: number;
  Value: string | null;
  ValueId: string | null;
}

interface VinResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  vin: string;
  results: VinResult[];
  recalls?: RecallRecord[];
  decodedInfo?: DecodedInfo | null;
  clearVinPreview?: ClearVinPreview | null;
  reportHtml?: string | null;
  onFetchFullReport?: (
    vin: string,
  ) => Promise<{ html: string | null; error: string | null }>;
  onShowAuthModal?: () => void;
}

const categoryConfig: Record<
  string,
  { label: string; icon: any; variableIds: number[] }
> = {
  general: {
    label: "General",
    icon: Car,
    variableIds: [26, 28, 29, 39, 5, 14, 38, 109, 110, 111],
  },
  engine: {
    label: "Engine & Powertrain",
    icon: Settings,
    variableIds: [
      9, 11, 12, 13, 17, 18, 21, 22, 23, 24, 25, 37, 62, 63, 64, 66, 67, 71,
      125, 126, 127, 128, 129, 136, 137, 146, 149, 150, 151,
    ],
  },
  manufacturing: {
    label: "Manufacturing",
    icon: Factory,
    variableIds: [10, 27, 31, 33, 34, 75, 76, 77, 145, 156],
  },
  safety: {
    label: "Safety Systems",
    icon: Shield,
    variableIds: [
      55, 56, 57, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92,
      93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108,
      116, 117, 118, 119, 120, 121, 122, 123, 124, 130, 131, 132, 133, 134, 135,
      138, 139, 140, 141, 142, 143, 144, 147, 148, 153, 155, 168, 169, 170, 171,
      172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184,
    ],
  },
  other: { label: "Other", icon: Info, variableIds: [] },
};

const getCategoryForVariable = (variableId: number): string => {
  for (const [category, config] of Object.entries(categoryConfig)) {
    if (category !== "other" && config.variableIds.includes(variableId))
      return category;
  }
  return "other";
};

const isValidValue = (value: string | null): boolean => {
  if (!value) return false;
  return !["not applicable", "not available", "unknown"].includes(
    value.toLowerCase().trim(),
  );
};

const VinResultModal = ({
  isOpen,
  onClose,
  vin,
  results,
  recalls = [],
  decodedInfo,
  clearVinPreview,
  reportHtml,
  onFetchFullReport,
  onShowAuthModal,
}: VinResultModalProps) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [isLoadingFullReport, setIsLoadingFullReport] = useState(false);
  const [fullReportHtml, setFullReportHtml] = useState<string | null>(
    reportHtml || null,
  );
  const [reportError, setReportError] = useState<string | null>(null);

  const filteredResults = results.filter((r) => isValidValue(r.Value));
  const groupedResults = filteredResults.reduce(
    (acc, result) => {
      const cat = getCategoryForVariable(result.VariableId);
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(result);
      return acc;
    },
    {} as Record<string, VinResult[]>,
  );

  const categoryOrder = [
    "general",
    "engine",
    "manufacturing",
    "safety",
    "other",
  ];

  const handleGetFullReport = async () => {
    if (!onFetchFullReport) return;
    setReportError(null);
    setIsLoadingFullReport(true);
    try {
      const result = await onFetchFullReport(vin);
      if (result.error === "login_required") {
        setReportError("login_required");
      } else if (result.error === "no_credits") {
        setReportError("no_credits");
      } else if (result.error) {
        setReportError("api_error");
      } else if (result.html) {
        setFullReportHtml(result.html);
      }
    } finally {
      setIsLoadingFullReport(false);
    }
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth - 2 * margin;
    let yPosition = 20;

    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("Vehicle History Report", pageWidth / 2, yPosition, {
      align: "center",
    });
    yPosition += 10;

    // Use ClearVin data if available
    if (decodedInfo) {
      doc.setFontSize(14);
      doc.text(
        `${decodedInfo.year} ${decodedInfo.make} ${decodedInfo.model}`,
        pageWidth / 2,
        yPosition,
        { align: "center" },
      );
      yPosition += 7;
      if (decodedInfo.trim !== "N/A") {
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(decodedInfo.trim, pageWidth / 2, yPosition, {
          align: "center",
        });
        yPosition += 7;
      }
    }

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`VIN: ${vin}`, pageWidth / 2, yPosition, { align: "center" });
    yPosition += 5;
    doc.setFontSize(10);
    doc.text(
      `Generated: ${new Date().toLocaleDateString()}`,
      pageWidth / 2,
      yPosition,
      { align: "center" },
    );
    yPosition += 15;
    doc.setDrawColor(200);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 10;

    // Vehicle Specs from ClearVin
    if (decodedInfo) {
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(0, 100, 200);
      doc.text("Vehicle Specifications", margin, yPosition);
      yPosition += 8;
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10);

      const specFields = [
        ["Make", decodedInfo.make],
        ["Model", decodedInfo.model],
        ["Year", decodedInfo.year],
        ["Trim", decodedInfo.trim],
        ["Engine", decodedInfo.engine || decodedInfo.engineType],
        ["Body Style", decodedInfo.style || decodedInfo.bodyStyle],
        ["Made In", decodedInfo.madeIn || decodedInfo.country],
        ["MSRP", decodedInfo.msrp],
        ["Invoice", decodedInfo.invoice],
      ];

      specFields.forEach(([label, value]) => {
        if (value && value !== "N/A") {
          doc.setFont("helvetica", "bold");
          doc.text(`${label}:`, margin, yPosition);
          doc.setFont("helvetica", "normal");
          doc.text(value, margin + 45, yPosition);
          yPosition += 6;
        }
      });
      yPosition += 5;
    }

    // Recalls
    if (recalls.length > 0) {
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(200, 50, 50);
      doc.text(`Safety Recalls (${recalls.length} found)`, margin, yPosition);
      yPosition += 8;
      doc.setTextColor(0, 0, 0);
      recalls.forEach((recall, index) => {
        if (yPosition > 260) {
          doc.addPage();
          yPosition = 20;
        }
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(`${index + 1}. ${recall.Component}`, margin, yPosition);
        yPosition += 5;
        doc.setFont("helvetica", "normal");
        const lines = doc.splitTextToSize(recall.Summary, contentWidth);
        doc.text(lines, margin, yPosition);
        yPosition += lines.length * 4 + 5;
      });
      yPosition += 5;
    }

    // NHTSA spec categories
    categoryOrder.forEach((categoryKey) => {
      const categoryResults = groupedResults[categoryKey];
      if (!categoryResults?.length) return;
      const config = categoryConfig[categoryKey];
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(0, 100, 200);
      doc.text(config.label, margin, yPosition);
      yPosition += 8;
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      categoryResults.forEach((result) => {
        if (yPosition > 280) {
          doc.addPage();
          yPosition = 20;
        }
        const maxLabelWidth = 70;
        const maxValueWidth = contentWidth - maxLabelWidth - 5;
        doc.setFont("helvetica", "bold");
        const labelLines = doc.splitTextToSize(
          `${result.Variable}:`,
          maxLabelWidth,
        );
        doc.text(labelLines, margin, yPosition);
        doc.setFont("helvetica", "normal");
        const valueLines = doc.splitTextToSize(
          result.Value || "N/A",
          maxValueWidth,
        );
        doc.text(valueLines, margin + maxLabelWidth + 5, yPosition);
        yPosition += Math.max(labelLines.length, valueLines.length) * 5 + 3;
      });
      yPosition += 5;
    });

    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(
        `Page ${i} of ${pageCount} - CarDoxa`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: "center" },
      );
    }
    doc.save(`VIN-Report-${vin}.pdf`);
  };

  // If showing full ClearVin HTML report
  if (fullReportHtml) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-5xl max-h-[95vh] p-0 flex flex-col gap-0 border-0 rounded-2xl shadow-2xl overflow-hidden bg-background [&>button.absolute]:hidden">
          <div className="bg-muted/30 border-b border-border p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-full text-primary">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Full Vehicle History Report
                </p>
                <p className="text-xs text-muted-foreground">{vin}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setFullReportHtml(null)}
                variant="outline"
                size="sm"
                className="rounded-lg shadow-sm"
              >
                Back to Summary
              </Button>
              <DialogClose asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:bg-muted rounded-full"
                >
                  <X className="w-5 h-5" />
                </Button>
              </DialogClose>
            </div>
          </div>
          <div className="flex-1 overflow-auto bg-white rounded-b-2xl">
            <iframe
              srcDoc={fullReportHtml}
              className="w-full min-h-[80vh] border-none"
              title="ClearVin Full Report"
              sandbox="allow-same-origin"
            />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 gap-0 border-0 rounded-2xl shadow-2xl overflow-hidden bg-background [&>button.absolute]:hidden">
        {/* Header */}
        <div className="bg-gradient-to-b from-muted/50 to-background border-b border-border p-5 sm:p-6 pb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Vehicle Intelligence Report
              </p>
              {decodedInfo ? (
                <>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground leading-none">
                    {decodedInfo.year} {decodedInfo.make} {decodedInfo.model}
                  </h2>
                  {decodedInfo.trim !== "N/A" && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {decodedInfo.trim}
                    </p>
                  )}
                </>
              ) : (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground leading-none">
                  VIN Decoded
                </h2>
              )}
              <div className="inline-block mt-2">
                <Badge
                  variant="secondary"
                  className="font-mono text-xs bg-muted/80"
                >
                  {vin}
                </Badge>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Button
                onClick={handleDownloadPDF}
                variant="outline"
                size="sm"
                className="rounded-lg shadow-sm gap-2 hidden sm:flex"
              >
                <Download className="w-4 h-4 text-muted-foreground" />
                <span>Download PDF</span>
              </Button>
              <Button
                onClick={handleDownloadPDF}
                variant="outline"
                size="icon"
                className="rounded-lg shadow-sm sm:hidden flex"
              >
                <Download className="w-4 h-4 text-muted-foreground" />
              </Button>
              <DialogClose asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-muted-foreground hover:bg-muted rounded-full ml-1"
                >
                  <X className="w-5 h-5" />
                </Button>
              </DialogClose>
            </div>
          </div>

          {/* Error States for Full Report */}
          {reportError === "login_required" && (
            <div className="my-5 mx-5 border border-amber-200 bg-amber-50 dark:border-amber-900/30 dark:bg-amber-950/20 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-full">
                  <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-amber-900 dark:text-amber-300">
                    Sign In Required
                  </p>
                  <p className="text-xs text-amber-700/80 dark:text-amber-400/80">
                    You must be logged in to purchase a full history report.
                  </p>
                </div>
              </div>
              <Button
                onClick={() => {
                  onClose();
                  if (onShowAuthModal) onShowAuthModal();
                }}
                className="rounded-lg shadow-sm whitespace-nowrap"
              >
                Sign In / Sign Up
              </Button>
            </div>
          )}

          {reportError === "no_credits" && (
            <div className="my-5 mx-5 border border-destructive/30 bg-destructive/5 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-destructive/10 rounded-full">
                  <DollarSign className="w-5 h-5 text-destructive flex-shrink-0" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Insufficient Credits
                  </p>
                  <p className="text-xs text-muted-foreground">
                    You need at least 1 credit to generate a full report.
                  </p>
                </div>
              </div>
              <Button
                onClick={() => { onClose(); router.push("/checkout"); }}
                className="rounded-lg shadow-sm whitespace-nowrap"
              >
                Buy Credits
              </Button>
            </div>
          )}

          {reportError === "api_error" && (
            <div className="my-5 mx-5 border border-destructive/30 bg-destructive/5 p-4 rounded-xl flex items-center gap-3">
              <div className="p-2 bg-destructive/10 rounded-full">
                <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Failed to Fetch Report
                </p>
                <p className="text-xs text-muted-foreground">
                  There was an issue processing your request with ClearVin.
                  Please try again later.
                </p>
              </div>
            </div>
          )}

          {/* Get Full Report CTA */}
          {!reportError && (
            <div className="my-5 mx-5 border border-primary/20 bg-primary/5 p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-full">
                  <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">
                    Get Full History Report
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Accidents, title records, ownership & more (Cost: 1 Credit)
                  </p>
                </div>
              </div>
              <Button
                onClick={handleGetFullReport}
                disabled={isLoadingFullReport}
                className="rounded-full shadow-md gap-2 w-full sm:w-auto font-semibold px-6"
              >
                {isLoadingFullReport ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    Get Report <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        <ScrollArea className="max-h-[calc(90vh-240px)] px-5 sm:px-6 pb-6">
          <div ref={contentRef} className="space-y-6">
            {/* ClearVin Vehicle Specs Card */}
            {decodedInfo && (
              <div className="bg-card border border-border shadow-sm rounded-2xl p-5 sm:p-6 mt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                  Vehicle Specifications
                </p>

                <div className="flex flex-col sm:flex-row gap-6">
                  {/* Preview Image */}
                  {clearVinPreview?.previewImageURL && (
                    <div className="sm:w-56 flex-shrink-0">
                      <div className="border border-border rounded-xl overflow-hidden bg-muted/30 shadow-inner">
                        <img
                          src={clearVinPreview.previewImageURL}
                          alt={`${decodedInfo.year} ${decodedInfo.make} ${decodedInfo.model}`}
                          className="w-full h-auto object-cover aspect-video sm:aspect-auto"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      </div>
                      {clearVinPreview.imagesAmount > 0 && (
                        <p className="text-xs font-medium text-muted-foreground mt-3 text-center flex items-center justify-center gap-1.5 bg-muted/50 py-1.5 rounded-lg border border-border/50">
                          <ImageIcon className="w-3.5 h-3.5 text-muted-foreground/80" />
                          {clearVinPreview.imagesAmount} photos available
                        </p>
                      )}
                    </div>
                  )}

                  {/* Spec Grid */}
                  <div className="flex-1 bg-muted/20 border border-border rounded-xl divide-y divide-border/50">
                    {[
                      { label: "Make", value: decodedInfo.make },
                      { label: "Model", value: decodedInfo.model },
                      { label: "Year", value: decodedInfo.year },
                      { label: "Trim", value: decodedInfo.trim },
                      {
                        label: "Engine",
                        value: decodedInfo.engine || decodedInfo.engineType,
                      },
                      {
                        label: "Body Style",
                        value: decodedInfo.style || decodedInfo.bodyStyle,
                      },
                      {
                        label: "Made In",
                        value: decodedInfo.madeIn || decodedInfo.country,
                      },
                    ]
                      .filter((item) => item.value && item.value !== "N/A")
                      .map((item, i, arr) => (
                        <div
                          key={item.label}
                          className={cn(
                            "flex items-start justify-between p-3.5 hover:bg-muted/40 transition-colors",
                            i === 0 && "rounded-t-xl",
                            i === arr.length - 1 && "rounded-b-xl",
                          )}
                        >
                          <p className="text-sm text-muted-foreground flex-shrink-0 w-[40%] font-medium">
                            {item.label}
                          </p>
                          <p className="font-semibold text-foreground text-sm text-right flex-1">
                            {item.value}
                          </p>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Pricing Row */}
                {(decodedInfo.msrp !== "N/A" ||
                  decodedInfo.invoice !== "N/A") && (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {decodedInfo.msrp !== "N/A" && (
                      <div className="border border-border p-4 bg-muted/5">
                        <div className="flex items-center gap-2 mb-1">
                          <DollarSign className="w-3.5 h-3.5 text-muted-foreground" />
                          <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
                            MSRP
                          </p>
                        </div>
                        <p className="text-lg font-black tracking-tight">
                          {decodedInfo.msrp}
                        </p>
                      </div>
                    )}
                    {decodedInfo.invoice !== "N/A" && (
                      <div className="border border-border p-4 bg-muted/5">
                        <div className="flex items-center gap-2 mb-1">
                          <DollarSign className="w-3.5 h-3.5 text-muted-foreground" />
                          <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
                            Invoice
                          </p>
                        </div>
                        <p className="text-lg font-black tracking-tight">
                          {decodedInfo.invoice}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Auction History Count */}
                {clearVinPreview &&
                  clearVinPreview.auctionHistoryRecords > 0 && (
                    <div className="mt-6 border border-destructive/20 bg-destructive/5 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div className="p-2 bg-destructive/10 rounded-full">
                        <AlertTriangle className="w-6 h-6 text-destructive flex-shrink-0" />
                      </div>
                      <div>
                        <p className="text-base font-bold text-destructive">
                          {clearVinPreview.auctionHistoryRecords} Auction Record
                          {clearVinPreview.auctionHistoryRecords > 1 ? "s" : ""}{" "}
                          Found
                        </p>
                        <p className="text-sm text-destructive/80 mt-0.5">
                          This vehicle has appeared in salvage or insurance
                          auction records. Get the full report to see details.
                        </p>
                      </div>
                    </div>
                  )}
              </div>
            )}

            {/* NHTSA Vehicle Spec Categories */}
            {categoryOrder.map((categoryKey) => {
              const categoryResults = groupedResults[categoryKey];
              if (!categoryResults?.length) return null;
              const config = categoryConfig[categoryKey];

              return (
                <div
                  key={categoryKey}
                  className="bg-card border border-border shadow-sm rounded-2xl p-5 sm:p-6"
                >
                  <div className="flex items-center gap-3 mb-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {config.label}
                    </p>
                    <Badge
                      variant="secondary"
                      className="rounded-full text-[10px] h-5 px-1.5"
                    >
                      {categoryResults.length}
                    </Badge>
                  </div>

                  <div className="border border-border/80 bg-muted/10 rounded-xl divide-y divide-border/50">
                    {categoryResults.map((result, index, arr) => (
                      <div
                        key={`${result.VariableId}-${index}`}
                        className={cn(
                          "flex flex-col sm:flex-row sm:items-start justify-between p-3.5 hover:bg-muted/40 transition-colors gap-1 sm:gap-4",
                          index === 0 && "rounded-t-xl",
                          index === arr.length - 1 && "rounded-b-xl",
                        )}
                      >
                        <p className="text-sm text-muted-foreground flex-shrink-0 sm:w-[45%] font-medium">
                          {result.Variable}
                        </p>
                        <p className="font-semibold text-foreground text-sm sm:text-right flex-1 break-words">
                          {result.Value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Safety Recalls (Moved to Bottom) */}
            <div className="bg-card border border-border shadow-sm rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Safety Recalls
                </p>
                {recalls.length > 0 ? (
                  <Badge
                    variant="destructive"
                    className="rounded-full px-2.5 font-semibold text-xs border border-destructive/20 shadow-sm"
                  >
                    {recalls.length} RECORD{recalls.length > 1 ? "S" : ""} FOUND
                  </Badge>
                ) : (
                  <Badge
                    variant="secondary"
                    className="rounded-full px-2.5 font-semibold text-xs border-border bg-muted/60 text-muted-foreground"
                  >
                    CLEAR
                  </Badge>
                )}
              </div>

              {recalls.length > 0 ? (
                <div className="border border-border/80 rounded-xl overflow-hidden divide-y divide-border/50">
                  {recalls.map((recall, index) => (
                    <RecallItem
                      key={`${recall.NHTSACampaignNumber}-${index}`}
                      recall={recall}
                      index={index}
                    />
                  ))}
                </div>
              ) : (
                <div className="border border-border/80 bg-muted/20 rounded-xl p-5 flex items-start gap-4">
                  <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-full mt-0.5">
                    <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-foreground">
                      No recalls on record
                    </p>
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                      Based on NHTSA data for this vehicle. Always check with
                      the manufacturer for the most up-to-date information.
                    </p>
                  </div>
                </div>
              )}
              <p className="text-[11px] text-muted-foreground mt-4 text-center">
                Data sources: ClearVin API / NHTSA Database
              </p>
            </div>
          </div>
        </ScrollArea>

        {/* Bottom CTA */}
        <div className="border-t border-border bg-muted/30 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-foreground font-semibold text-center sm:text-left">
            Need full accident & title history?
          </p>
          <Button
            onClick={handleGetFullReport}
            disabled={isLoadingFullReport}
            className="rounded-full shadow-md gap-2 w-full sm:w-auto font-semibold px-6"
          >
            {isLoadingFullReport ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading...
              </>
            ) : (
              <>
                Get Full Report <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VinResultModal;
