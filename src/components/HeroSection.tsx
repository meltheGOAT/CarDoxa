import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Loader2, ArrowRight } from "lucide-react";
import { useVinDecoder } from "@/hooks/useVinDecoder";
import VinResultModal from "./VinResultModal";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const HeroSection = () => {
  const {
    vin,
    setVin,
    isDecoding,
    allResults,
    recalls,
    auctionResults,
    isCheckingAuctions,
    isModalOpen,
    setIsModalOpen,
    error,
    handleDecode,
  } = useVinDecoder();

  const { ref: leftRef, isVisible: leftVisible } = useScrollAnimation({ threshold: 0.2 });
  const { ref: rightRef, isVisible: rightVisible } = useScrollAnimation({ threshold: 0.2 });

  return (
    <section className="min-h-screen flex items-center px-4 sm:px-6 bg-background relative overflow-hidden pt-20 md:pt-24 lg:pt-0">
      {/* Animated grid lines */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-px h-full bg-border/40" />
        <div className="absolute top-0 left-2/4 w-px h-full bg-border/40 hidden sm:block" />
        <div className="absolute top-0 left-3/4 w-px h-full bg-border/40" />
        <div className="absolute top-1/3 left-0 w-full h-px bg-border/40" />
        <div className="absolute top-2/3 left-0 w-full h-px bg-border/40" />
      </div>

      {/* Large decorative text */}
      <div className="absolute -right-8 top-1/2 -translate-y-1/2 pointer-events-none select-none hidden lg:block">
        <span className="text-[20rem] font-black text-foreground/[0.02] leading-none tracking-tighter">
          VIN
        </span>
      </div>

      <div className="container relative z-10">
        <div className="grid lg:grid-cols-2 gap-10 sm:gap-12 lg:gap-20 items-center">
          {/* Left — Content */}
          <div
            ref={leftRef}
            className={`transition-all duration-700 ease-out ${
              leftVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >

            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-foreground leading-[0.9] tracking-tighter mb-6 sm:mb-8">
              Don't
              <br />
              buy
              <br />
              <span className="text-muted-foreground italic font-light">blind.</span>
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed mb-8 sm:mb-12">
              Run any VIN through 900+ databases instantly.
              Accidents, recalls, ownership — everything surfaces.
            </p>

            {/* Stats row */}
            <div className="flex gap-8 sm:gap-12">
              {[
                { value: "900+", label: "Databases" },
                { value: "50K+", label: "Users" },
                { value: "<3s", label: "Results" },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className={`transition-all duration-500 ease-out ${
                    leftVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                  }`}
                  style={{ transitionDelay: `${400 + i * 150}ms` }}
                >
                  <div className="text-xl sm:text-2xl font-black text-foreground tracking-tight">{stat.value}</div>
                  <div className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — VIN Input Card */}
          <div
            ref={rightRef}
            className={`transition-all duration-700 ease-out delay-200 ${
              rightVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <div className="border border-border bg-card p-6 sm:p-8 md:p-10 relative">
              {/* Corner accents */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-foreground" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-foreground" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-foreground" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-foreground" />

              <div className="text-xs font-semibold tracking-widest uppercase text-muted-foreground mb-6">
                Vehicle Lookup
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground mb-2 block font-medium">
                    VIN Number
                  </label>
                  <Input
                    type="text"
                    placeholder="Enter 17-character VIN"
                    value={vin}
                    onChange={(e) => setVin(e.target.value)}
                    className="h-12 sm:h-14 font-mono text-base sm:text-lg tracking-[0.2em] sm:tracking-[0.3em] uppercase bg-background border-border text-center"
                    maxLength={17}
                  />
                  <div className="flex justify-between mt-2 text-[10px] text-muted-foreground px-1">
                    <span>{error && <span className="text-foreground">{error}</span>}</span>
                    <span className="font-mono">{vin.length}/17</span>
                  </div>
                </div>

                <Button
                  className="w-full h-12 sm:h-14 gap-3 text-xs sm:text-sm font-semibold tracking-wide uppercase"
                  onClick={handleDecode}
                  disabled={isDecoding || vin.length !== 17}
                >
                  {isDecoding ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Scanning Databases
                    </>
                  ) : (
                    <>
                      Run Full Check
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>

              <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-border">
                <p className="text-[10px] sm:text-[11px] text-muted-foreground leading-relaxed">
                  Sources include NHTSA, NMVTIS, insurance databases, and auction records.
                  Find your VIN on the dashboard, door jamb, or vehicle documents.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <VinResultModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        vin={vin}
        results={allResults}
        recalls={recalls}
      />
    </section>
  );
};

export default HeroSection;
