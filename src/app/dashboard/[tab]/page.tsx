"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  History, 
  CreditCard, 
  Settings, 
  FileText, 
  Plus, 
  FileQuestion,
  Receipt,
  LogOut,
  ChevronRight,
  User as UserIcon,
  Search,
  Swords,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import VinSearchCard from "@/components/VinSearchCard";
import { pricingPlans } from "@/data/pricingPlans";
import PricingCard from "@/components/PricingCard";
import VinResultModal from "@/components/VinResultModal";
import CompareTool from "@/components/CompareTool";
import { Suspense } from "react";
import { useTranslation } from "react-i18next";

interface NavItem {
  id: string;
  label: string;
  icon: any;
  href?: string;
}

const Dashboard = () => {
  const { t } = useTranslation();
  const params = useParams();
  const searchParams = useSearchParams();
  const tab = (params?.tab as string) || "transactions";
  const router = useRouter();
  const { user, profile, loading, signOut } = useAuth();
  
  const [reports, setReports] = useState<any[]>([]);
  const [battles, setBattles] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [fullName, setFullName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [autoVinReport, setAutoVinReport] = useState<{ html: string | null; error: string | null } | null>(null);
  const [isAutoFetching, setIsAutoFetching] = useState(false);
  const [fetchingReportId, setFetchingReportId] = useState<string | null>(null);
  const autoFetchedRef = useRef(false);

  useEffect(() => {
    if (profile?.full_name) {
      setFullName(profile.full_name);
    }
  }, [profile]);

  // Fetch reports and transactions
  const fetchData = async () => {
    if (!user) return;
    
    setIsDataLoading(true);
    try {
      const [reportsRes, transactionsRes, battlesRes] = await Promise.all([
        supabase
          .from("reports")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("transactions")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("comparisons")
          .select(`
            *,
            report_a:reports!report_a_id(year, make, model, vin),
            report_b:reports!report_b_id(year, make, model, vin)
          `)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
      ]);

      if (reportsRes.data) setReports(reportsRes.data);
      if (transactionsRes.data) setTransactions(transactionsRes.data);
      if (battlesRes.data) setBattles(battlesRes.data);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setIsDataLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: fullName })
        .eq("user_id", user.id);
      
      if (error) throw error;
      toast.success("Profile updated successfully");
    } catch (err) {
      console.error("Error updating profile:", err);
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      toast.success("Password reset link sent to your email");
    } catch (err) {
      console.error("Error sending reset link:", err);
      toast.error("Failed to send reset link");
    }
  };

  // Redirect to home if not logged in after loading
  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    } else if (user) {
      fetchData();
    }
  }, [user, loading, router]);

  // Auto-fetch report when redirected from checkout with ?autovin=VIN
  const autoVin = searchParams.get("autovin");
  useEffect(() => {
    if (!user || isDataLoading || autoFetchedRef.current || !autoVin) return;
    autoFetchedRef.current = true;

    const doAutoFetch = async () => {
      setIsAutoFetching(true);
      toast.loading(`Fetching your report for ${autoVin}...`, { id: "autofetch" });
      try {
        const { data, error: fnError } = await supabase.functions.invoke("fetch-report", {
          body: { vin: autoVin, format: "html" }
        });

        if (fnError) {
          toast.error("Failed to fetch report. Please search again.", { id: "autofetch" });
          return;
        }

        if (data?.status === "ok" && data?.html) {
          toast.success("Report ready!", { id: "autofetch" });
          // Find the matching report in our list (just fetched)
          const latestReports = await supabase
            .from("reports")
            .select("*")
            .eq("user_id", user.id)
            .eq("vin", autoVin)
            .order("created_at", { ascending: false })
            .limit(1);
          
          const matchingReport = latestReports.data?.[0];
          if (matchingReport) {
            setSelectedReport(matchingReport);
          } else {
            // Use a synthetic report object to open the modal
            setSelectedReport({ vin: autoVin, full_data: { specs: null, rawResults: [], recalls: [], html: data.html } });
          }
          setAutoVinReport({ html: data.html, error: null });
          setIsReportModalOpen(true);
          // Clean up URL without reloading
          router.replace("/dashboard/reports");
        } else if (data?.error === "no_credits") {
          toast.error("No credits available. Please purchase a plan.", { id: "autofetch" });
        } else {
          toast.error("Could not fetch report. Please try again.", { id: "autofetch" });
        }
      } catch (e) {
        console.error("Auto-fetch report error:", e);
        toast.error("An error occurred. Please try again.", { id: "autofetch" });
      } finally {
        setIsAutoFetching(false);
        // Refresh data to pick up any newly saved reports
        fetchData();
      }
    };

    doAutoFetch();
  }, [user, isDataLoading, autoVin]);

  // fetchFullReport for existing dashboard reports
  const fetchFullReportForDashboard = async (vinNumber: string, format: "html" | "pdf" = "html"): Promise<{ html: string | null; pdf?: string | null; error: string | null }> => {
    try {
      const { data, error: fnError } = await supabase.functions.invoke("fetch-report", {
        body: { vin: vinNumber, format: format }
      });

      if (fnError) {
        const status = (fnError as any).status || (fnError as any).context?.status;
        if (status === 402) return { html: null, error: "no_credits" };
        if (status === 401) return { html: null, error: "login_required" };
        return { html: null, error: "api_error" };
      }

      if (data?.error === "no_credits") return { html: null, error: "no_credits" };
      if (data?.status === "ok") {
        if (format === "pdf" && data.pdf) {
          return { html: null, pdf: data.pdf, error: null };
        }
        if (format === "html" && data.html) {
          return { html: data.html, error: null };
        }
      }
      return { html: null, error: "api_error" };
    } catch {
      return { html: null, error: "api_error" };
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-muted mb-4" />
          <div className="h-4 w-32 bg-muted" />
        </div>
      </div>
    );
  }

  const displayName = profile?.full_name || user.email?.split("@")[0] || "User";
  const initials = displayName.slice(0, 1).toUpperCase();
  const checksRemaining = profile?.remaining_checks ?? 0;

  const navItems: NavItem[] = [
    { id: "purchase", label: "Purchase reports", icon: CreditCard },
    { id: "reports", label: "My reports", icon: FileText },
    { id: "battles", label: "My Battles", icon: Swords },
    { id: "compare", label: "Compare VINs", icon: Search },
    { id: "transactions", label: "Transactions", icon: Receipt },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
            
      <div className="flex-1 container flex flex-col lg:flex-row pt-24 pb-12 gap-8 lg:gap-12 px-4 sm:px-6">
        {/* Sidebar - Desktop Only */}
        <aside className="w-64 hidden lg:flex flex-col gap-8 flex-shrink-0 animate-fade-in">
          {/* User Profile Info */}
          <div className="flex items-center gap-4 border border-border/50 p-4 bg-muted/5 transition-colors hover:bg-muted/10">
            <Avatar className="h-10 w-10 rounded-none shrink-0 ring-1 ring-border/20">
              <AvatarFallback className="bg-foreground text-background font-bold text-xs tracking-widest">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-bold text-xs truncate uppercase tracking-tighter text-foreground">{displayName}</p>
              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mt-0.5 truncate">{user.email}</p>
            </div>
          </div>

          <div className="space-y-1">
             <p className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/60 mb-4 px-1">{t("dashboard.menu")}</p>
             {/* Action Button */}
             <Button 
               onClick={() => router.push("/dashboard/reports")}
               className="w-full bg-foreground text-background hover:bg-foreground/90 rounded-none h-11 flex items-center justify-between px-5 group mb-6 transition-all duration-300"
             >
               <span className="text-[10px] font-bold uppercase tracking-widest">{t("dashboard.generateReport")}</span>
               <div className="w-5 h-5 flex items-center justify-center border border-background/20">
                  <Plus className="w-3 h-3 group-hover:rotate-90 transition-transform duration-300" />
               </div>
             </Button>

             {/* Navigation Menu */}
             <nav className="flex flex-col gap-0.5 overflow-hidden">
               {navItems.map((item) => (
                 <Link
                   key={item.id}
                   href={item.href || `/dashboard/${item.id}`}
                   className={cn(
                     "flex items-center justify-between px-4 py-3.5 text-[10px] uppercase tracking-[0.15em] font-bold transition-all duration-200 group border-l-2",
                     tab === item.id 
                       ? "bg-muted font-black border-foreground text-foreground" 
                       : "text-muted-foreground hover:text-foreground hover:bg-muted/30 border-transparent"
                   )}
                 >
                   <div className="flex items-center gap-4">
                     <item.icon className={cn(
                        "w-3.5 h-3.5 transition-colors",
                        tab === item.id ? "text-foreground" : "text-muted-foreground/60 group-hover:text-foreground"
                     )} />
                     <span>{t(`dashboard.nav.${item.id}`, item.label)}</span>
                   </div>
                   {tab === item.id && <ChevronRight className="w-3.5 h-3.5 text-foreground/40" />}
                 </Link>
               ))}
               
               <button
                 onClick={() => signOut()}
                 className="mt-6 flex items-center gap-4 px-4 py-3 text-[10px] uppercase tracking-[0.15em] font-bold text-muted-foreground/60 hover:text-destructive transition-colors group"
               >
                 <LogOut className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                 <span>{t("dashboard.logout")}</span>
               </button>
             </nav>
          </div>
        </aside>


        {/* Main Content Area */}
        <main className="flex-1 min-w-0">
          <div className="mb-6 lg:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter text-foreground">
              {t(`dashboard.nav.${tab}`, navItems.find(i => i.id === tab)?.label || "Dashboard")}
            </h1>
            
            {/* Balance Card */}
            <div className="flex items-center gap-4 px-4 py-3 border border-foreground/10 bg-muted/10">
               <div className="space-y-0.5">
                  <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest block leading-none">{t("dashboard.yourBalance")}</span>
                  <span className="text-xl font-black text-foreground tabular-nums leading-none">{checksRemaining} <span className="text-[10px] font-bold ml-1 opacity-40">{t("dashboard.reportsSuffix")}</span></span>
               </div>
               <div className="h-8 w-px bg-foreground/10 mx-2" />
               <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 text-[9px] uppercase font-bold tracking-widest hover:bg-foreground hover:text-background rounded-none"
                onClick={() => router.push("/dashboard/purchase")}
              >
                 {t("dashboard.addCredits")}
               </Button>
            </div>
          </div>

          {/* Mobile Tablet Navigation Tabs */}
          <div className="lg:hidden mb-8 -mx-4 sm:mx-0 overflow-x-auto no-scrollbar border-b border-border flex">
            {navItems.map((item) => (
              <Link
                key={item.id}
                href={item.href || `/dashboard/${item.id}`}
                className={cn(
                  "px-6 py-4 text-[10px] uppercase font-bold tracking-[0.15em] whitespace-nowrap border-b-2 transition-colors",
                  tab === item.id 
                    ? "border-foreground text-foreground" 
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {t(`dashboard.nav.${item.id}`, item.label)}
              </Link>
            ))}
          </div>

          {/* Search at the top - outside the main card for Reports tab */}
          {tab === "reports" && (
            <div className="mb-10 max-w-2xl animate-fade-in">
              <VinSearchCard title="Generate New Report" />
            </div>
          )}

          <div className="bg-card border-border shadow-sm min-h-[600px] flex flex-col p-4 sm:p-8 relative">
            {/* Texture overlay */}
            <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />

            {/* Transactions Section */}
            {tab === "transactions" && (
              <Tabs defaultValue="usage" className="w-full flex-1 flex flex-col relative z-10">
                <TabsList className="bg-muted/30 rounded-none p-0 h-auto border-b border-border w-fit mb-8 lg:mb-12 overflow-x-auto no-scrollbar max-w-full flex">
                  <TabsTrigger 
                    value="usage" 
                    className="rounded-none px-6 sm:px-8 py-3 text-[9px] sm:text-[10px] uppercase font-bold tracking-[0.2em] data-[state=active]:bg-foreground data-[state=active]:text-background transition-colors"
                  >
                    {t("dashboard.usageHistory")}
                  </TabsTrigger>
                  <TabsTrigger 
                    value="invoices" 
                    className="rounded-none px-6 sm:px-8 py-3 text-[9px] sm:text-[10px] uppercase font-bold tracking-[0.2em] data-[state=active]:bg-foreground data-[state=active]:text-background transition-colors"
                  >
                    {t("dashboard.invoices")}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="invoices" className="flex-1 mt-0 outline-none">
                  {transactions.length === 0 ? (
                    <div className="max-w-xs mx-auto text-center flex flex-col items-center py-20 animate-fade-in">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 bg-muted/30 flex items-center justify-center mb-6 relative">
                        <div className="absolute inset-0 border border-border -m-2 opacity-50" />
                        <Receipt className="w-8 h-8 sm:w-10 sm:h-10 text-muted-foreground/40" />
                      </div>
                      <p className="font-bold text-sm uppercase tracking-tight text-foreground mb-3">{t("dashboard.noInvoices")}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {t("dashboard.noInvoicesSub")}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {transactions.map((t) => (
                        <div key={t.id} className="p-5 border border-border bg-muted/5 flex items-center justify-between group hover:border-foreground/20 transition-colors">
                           <div className="flex items-center gap-5">
                              <div className="w-10 h-10 flex items-center justify-center bg-muted/30 border border-border group-hover:bg-foreground group-hover:text-background transition-colors">
                                 <CreditCard className="w-4 h-4" />
                              </div>
                              <div>
                                 <p className="text-xs font-black uppercase tracking-tight">{t.plan_name}</p>
                                 <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mt-1">
                                    {new Date(t.created_at).toLocaleDateString()} • {t.credits_added} Reports
                                 </p>
                              </div>
                           </div>
                           <div className="text-right">
                              <p className="text-sm font-black tracking-tighter">₦{t.amount}</p>
                              <p className="text-[9px] font-bold text-green-600 uppercase tracking-widest mt-1">{t.status}</p>
                           </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="usage" className="flex-1 mt-0 outline-none">
                   {reports.length === 0 ? (
                     <div className="flex items-center justify-center py-20 border border-dashed border-border text-[10px] text-muted-foreground uppercase tracking-[0.2em]">
                       {t("dashboard.usageHistoryWill")}
                     </div>
                   ) : (
                     <div className="space-y-3">
                        {reports.map((r) => (
                          <div key={r.id} className="flex items-center justify-between p-4 border border-border bg-background hover:bg-muted/5 transition-colors">
                             <div className="flex items-center gap-4">
                                <History className="w-3.5 h-3.5 text-muted-foreground/40" />
                                <div>
                                   <p className="text-[11px] font-bold text-foreground">{t("dashboard.deductedCredit")}</p>
                                   <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest mt-0.5">
                                      {t("dashboard.vinLabel")}{r.vin} • Generated on {new Date(r.created_at).toLocaleDateString()}
                                   </p>
                                </div>
                             </div>
                             <div className="text-[10px] font-black uppercase tracking-widest text-foreground/40">-1 UNIT</div>
                          </div>
                        ))}
                     </div>
                   )}
                </TabsContent>
              </Tabs>
            )}

            {/* My Reports Section */}
            {tab === "reports" && (
              <div className="flex-1 flex flex-col relative z-10 animate-fade-in">
                {reports.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4 h-full">
                    <div className="w-16 h-16 bg-muted/20 flex items-center justify-center mb-6">
                      <FileQuestion className="w-8 h-8 text-muted-foreground/30" />
                    </div>
                    <p className="font-bold text-base uppercase tracking-tight text-foreground mb-2">{t("dashboard.noReports")}</p>
                    <p className="text-xs text-muted-foreground max-w-sm leading-relaxed">
                      {t("dashboard.noReportsSub")}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 pt-2">
                    {reports.map((r) => (
                      <div key={r.id} className="border border-border bg-muted/5 hover:border-foreground transition-all duration-300 group flex flex-col">
                         <div className="p-6 border-b border-border space-y-4">
                            <div className="flex items-start justify-between">
                               <div className="space-y-1">
                                  <p className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">
                                     {r.make} {r.model}
                                  </p>
                                  <h3 className="text-lg font-black uppercase tracking-tight leading-none truncate max-w-[180px]">
                                     {r.year} {r.model}
                                  </h3>
                               </div>
                               <div className="w-8 h-8 rounded-none bg-muted/30 flex items-center justify-center group-hover:bg-foreground group-hover:text-background transition-colors">
                                  <FileText className="w-4 h-4" />
                               </div>
                            </div>
                            
                            <div className="p-3 bg-background border border-border">
                               <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-[0.2em] mb-1">{t("dashboard.vinNumber")}</p>
                               <p className="text-sm font-bold tracking-widest uppercase">{r.vin}</p>
                            </div>
                         </div>
                         
                         <div className="p-4 bg-muted/10 flex items-center justify-between">
                            <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
                               {new Date(r.created_at).toLocaleDateString()}
                            </span>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              disabled={fetchingReportId === r.id}
                              onClick={async () => {
                                const storedHtml = (r.full_data as any)?.html;
                                const hasPurchased = (r.full_data as any)?.hasFullReport === true;

                                // Already have HTML cached — open instantly
                                if (storedHtml) {
                                  setSelectedReport(r);
                                  setAutoVinReport(null);
                                  setIsReportModalOpen(true);
                                  return;
                                }

                                // Purchased but HTML not yet cached — use free re-fetch (no credit deducted)
                                if (hasPurchased) {
                                  setFetchingReportId(r.id);
                                  toast.loading(`Loading report for ${r.vin}...`, { id: `refetch-${r.id}` });
                                  try {
                                    const result = await fetchFullReportForDashboard(r.vin, "html");
                                    if (result.html) {
                                      toast.success("Report loaded!", { id: `refetch-${r.id}` });
                                      setSelectedReport(r);
                                      setAutoVinReport({ html: result.html, error: null });
                                      setIsReportModalOpen(true);
                                      // Refresh reports list so the newly cached HTML is picked up next time
                                      fetchData();
                                    } else {
                                      toast.error("Failed to load report. Please try again.", { id: `refetch-${r.id}` });
                                    }
                                  } catch {
                                    toast.error("An error occurred. Please try again.", { id: `refetch-${r.id}` });
                                  } finally {
                                    setFetchingReportId(null);
                                  }
                                  return;
                                }

                                // Fallback — open preview modal (should never happen for purchased reports)
                                setSelectedReport(r);
                                setAutoVinReport(null);
                                setIsReportModalOpen(true);
                              }}
                              className="h-8 text-[9px] uppercase font-black tracking-widest group-hover:bg-foreground group-hover:text-background rounded-none transition-all"
                            >
                              {fetchingReportId === r.id ? (
                                <><Loader2 className="w-3 h-3 animate-spin mr-1" />Loading...</>
                              ) : (
                                t("dashboard.viewReport")
                              )}
                            </Button>
                         </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Battles Section */}
            {tab === "battles" && (
              <div className="flex-1 flex flex-col relative z-10 animate-fade-in">
                {battles.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4 h-full">
                    <div className="w-16 h-16 bg-muted/20 flex items-center justify-center mb-6">
                      <Swords className="w-8 h-8 text-muted-foreground/30" />
                    </div>
                    <p className="font-bold text-base uppercase tracking-tight text-foreground mb-2">{t("dashboard.noBattles")}</p>
                    <p className="text-xs text-muted-foreground max-w-sm leading-relaxed">
                      {t("dashboard.noBattlesSub")}
                    </p>
                    <Button 
                      variant="outline" 
                      className="mt-6 rounded-none uppercase text-[10px] font-black tracking-widest px-8"
                      onClick={() => router.push("/dashboard/compare")}
                    >
                      {t("dashboard.compareVins")}
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 pt-2">
                    {battles.map((b) => (
                      <div key={b.id} className="border-2 border-border bg-muted/5 hover:border-foreground transition-all duration-300 group overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-100 transition-opacity">
                           <Swords className="w-12 h-12 text-foreground" />
                        </div>
                        
                        <div className="p-6 space-y-6">
                           <div className="flex items-center justify-between">
                              <div className="space-y-1">
                                 <p className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">{t("dashboard.comparisonBattle")}</p>
                                 <p className="text-[9px] text-muted-foreground">{new Date(b.created_at).toLocaleDateString()}</p>
                              </div>
                              <Badge className="bg-emerald-500 text-white rounded-none border-none text-[9px] uppercase font-black px-2 py-0.5">{t("dashboard.unlocked")}</Badge>
                           </div>

                           <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 py-4 border-y border-border/50">
                              <div className="text-center space-y-2">
                                 <p className="text-[10px] font-black uppercase text-foreground">{b.report_a?.year} {b.report_a?.make}</p>
                                 <p className="text-[9px] font-mono text-muted-foreground truncate max-w-[120px]">{b.vin_a}</p>
                              </div>
                              <div className="w-8 h-8 bg-foreground text-background flex items-center justify-center rotate-45">
                                 <span className="text-[10px] font-black -rotate-45">VS</span>
                              </div>
                              <div className="text-center space-y-2">
                                 <p className="text-[10px] font-black uppercase text-foreground">{b.report_b?.year} {b.report_b?.make}</p>
                                 <p className="text-[9px] font-mono text-muted-foreground truncate max-w-[120px]">{b.vin_b}</p>
                              </div>
                           </div>

                           <Button 
                              className="w-full h-10 rounded-none bg-foreground text-background text-[10px] font-black uppercase tracking-widest hover:bg-foreground/90 transition-all"
                              onClick={() => {
                                 // We don't have a standalone battle page yet, but we can pre-populate the compare tool
                                 router.push(`/dashboard/compare?vin1=${b.vin_a}&vin2=${b.vin_b}`);
                              }}
                           >
                              {t("dashboard.revisitBattle")}
                           </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {tab === "compare" && (
              <div className="flex-1 animate-fade-in">
                <div className="mb-10 max-w-xl">
                  <h3 className="text-2xl font-black uppercase tracking-tighter mb-2">{t("dashboard.compareVehicles")}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {t("dashboard.compareVehiclesSub")}
                  </p>
                </div>
                <Suspense fallback={<div className="h-48 animate-pulse bg-muted/20" />}>
                  <CompareTool />
                </Suspense>
              </div>
            )}




            {/* Purchase Section */}
            {tab === "purchase" && (
              <div className="flex-1 space-y-10 animate-fade-in">
                <div className="max-w-xl">
                  <h3 className="text-2xl font-black uppercase tracking-tighter mb-2">{t("dashboard.refillBalance")}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {t("dashboard.refillBalanceSub")}
                  </p>
                </div>
                
                <div className="max-w-5xl">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-t border-l border-border bg-background">
                    {pricingPlans
                      .filter(plan => plan.name !== "Basic")
                      .map((plan, index) => (
                        <PricingCard 
                          key={index} 
                          plan={plan} 
                          index={index} 
                          isVisible={true} 
                          onClick={(p) => router.push(`/checkout?plan=${encodeURIComponent(p.name)}`)}
                        />
                      ))}
                  </div>
                </div>

                <div className="p-6 border border-dashed border-border flex items-center justify-between max-w-5xl">
                   <div className="space-y-1">
                      <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">{t("dashboard.secureCheckout")}</p>
                      <p className="text-xs font-bold text-foreground">{t("dashboard.verifiedBy")}</p>
                   </div>
                   <div className="flex gap-4 grayscale opacity-40">
                      <span className="text-[10px] font-bold">{t("dashboard.visa")}</span>
                      <span className="text-[10px] font-bold">{t("dashboard.mastercard")}</span>
                      <span className="text-[10px] font-bold">{t("dashboard.bitcoin")}</span>
                   </div>
                </div>
              </div>
            )}


            {/* Settings Section */}
            {tab === "settings" && (
              <div className="flex-1 space-y-12 animate-fade-in max-w-xl">
                 <section>
                    <h3 className="text-sm font-black uppercase tracking-widest mb-6 border-b border-border pb-2">{t("dashboard.profileInfo")}</h3>
                    <div className="grid gap-6">
                       <div className="space-y-1.5">
                          <label className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground">{t("dashboard.emailAddress")}</label>
                          <div className="p-3 border border-border bg-muted/20 text-sm text-muted-foreground select-none">
                             {user.email}
                          </div>
                          <p className="text-[9px] text-muted-foreground/60 italic mt-1">{t("dashboard.emailNoChange")}</p>
                       </div>
                       <div className="space-y-1.5">
                          <label className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground">{t("dashboard.fullName")}</label>
                          <input 
                            className="w-full p-3 bg-background border border-border focus:border-foreground outline-none text-sm transition-colors"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                           placeholder={t("dashboard.fullNamePlaceholder")}
                          />
                       </div>
                       <Button 
                         onClick={handleSaveProfile} 
                         disabled={isSaving}
                         className="w-fit px-8 rounded-none"
                       >
                         {isSaving ? t("dashboard.saving") : t("dashboard.saveChanges")}
                       </Button>
                    </div>
                 </section>

                 <section>
                    <h3 className="text-sm font-black uppercase tracking-widest mb-6 border-b border-border pb-2">{t("dashboard.security")}</h3>
                    <div className="grid gap-6">
                       <div className="space-y-1.5">
                          <label className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground">{t("dashboard.changePassword")}</label>
                          <p className="text-[10px] text-muted-foreground mb-4">{t("dashboard.sendResetSub")}</p>
                          <Button 
                            variant="outline" 
                            onClick={handlePasswordReset}
                            className="w-fit px-8 rounded-none border-foreground"
                          >
                            {t("dashboard.sendReset")}
                          </Button>
                       </div>
                    </div>
                 </section>
              </div>
            )}

          </div>
        </main>
      </div>


      
      {selectedReport && (
        <VinResultModal
          isOpen={isReportModalOpen}
          onClose={() => { setIsReportModalOpen(false); setAutoVinReport(null); }}
          vin={selectedReport.vin}
          results={(selectedReport.full_data as any)?.rawResults || []}
          recalls={(selectedReport.full_data as any)?.recalls || []}
          decodedInfo={(selectedReport.full_data as any)?.specs}
          clearVinPreview={(selectedReport.full_data as any)?.clearvin_preview || null}
          reportHtml={autoVinReport?.html || (selectedReport.full_data as any)?.html || null}
          onFetchFullReport={fetchFullReportForDashboard}
        />
      )}
    </div>
  );
};

export default Dashboard;
