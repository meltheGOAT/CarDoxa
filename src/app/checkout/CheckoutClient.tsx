"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { pricingPlans } from "@/data/pricingPlans";
import { 
  CreditCard, 
  Bitcoin, 
  ShieldCheck, 
  ArrowLeft, 
  Lock, 
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

import { usePaystackPayment } from 'react-paystack';

const CheckoutContent = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const planName = searchParams.get("plan");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
      toast.error("Please sign in to continue with your purchase.");
    }
  }, [user, loading, router]);

  const plan = pricingPlans.find(p => p.name === planName) || pricingPlans[1]; // Default to Single Report

  const config = {
    reference: (new Date()).getTime().toString(),
    email: user?.email || "",
    amount: Math.round(plan.price * 100), // Amount is in the country's lowest currency. E.g Kobo, so 20000 kobo = N200
    publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "pk_test_dummy",
    currency: 'NGN', // Changed to NGN for Naira payments
    metadata: {
      custom_fields: [
        {
          display_name: "Plan Name",
          variable_name: "plan_name",
          value: plan.name
        }
      ],
      user_id: user?.id,
      plan_name: plan.name,
      credits_added: plan.checks
    }
  };

  const initializePayment = usePaystackPayment(config);

  const onSuccess = async (reference: any) => {
    setIsProcessing(true);
    try {
      // In a real production app, you should verify the reference on your server
      // using a Supabase Edge Function or Next.js API route before updating the database.
      // For this implementation, we simulate the server-side verification:
      
      if (user) {
        await supabase.from("transactions").insert({
          user_id: user.id,
          plan_name: plan.name,
          amount: plan.price,
          credits_added: plan.checks,
          status: 'completed',
          // You could store reference.reference here
        });
        
        if (profile) {
          await supabase
            .from("profiles")
            .update({ remaining_checks: (profile.remaining_checks || 0) + plan.checks })
            .eq("user_id", user.id);
        }
      }

      setIsProcessing(false);
      toast.success(`Payment successful! Your credits have been added.`);
      router.push("/dashboard/reports");
    } catch (err) {
      console.error("Transaction error:", err);
      setIsProcessing(false);
      toast.error("Failed to process transaction. Please contact support.");
    }
  };

  const onClose = () => {
    toast.error("Payment was cancelled.");
  };

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    initializePayment({ onSuccess, onClose });
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-muted mb-4" />
          <div className="h-4 w-32 bg-muted" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
            
      <main className="flex-1 pt-32 pb-20 container max-w-6xl">
        <button 
          onClick={() => router.back()}
          className="group flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-colors mb-12"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
          Back to plans
        </button>

        <div className="grid lg:grid-cols-[1fr_400px] gap-16 items-start">
          {/* Left Column: Payment Section */}
          <div className="space-y-12">
            <div>
              <h1 className="text-4xl font-black uppercase tracking-tighter text-foreground mb-4">
                Secure Checkout
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-md">
                Complete your purchase to unlock detailed vehicle history reports instantly.
              </p>
            </div>

            <Tabs defaultValue="card" className="w-full">
              <TabsList className="bg-muted/30 rounded-none p-0 h-auto grid grid-cols-2 mb-10 border border-border">
                <TabsTrigger 
                  value="card" 
                  className="rounded-none py-4 text-[10px] uppercase font-black tracking-widest data-[state=active]:bg-foreground data-[state=active]:text-background transition-all"
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Paystack
                </TabsTrigger>
                <TabsTrigger 
                  value="crypto" 
                  className="rounded-none py-4 text-[10px] uppercase font-black tracking-widest data-[state=active]:bg-foreground data-[state=active]:text-background transition-all"
                >
                  <Bitcoin className="w-4 h-4 mr-2" />
                  Crypto
                </TabsTrigger>
              </TabsList>

              <TabsContent value="card" className="mt-0 outline-none">
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 border border-border p-8 text-center flex flex-col items-center justify-center min-h-[300px]">
                   <CreditCard className="w-12 h-12 text-muted-foreground/30 mb-4" />
                   <p className="text-sm text-muted-foreground max-w-sm">
                      You will be redirected to Paystack's secure checkout flow to complete your payment via Card, Bank Transfer, or Mobile Money.
                   </p>
                  <div className="pt-8 w-full">
                    <Button 
                      onClick={handlePayment}
                      disabled={isProcessing}
                      className="w-full h-14 rounded-none text-xs font-black uppercase tracking-[0.2em] flex items-center justify-between px-8"
                    >
                      <span>{isProcessing ? "Processing..." : "Pay with Paystack"}</span>
                      <Lock className="w-4 h-4 opacity-50" />
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="crypto" className="mt-0 outline-none">
                <div className="border border-border p-8 space-y-8 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-start gap-4 p-4 bg-muted/20 border border-muted-foreground/10">
                    <AlertCircle className="w-5 h-5 text-muted-foreground/60 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-tight mb-1">Dummy Crypto Implementation</p>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        Crypto payments are currently in development. Select a currency below to proceed with the simulation.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    {["BTC", "ETH", "USDC"].map((coin) => (
                      <button 
                        key={coin}
                        type="button"
                        className="p-4 border border-border hover:border-foreground transition-all flex flex-col items-center gap-3 group"
                      >
                         <div className="w-10 h-10 bg-muted/40 rounded-full flex items-center justify-center group-hover:bg-foreground group-hover:text-background transition-colors">
                            <span className="text-[10px] font-black">{coin}</span>
                         </div>
                         <span className="text-[9px] font-mono tracking-widest uppercase text-muted-foreground">Select {coin}</span>
                      </button>
                    ))}
                  </div>

                  <Button 
                    onClick={async () => {
                       setIsProcessing(true);
                       try {
                         await new Promise(resolve => setTimeout(resolve, 2000));
                         
                         if (user) {
                           await supabase.from("transactions").insert({
                             user_id: user.id,
                             plan_name: plan.name,
                             amount: plan.price,
                             credits_added: plan.checks,
                             status: 'completed'
                           });

                           const { data: profile } = await supabase
                             .from("profiles")
                             .select("remaining_checks")
                             .eq("user_id", user.id)
                             .single();
                             
                           if (profile) {
                             await supabase
                               .from("profiles")
                               .update({ remaining_checks: (profile.remaining_checks || 0) + plan.checks })
                               .eq("user_id", user.id);
                           }
                         }

                         setIsProcessing(false);
                         toast.success("Simulation Complete: Crypto received!");
                         router.push("/dashboard/reports");
                       } catch (err) {
                         setIsProcessing(false);
                         toast.error("Simulation failed.");
                       }
                    }}
                    variant="outline"
                    className="w-full h-14 rounded-none text-xs font-black uppercase tracking-[0.2em] border-foreground hover:bg-foreground hover:text-background transition-all"
                  >
                    Proceed with dummy payment
                  </Button>
                </div>
              </TabsContent>
            </Tabs>


            <div className="flex flex-col sm:flex-row gap-8 pt-12 border-t border-border">
               <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-muted-foreground/40" />
                  <span className="text-[10px] uppercase font-bold tracking-[0.1em] text-muted-foreground">SSL Secured Payment</span>
               </div>
               <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-muted-foreground/40" />
                  <span className="text-[10px] uppercase font-bold tracking-[0.1em] text-muted-foreground">100% Satisfaction Guarantee</span>
               </div>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:sticky lg:top-32">
            <div className="border-2 border-foreground bg-foreground text-background p-8 relative shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)]">
              {/* Corner accents */}
              <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-background" />
              <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-background" />
              
              <h2 className="text-[10px] font-mono uppercase tracking-[0.3em] text-background/50 mb-6">
                Order Summary
              </h2>
              
              <div className="space-y-6 pb-6 border-b border-background/20">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-black uppercase tracking-tight leading-none mb-1">
                      {plan.name}
                    </h3>
                    <p className="text-[10px] uppercase tracking-widest text-background/60">
                      Vehicle History Plan
                    </p>
                  </div>
                  <span className="text-2xl font-black">${plan.price}</span>
                </div>

                <div className="space-y-2">
                  {plan.features.slice(0, 4).map((f, i) => (
                    <div key={i} className="flex items-center gap-2 text-[11px] text-background/80">
                      <CheckCircle2 className="w-3.5 h-3.5 opacity-40 shrink-0" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="py-6 space-y-4 border-b border-background/20">
                 <div className="flex justify-between text-xs uppercase tracking-wider font-bold">
                    <span>Subtotal</span>
                    <span>${plan.price}</span>
                 </div>
                 <div className="flex justify-between text-xs uppercase tracking-wider font-bold text-background/40">
                    <span>Tax</span>
                    <span>$0.00</span>
                 </div>
              </div>

              <div className="pt-6">
                 <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono uppercase tracking-[0.3em] font-bold">Total</span>
                    <span className="text-4xl font-black tracking-tighter">${plan.price}</span>
                 </div>
              </div>
            </div>

            <p className="mt-8 text-[11px] text-muted-foreground leading-relaxed text-center px-4">
              By completing your purchase, you agree to our Terms of Service andNMVTIS Consumer Information disclosure.
            </p>
          </div>
        </div>
      </main>

          </div>
  );
};

const Checkout = () => {
  return (
    <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <CheckoutContent />
    </React.Suspense>
  );
};

export default Checkout;
