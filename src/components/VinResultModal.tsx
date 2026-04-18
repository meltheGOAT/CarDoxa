import { useRef, useState } from "react";
import { X, Download, Car, Settings, Factory, Shield, Info, AlertTriangle, ExternalLink, Gavel, CheckCircle2, ChevronDown, FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import jsPDF from "jspdf";
import type { RecallRecord } from "@/hooks/useVinDecoder";

const RecallItem = ({ recall, index }: { recall: RecallRecord; index: number }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="border-b border-border last:border-b-0">
        <CollapsibleTrigger className="w-full p-4 flex items-start gap-4 hover:bg-muted/50 transition-colors cursor-pointer text-left">
          <span className="font-mono text-xs text-muted-foreground mt-1 w-6 flex-shrink-0">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-foreground text-sm uppercase tracking-wide">{recall.Component}</p>
            <p className="text-xs text-muted-foreground font-mono mt-1">
              #{recall.NHTSACampaignNumber}
              {recall.ReportReceivedDate && ` — ${new Date(recall.ReportReceivedDate).toLocaleDateString()}`}
            </p>
          </div>
          <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 flex-shrink-0 mt-1 ${isOpen ? "rotate-180" : ""}`} />
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-4 pb-4 pl-14 space-y-3 text-sm">
            {recall.Summary && (
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1">Summary</p>
                <p className="text-foreground/80 leading-relaxed">{recall.Summary}</p>
              </div>
            )}
            {recall.Consequence && (
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1">Risk</p>
                <p className="text-foreground/80 leading-relaxed">{recall.Consequence}</p>
              </div>
            )}
            {recall.Remedy && (
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1">Remedy</p>
                <p className="text-foreground/80 leading-relaxed">{recall.Remedy}</p>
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
}

const categoryConfig: Record<string, { label: string; icon: any; variableIds: number[] }> = {
  general: { label: "General", icon: Car, variableIds: [26, 28, 29, 39, 5, 14, 38, 109, 110, 111] },
  engine: { label: "Engine & Powertrain", icon: Settings, variableIds: [9, 11, 12, 13, 17, 18, 21, 22, 23, 24, 25, 37, 62, 63, 64, 66, 67, 71, 125, 126, 127, 128, 129, 136, 137, 146, 149, 150, 151] },
  manufacturing: { label: "Manufacturing", icon: Factory, variableIds: [10, 27, 31, 33, 34, 75, 76, 77, 145, 156] },
  safety: { label: "Safety Systems", icon: Shield, variableIds: [55, 56, 57, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 116, 117, 118, 119, 120, 121, 122, 123, 124, 130, 131, 132, 133, 134, 135, 138, 139, 140, 141, 142, 143, 144, 147, 148, 153, 155, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184] },
  other: { label: "Other", icon: Info, variableIds: [] },
};

const getCategoryForVariable = (variableId: number): string => {
  for (const [category, config] of Object.entries(categoryConfig)) {
    if (category !== "other" && config.variableIds.includes(variableId)) return category;
  }
  return "other";
};

const isValidValue = (value: string | null): boolean => {
  if (!value) return false;
  return !["not applicable", "not available", "unknown"].includes(value.toLowerCase().trim());
};

const VinResultModal = ({ isOpen, onClose, vin, results, recalls = [] }: VinResultModalProps) => {
  const contentRef = useRef<HTMLDivElement>(null);

  const filteredResults = results.filter((r) => isValidValue(r.Value));
  const groupedResults = filteredResults.reduce((acc, result) => {
    const cat = getCategoryForVariable(result.VariableId);
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(result);
    return acc;
  }, {} as Record<string, VinResult[]>);

  const categoryOrder = ["general", "engine", "manufacturing", "safety", "other"];

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth - 2 * margin;
    let yPosition = 20;

    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("VIN Decode Report", pageWidth / 2, yPosition, { align: "center" });
    yPosition += 10;
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`VIN: ${vin}`, pageWidth / 2, yPosition, { align: "center" });
    yPosition += 5;
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth / 2, yPosition, { align: "center" });
    yPosition += 15;
    doc.setDrawColor(200);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 10;

    if (recalls.length > 0) {
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(200, 50, 50);
      doc.text(`Safety Recalls (${recalls.length} found)`, margin, yPosition);
      yPosition += 8;
      doc.setTextColor(0, 0, 0);
      recalls.forEach((recall, index) => {
        if (yPosition > 260) { doc.addPage(); yPosition = 20; }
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

    categoryOrder.forEach((categoryKey) => {
      const categoryResults = groupedResults[categoryKey];
      if (!categoryResults?.length) return;
      const config = categoryConfig[categoryKey];
      if (yPosition > 270) { doc.addPage(); yPosition = 20; }
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(0, 100, 200);
      doc.text(config.label, margin, yPosition);
      yPosition += 8;
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      categoryResults.forEach((result) => {
        if (yPosition > 280) { doc.addPage(); yPosition = 20; }
        const maxLabelWidth = 70;
        const maxValueWidth = contentWidth - maxLabelWidth - 5;
        doc.setFont("helvetica", "bold");
        const labelLines = doc.splitTextToSize(`${result.Variable}:`, maxLabelWidth);
        doc.text(labelLines, margin, yPosition);
        doc.setFont("helvetica", "normal");
        const valueLines = doc.splitTextToSize(result.Value || "N/A", maxValueWidth);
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
      doc.text(`Page ${i} of ${pageCount} - CarDoxa`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: "center" });
    }
    doc.save(`VIN-Report-${vin}.pdf`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 gap-0 border-2 border-foreground rounded-none sm:rounded-none overflow-hidden">
        {/* Brutalist Header */}
        <div className="bg-foreground text-background p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-background/50">Vehicle Intelligence Report</p>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight leading-none">
                VIN Decoded
              </h2>
              <p className="font-mono text-sm tracking-[0.2em] text-background/70 mt-2">{vin}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Button
                onClick={handleDownloadPDF}
                variant="outline"
                size="sm"
                className="border-background/30 text-background bg-transparent hover:bg-background hover:text-foreground rounded-none font-mono text-xs uppercase tracking-wider gap-2"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">PDF</span>
              </Button>
              <DialogClose asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-background hover:bg-background/10 rounded-none">
                  <X className="w-4 h-4" />
                </Button>
              </DialogClose>
            </div>
          </div>

          {/* Get Full Report CTA — top prominent */}
          <div className="mt-5 border border-background/20 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-background/70 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-background">Get Full History Report</p>
                <p className="text-xs text-background/50">Accidents, title records, ownership & more</p>
              </div>
            </div>
            <Button className="bg-background text-foreground hover:bg-background/90 rounded-none font-mono text-xs uppercase tracking-wider gap-2 w-full sm:w-auto">
              Get Report <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        <ScrollArea className="max-h-[calc(90vh-220px)]">
          <div ref={contentRef} className="divide-y divide-border">

            {/* Auction Links */}
            <div className="p-5 sm:p-6">
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground mb-4">External Search</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {[
                  { name: "Copart", url: `https://www.copart.com/lotSearchResults?free=true&query=${vin}`, desc: "Auction listings" },
                  { name: "IAAI", url: `https://www.iaai.com/Search?Keyword=${vin}`, desc: "Auction listings" },
                ].map((site) => (
                  <a
                    key={site.name}
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 border border-border hover:border-foreground hover:bg-muted/50 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <Gavel className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                      <div>
                        <p className="font-semibold text-sm text-foreground">{site.name}</p>
                        <p className="text-xs text-muted-foreground">{site.desc}</p>
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                  </a>
                ))}
              </div>
            </div>

            {/* Safety Recalls */}
            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">Safety Recalls</p>
                {recalls.length > 0 ? (
                  <Badge variant="destructive" className="rounded-none font-mono text-[10px]">
                    {recalls.length} FOUND
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="rounded-none font-mono text-[10px] border border-border">
                    CLEAR
                  </Badge>
                )}
              </div>

              {recalls.length > 0 ? (
                <div className="border border-border">
                  {recalls.map((recall, index) => (
                    <RecallItem key={`${recall.NHTSACampaignNumber}-${index}`} recall={recall} index={index} />
                  ))}
                </div>
              ) : (
                <div className="border border-border p-4 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-foreground flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-sm text-foreground">No recalls on record</p>
                    <p className="text-xs text-muted-foreground">Based on NHTSA data for this vehicle.</p>
                  </div>
                </div>
              )}
              <p className="text-[10px] text-muted-foreground mt-3 font-mono">
                Source: NHTSA — for informational purposes only.
              </p>
            </div>

            {/* Vehicle Spec Categories */}
            {categoryOrder.map((categoryKey) => {
              const categoryResults = groupedResults[categoryKey];
              if (!categoryResults?.length) return null;
              const config = categoryConfig[categoryKey];
              const IconComponent = config.icon;

              return (
                <div key={categoryKey} className="p-5 sm:p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">{config.label}</p>
                    <span className="text-[10px] font-mono text-muted-foreground">({categoryResults.length})</span>
                  </div>

                  <div className="border border-border divide-y divide-border">
                    {categoryResults.map((result, index) => (
                      <div
                        key={`${result.VariableId}-${index}`}
                        className="flex items-start justify-between p-3 hover:bg-muted/30 transition-colors"
                      >
                        <p className="text-xs text-muted-foreground flex-shrink-0 w-[45%] pr-3 leading-relaxed">
                          {result.Variable}
                        </p>
                        <p className="font-medium text-foreground text-sm text-right flex-1 break-words">
                          {result.Value || <span className="text-muted-foreground italic">—</span>}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>

        {/* Bottom CTA */}
        <div className="border-t-2 border-foreground bg-foreground p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-background/70 text-center sm:text-left font-mono">
            Need full accident & title history?
          </p>
          <Button className="bg-background text-foreground hover:bg-background/90 rounded-none font-mono text-xs uppercase tracking-wider gap-2 w-full sm:w-auto">
            Get Full Report <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VinResultModal;
