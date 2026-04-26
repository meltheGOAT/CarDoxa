"use client";

import React from "react";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
            
      <main className="flex-1 pt-32 pb-20 container max-w-4xl">
        <div className="space-y-12">
          <header className="space-y-4">
            <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">Legal Documentation</p>
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-foreground">
              Privacy Policy
            </h1>
            <p className="text-sm text-muted-foreground">Last updated: April 19, 2026</p>
          </header>

          <div className="prose prose-sm md:prose-base prose-invert max-w-none text-muted-foreground space-y-8">
            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">1. Information We Collect</h2>
              <p>
                At CarDoxa, we collect information to provide better services to all our users. The types of personal information we collect include:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Account Information:</strong> Name, email address, and profile settings when you register.</li>
                <li><strong>Payment Information:</strong> Transaction details when you purchase reports (handled securely via Stripe/CoinPayments).</li>
                <li><strong>Usage Data:</strong> VIN numbers searched, report history, and interaction with our platform.</li>
                <li><strong>Technical Data:</strong> IP address, browser type, and device information for security and analytics.</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">2. How We Use Information</h2>
              <p>We use the collected information for purposes including:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>To provide and maintain our vehicle history reporting service.</li>
                <li>To process your transactions and manage your account balance.</li>
                <li>To notify you about changes to our service or security alerts.</li>
                <li>To improve our platform's performance and user experience.</li>
                <li>To communicate with you regarding support or promotional offers (with your consent).</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">3. Data Sharing and Disclosure</h2>
              <p>
                We do not sell your personal information to third parties. We may share data with:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Service Providers:</strong> Partners who help us decode VINs and process payments.</li>
                <li><strong>Legal Requirements:</strong> If required by law or to protect the rights and safety of CarDoxa and its users.</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">4. Data Security</h2>
              <p>
                We implement industry-standard security measures to protect your information. Your account is protected by encrypted passwords, and all transactions are handled via secure, encrypted channels.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">5. Your Rights</h2>
              <p>
                Depending on your location, you may have rights to access, correct, or delete your personal data. You can manage your profile settings directly in the CarDoxa dashboard or contact us for assistance.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold uppercase tracking-tight text-foreground border-b border-border pb-2">6. Contact Us</h2>
              <p>
                If you have any questions about this Privacy Policy, please contact our data protection team via the contact page.
              </p>
            </section>
          </div>
        </div>
      </main>

          </div>
  );
};

export default PrivacyPolicy;
