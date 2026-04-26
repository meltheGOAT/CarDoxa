"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="w-14 h-14 border-2 border-destructive/30 flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-6 h-6 text-destructive/60" />
        </div>
        <p className="text-[10px] font-mono text-muted-foreground tracking-[0.3em] uppercase mb-4">
          Something went wrong
        </p>
        <h1 className="text-3xl font-black tracking-tighter text-foreground mb-4">
          Unexpected Error
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed mb-10">
          We encountered an unexpected issue. This has been logged and our team
          will look into it. You can try again or return to the homepage.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            onClick={reset}
            className="rounded-none h-12 text-[10px] font-black uppercase tracking-[0.2em] px-8"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-2" />
            Try Again
          </Button>
          <Button
            variant="outline"
            onClick={() => (window.location.href = "/")}
            className="rounded-none h-12 text-[10px] font-black uppercase tracking-[0.2em] px-8 border-foreground"
          >
            Go Home
          </Button>
        </div>
      </div>
    </div>
  );
}
