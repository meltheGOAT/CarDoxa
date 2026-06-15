"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

const ResetPassword = () => {
  const { t } = useTranslation();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Listen for the PASSWORD_RECOVERY event
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setReady(true);
      }
    });
    // Also check hash for recovery token
    if (window.location.hash.includes("type=recovery")) {
      setReady(true);
    }
    return () => subscription.unsubscribe();
  }, []);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Password updated successfully!");
      router.push("/");
    }
  };

  if (!ready) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="bg-foreground text-background p-8 sm:p-12 max-w-md w-full">
          <p className="text-sm text-background/60">{t("resetPassword.loadingSession")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="bg-foreground text-background p-8 sm:p-12 max-w-md w-full">
        <p className="text-[10px] font-mono tracking-[0.3em] uppercase text-background/40 mb-3">
          {t("resetPassword.title")}
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-8">
          {t("resetPassword.setNew")}
        </h1>
        <form onSubmit={handleReset} className="space-y-5">
          <div>
            <label className="block text-[10px] font-mono tracking-[0.2em] uppercase text-background/40 mb-2">
              {t("resetPassword.newPass")}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="w-full bg-transparent border-0 border-b border-background/15 pb-3 text-sm text-background placeholder:text-background/20 focus:outline-none focus:border-background/50 transition-colors"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono tracking-[0.2em] uppercase text-background/40 mb-2">
              {t("resetPassword.confirmPass")}
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="w-full bg-transparent border-0 border-b border-background/15 pb-3 text-sm text-background placeholder:text-background/20 focus:outline-none focus:border-background/50 transition-colors"
            />
          </div>
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="group w-full flex items-center justify-between bg-background text-foreground h-12 px-6 text-[11px] font-mono tracking-[0.2em] uppercase hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <span>{loading ? t("resetPassword.pleaseWait", "Please wait...") : t("resetPassword.updatePasswordButton", "Update Password")}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
