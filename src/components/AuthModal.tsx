"use client";

import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  ArrowRight,
  ArrowLeft,
  X,
  Loader2,
  Car,
  CheckCircle2,
} from "lucide-react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useTranslation } from "react-i18next";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: "login" | "signup";
}

type ModalView = "login" | "signup" | "forgot" | "verification" | "reset-sent";

const RESEND_COOLDOWN = 60;

const AuthModal = ({
  open,
  onOpenChange,
  defaultTab = "login",
}: AuthModalProps) => {
  const { t } = useTranslation();
  const [view, setView] = useState<ModalView>(defaultTab);

  useEffect(() => {
    if (open) {
      setView(defaultTab);
    }
  }, [open, defaultTab]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<string | null>(null);

  // OTP state
  const [otpCode, setOtpCode] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setFullName("");
    setOtpCode("");
    setResendCooldown(0);
  };

  const close = () => {
    onOpenChange(false);
    resetForm();
    setView("login");
  };

  // Cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown(c => c - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Logged in successfully!");
      close();
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin,
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setResendCooldown(RESEND_COOLDOWN);
      setView("verification");
    }
  };

  const handleVerifyOtp = useCallback(
    async (code: string) => {
      if (code.length !== 8) return;
      setOtpLoading(true);
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: "signup",
      });
      setOtpLoading(false);
      if (error) {
        toast.error(
          error.message === "Token has expired or is invalid"
            ? "Invalid or expired code. Please try again."
            : error.message,
        );
        setOtpCode("");
      } else {
        toast.success("Account verified! You're now signed in.");
        close();
      }
    },
    [email],
  );

  const handleResendCode = async () => {
    if (resendCooldown > 0) return;
    setOtpLoading(true);
    const { error } = await supabase.auth.resend({ type: "signup", email });
    setOtpLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("New verification code sent!");
      setResendCooldown(RESEND_COOLDOWN);
      setOtpCode("");
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setView("reset-sent");
    }
  };

  const handleOAuthSignIn = async (provider: "google" | "apple") => {
    setOauthLoading(provider);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: provider,
      options: {
        redirectTo: window.location.origin,
      },
    });
    setOauthLoading(null);
    if (error) {
      toast.error(
        error instanceof Error ? error.message : "OAuth sign-in failed",
      );
    }
  };

  // Auto-verify when 8 digits entered
  useEffect(() => {
    if (otpCode.length === 8 && view === "verification") {
      handleVerifyOtp(otpCode);
    }
  }, [otpCode, view, handleVerifyOtp]);

  const inputClass =
    "w-full bg-muted/30 border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all";
  const labelClass = "block text-xs font-semibold text-foreground mb-1.5";
  const oauthBtnClass =
    "flex items-center justify-center gap-3 w-full h-11 border border-border rounded-xl text-sm font-medium text-foreground hover:bg-muted/50 transition-colors disabled:opacity-50";
  // ── Verification view ──
  if (view === "verification") {
    return (
      <Dialog
        open={open}
        onOpenChange={v => {
          if (!v) close();
          else onOpenChange(v);
        }}
      >
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md p-0 overflow-hidden border-0 bg-background shadow-2xl rounded-2xl max-h-[90dvh] sm:max-h-[85dvh] overflow-y-auto top-[55%] sm:top-[56%] translate-y-[-50%]">
          <div className="relative p-6 sm:p-8">
            <div className="space-y-6">
              {/* Icon */}
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center">
                <span className="text-xl">✉</span>
              </div>

              {/* Header */}
              <div>
                <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">
                  {t("auth.verifyEmail")}
                </p>
                <h2 className="text-2xl font-bold tracking-tight text-foreground leading-tight">
                  {t("auth.enterCode")}
                </h2>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
                {t("auth.sentCodeTo")}{" "}
                <span className="text-foreground font-medium">{email}</span>.
                {t("auth.enterBelowToVerify")}
              </p>

              {/* OTP Input */}
              <div className="flex justify-center py-2">
                <InputOTP
                  maxLength={8}
                  value={otpCode}
                  onChange={setOtpCode}
                  disabled={otpLoading}
                >
                  <InputOTPGroup>
                    <InputOTPSlot
                      index={0}
                      className="w-9 h-12 sm:w-11 sm:h-14 text-lg bg-muted/30 border-border rounded-l-md"
                    />
                    <InputOTPSlot
                      index={1}
                      className="w-9 h-12 sm:w-11 sm:h-14 text-lg bg-muted/30 border-border"
                    />
                    <InputOTPSlot
                      index={2}
                      className="w-9 h-12 sm:w-11 sm:h-14 text-lg bg-muted/30 border-border"
                    />
                    <InputOTPSlot
                      index={3}
                      className="w-9 h-12 sm:w-11 sm:h-14 text-lg bg-muted/30 border-border rounded-r-md"
                    />
                  </InputOTPGroup>
                  <div className="w-2 sm:w-3" />
                  <InputOTPGroup>
                    <InputOTPSlot
                      index={4}
                      className="w-9 h-12 sm:w-11 sm:h-14 text-lg bg-muted/30 border-border rounded-l-md"
                    />
                    <InputOTPSlot
                      index={5}
                      className="w-9 h-12 sm:w-11 sm:h-14 text-lg bg-muted/30 border-border"
                    />
                    <InputOTPSlot
                      index={6}
                      className="w-9 h-12 sm:w-11 sm:h-14 text-lg bg-muted/30 border-border"
                    />
                    <InputOTPSlot
                      index={7}
                      className="w-9 h-12 sm:w-11 sm:h-14 text-lg bg-muted/30 border-border rounded-r-md"
                    />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              {/* Verify button */}
              <Button
                onClick={() => handleVerifyOtp(otpCode)}
                disabled={otpLoading || otpCode.length !== 8}
                className="w-full h-11 sm:h-12 rounded-xl text-sm font-semibold gap-2 border border-primary bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <span>{otpLoading ? t("auth.verifying") : t("auth.verifyAccount")}</span>
                {otpLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </Button>

              {/* Resend */}
              <div className="text-center mt-2">
                {resendCooldown > 0 ? (
                  <p className="text-sm text-muted-foreground">
                    {t("auth.resendCodeIn")}{" "}
                    <span className="font-medium text-foreground">
                      {resendCooldown}s
                    </span>
                  </p>
                ) : (
                  <button
                    onClick={handleResendCode}
                    disabled={otpLoading}
                    className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                  >
                    {t("auth.resendCode")}
                  </button>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // ── Reset sent view ──
  if (view === "reset-sent") {
    return (
      <Dialog
        open={open}
        onOpenChange={v => {
          if (!v) close();
          else onOpenChange(v);
        }}
      >
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md p-0 overflow-hidden border-0 bg-background shadow-2xl rounded-2xl max-h-[90dvh] sm:max-h-[85dvh] overflow-y-auto top-[55%] sm:top-[56%] translate-y-[-50%]">
          <div className="relative p-6 sm:p-8 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-green-100/50 text-green-600 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <p className="text-xs font-semibold text-green-600 uppercase tracking-wider mb-2">
              {t("auth.resetLinkSent")}
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-foreground leading-tight mb-3">
              {t("auth.checkInbox")}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mb-6">
              {t("auth.sentResetLinkTo")}{" "}
              <span className="text-foreground font-medium">{email}</span>.
              {t("auth.clickLinkToSet")}
            </p>
            <Button
              onClick={close}
              className="w-full sm:w-auto px-8 h-11 rounded-full font-semibold"
            >
              {t("auth.close")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // ── OAuth buttons ──
  const OAuthButtons = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      <button
        type="button"
        onClick={() => handleOAuthSignIn("google")}
        disabled={!!oauthLoading}
        className={oauthBtnClass}
        aria-label="Sign in with Google"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
        {oauthLoading === "google" ? t("auth.connecting") : t("auth.continueWithGoogle")}
      </button>
      <button
        type="button"
        onClick={() => handleOAuthSignIn("apple")}
        disabled={!!oauthLoading}
        className={oauthBtnClass}
        aria-label="Sign in with Apple"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
        </svg>
        {oauthLoading === "apple" ? t("auth.connecting") : t("auth.continueWithApple")}
      </button>
    </div>
  );

  const Divider = () => (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px bg-border/80" />
      <span className="text-xs text-muted-foreground uppercase tracking-wide">
        {t("auth.or")}
      </span>
      <div className="flex-1 h-px bg-border/80" />
    </div>
  );

  // ── Main login/signup/forgot view ──
  return (
    <Dialog
      open={open}
      onOpenChange={v => {
        if (!v) close();
        else onOpenChange(v);
      }}
    >
      <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md p-0 overflow-hidden border-0 bg-background shadow-2xl rounded-2xl max-h-[90dvh] sm:max-h-[85dvh] overflow-y-auto top-[55%] sm:top-[56%] translate-y-[-50%]">
        <div className="relative">
          {/* Header */}
          <div className="bg-muted/10 p-5 sm:p-6 pb-0 sm:pb-0">
            {view === "forgot" ? (
              <div className="space-y-3 pb-4">
                <button
                  type="button"
                  onClick={() => setView("login")}
                  className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t("auth.backToLogin")}
                </button>
                <h2 className="text-2xl font-bold tracking-tight text-foreground leading-tight">
                  {t("auth.resetPassword")}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {t("auth.enterEmailReset")}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 flex items-center justify-center flex-shrink-0">
                    <img src="/CarDoxa256.png" alt="CarDoxa" className="w-full h-full object-contain" />
                  </div>
                  <h2 className="text-xl font-bold tracking-tight text-foreground leading-tight">
                    {view === "login"
                      ? t("auth.signinTitle")
                      : t("auth.signupTitle")}
                  </h2>
                </div>
                <p className="text-sm text-muted-foreground pl-1">
                  {view === "login"
                    ? t("auth.signinSubtitle")
                    : t("auth.signupSubtitle")}
                </p>

                <div className="flex gap-6 border-b border-border pt-3">
                  <button
                    type="button"
                    onClick={() => setView("login")}
                    className={`pb-3 text-sm font-semibold transition-all border-b-2 -mb-[1px] ${
                      view === "login"
                        ? "border-primary text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {t("auth.signIn")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("signup")}
                    className={`pb-3 text-sm font-semibold transition-all border-b-2 -mb-[1px] ${
                      view === "signup"
                        ? "border-primary text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {t("auth.signUp")}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Form */}
          <div className="p-5 sm:p-6 pt-4">
            {view === "forgot" ? (
              <form onSubmit={handleForgotPassword} className="space-y-5">
                <div>
                  <label className={labelClass}>{t("auth.email")}</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className={inputClass}
                    aria-label="Email address for password reset"
                  />
                </div>
                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 rounded-xl text-sm font-semibold gap-2 border border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <span>
                      {loading ? t("auth.pleaseWait") : t("auth.sendResetLink")}
                    </span>
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <OAuthButtons />
                <Divider />
                <form
                  onSubmit={view === "login" ? handleLogin : handleSignup}
                  className="space-y-3"
                >
                  {view === "signup" && (
                    <div>
                      <label className={labelClass}>{t("auth.fullName")}</label>
                      <input
                        value={fullName}
                        onChange={e => setFullName(e.target.value)}
                        placeholder="Your name"
                        required
                        className={inputClass}
                        aria-label="Full name"
                      />
                    </div>
                  )}
                  <div>
                    <label className={labelClass}>{t("auth.email")}</label>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className={inputClass}
                      aria-label="Email address"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-foreground">
                        {t("auth.password")}
                      </label>
                      {view === "login" && (
                        <button
                          type="button"
                          onClick={() => setView("forgot")}
                          className="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                        >
                          {t("auth.forgotPassword")}
                        </button>
                      )}
                    </div>
                    <input
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      minLength={6}
                      className={inputClass}
                      aria-label="Password"
                    />
                  </div>

                  <div className="pt-1">
                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full h-11 rounded-xl text-sm font-semibold gap-2 border border-primary bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <span>
                        {loading
                          ? t("auth.pleaseWait")
                          : view === "login"
                            ? t("auth.signIn")
                            : t("auth.createAccount")}
                      </span>
                      {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <ArrowRight className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AuthModal;
