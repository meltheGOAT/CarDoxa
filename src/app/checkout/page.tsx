import dynamic from "next/dynamic";
import React from "react";

// Dynamically import the checkout client with SSR disabled
// This prevents 'window is not defined' errors from react-paystack during build
const CheckoutClient = dynamic(() => import("./CheckoutClient"), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-pulse flex flex-col items-center">
        <div className="w-12 h-12 bg-muted mb-4" />
        <div className="h-4 w-32 bg-muted" />
      </div>
    </div>
  ),
});

export default function CheckoutPage() {
  return <CheckoutClient />;
}
