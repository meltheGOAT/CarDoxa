"use client";

import React from "react";

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
            
      <main className="flex-1 pt-32 pb-20 container max-w-4xl">
        <div className="space-y-12">
          <header className="space-y-4">
            <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">Legal Documentation</p>
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-foreground">
              Terms of Service
            </h1>
            <p className="text-sm text-muted-foreground">Last updated: April 19, 2026</p>
          </header>

          <div className="prose prose-sm md:prose-base prose-invert max-w-none text-muted-foreground space-y-8">
            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">1. Acceptance of Terms</h2>
              <p>
                By accessing and using CarDoxa, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services. These terms apply to all visitors, users, and others who access the Service.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">2. Description of Service</h2>
              <p>
                CarDoxa provides vehicle history reports, VIN decoding, and market value estimations based on third-party data sources. We do not own the vehicles listed and are not responsible for the actual condition of any vehicle.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">3. User Responsibilities</h2>
              <p>
                You represent that you are of legal age to form a binding contract. You agree to:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Provide accurate information during account registration.</li>
                <li>Maintain the confidentiality of your account credentials.</li>
                <li>Use the reports for personal or legitimate business evaluation purposes only.</li>
                <li>Not attempt to crawl, scrape, or reverse-engineer our platform.</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">4. Accuracy of Information</h2>
              <p>
                Vehicle history reports are generated from data aggregated from various public and private sources (e.g., NHTSA, NMVTIS). While we strive for accuracy, CarDoxa does not guarantee that the information is 100% complete or current. We strongly recommend a physical inspection by a qualified mechanic before any vehicle purchase.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">5. Payments and Credits</h2>
              <p>
                Credits purchased on CarDoxa are non-refundable unless specified otherwise by local law. Reports are provided on a "per-credit" basis and remain accessible in your dashboard for the duration specified in your plan.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">6. Limitation of Liability</h2>
              <p>
                In no event shall CarDoxa be liable for any indirect, incidental, special, or consequential damages resulting from the use or inability to use the Service, including but not limited to financial loss from vehicle purchases.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">7. Changes to Terms</h2>
              <p>
                We reserve the right to modify these terms at any time. We will provide notice of significant changes by updating the "Last updated" date or via email.
              </p>
            </section>
          </div>
        </div>
      </main>

          </div>
  );
};

export default TermsOfService;
