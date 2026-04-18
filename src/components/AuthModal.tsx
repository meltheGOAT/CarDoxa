import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import { ArrowRight, ArrowLeft, X, Loader2 } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: "login" | "signup";
}

type ModalView = "login" | "signup" | "forgot" | "verification" | "reset-sent";

const RESEND_COOLDOWN = 60;

const AuthModal = ({ open, onOpenChange, defaultTab = "login" }: AuthModalProps) => {
  const [view, setView] = useState<ModalView>(defaultTab);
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
    const timer = setInterval(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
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

  const handleVerifyOtp = useCallback(async (code: string) => {
    if (code.length !== 6) return;
    setOtpLoading(true);
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: "signup",
    });
    setOtpLoading(false);
    if (error) {
      toast.error(error.message === "Token has expired or is invalid"
        ? "Invalid or expired code. Please try again."
        : error.message);
      setOtpCode("");
    } else {
      toast.success("Account verified! You're now signed in.");
      close();
    }
  }, [email]);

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
    const { error } = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin,
    });
    setOauthLoading(null);
    if (error) {
      toast.error(error instanceof Error ? error.message : "OAuth sign-in failed");
    }
  };

  // Auto-verify when 6 digits entered
  useEffect(() => {
    if (otpCode.length === 6 && view === "verification") {
      handleVerifyOtp(otpCode);
    }
  }, [otpCode, view, handleVerifyOtp]);

  const inputClass =
    "w-full bg-transparent border-0 border-b border-background/15 pb-2 text-sm text-background placeholder:text-background/20 focus:outline-none focus:border-background/50 transition-colors";
  const labelClass =
    "block text-[10px] font-mono tracking-[0.2em] uppercase text-background/40 mb-1";
  const oauthBtnClass =
    "group flex items-center justify-center gap-2.5 w-full h-10 border border-background/15 text-[11px] font-mono tracking-[0.15em] uppercase text-background/70 hover:text-background hover:border-background/40 transition-all disabled:opacity-40";

  // ── Verification view ──
  if (view === "verification") {
    return (
      <Dialog open={open} onOpenChange={(v) => { if (!v) close(); else onOpenChange(v); }}>
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md p-0 overflow-hidden border-0 bg-transparent shadow-none [&>button]:hidden max-h-[90dvh] sm:max-h-[85dvh] overflow-y-auto top-[50%] sm:top-[55%]">
          <div className="relative bg-foreground text-background p-5 sm:p-8">
            <button onClick={close} className="absolute top-4 right-4 sm:top-5 sm:right-5 text-background/40 hover:text-background transition-colors">
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-5">
              {/* Icon */}
              <div className="w-10 h-10 border border-background/20 flex items-center justify-center">
                <span className="text-lg">✉</span>
              </div>

              {/* Header */}
              <div>
                <p className="text-[10px] font-mono tracking-[0.3em] uppercase text-background/40 mb-3">
                  Verify Your Email
                </p>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight leading-tight">
                  Enter verification code
                </h2>
              </div>

              <p className="text-sm text-background/60 leading-relaxed max-w-sm">
                We sent a 6-digit code to{" "}
                <span className="text-background font-medium">{email}</span>.
                Enter it below to verify your account.
              </p>

              {/* OTP Input */}
              <div className="flex justify-center py-2">
                <InputOTP
                  maxLength={6}
                  value={otpCode}
                  onChange={setOtpCode}
                  disabled={otpLoading}
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} className="w-10 h-12 sm:w-12 sm:h-13 text-lg bg-transparent border-background/20 text-background" />
                    <InputOTPSlot index={1} className="w-10 h-12 sm:w-12 sm:h-13 text-lg bg-transparent border-background/20 text-background" />
                    <InputOTPSlot index={2} className="w-10 h-12 sm:w-12 sm:h-13 text-lg bg-transparent border-background/20 text-background" />
                  </InputOTPGroup>
                  <div className="w-2" />
                  <InputOTPGroup>
                    <InputOTPSlot index={3} className="w-10 h-12 sm:w-12 sm:h-13 text-lg bg-transparent border-background/20 text-background" />
                    <InputOTPSlot index={4} className="w-10 h-12 sm:w-12 sm:h-13 text-lg bg-transparent border-background/20 text-background" />
                    <InputOTPSlot index={5} className="w-10 h-12 sm:w-12 sm:h-13 text-lg bg-transparent border-background/20 text-background" />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              {/* Verify button */}
              <button
                onClick={() => handleVerifyOtp(otpCode)}
                disabled={otpLoading || otpCode.length !== 6}
                className="group w-full flex items-center justify-between bg-background text-foreground h-11 sm:h-12 px-5 sm:px-6 text-[11px] font-mono tracking-[0.2em] uppercase hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                <span>{otpLoading ? "Verifying..." : "Verify Account"}</span>
                {otpLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                )}
              </button>

              {/* Resend */}
              <div className="text-center">
                {resendCooldown > 0 ? (
                  <p className="text-[11px] font-mono tracking-[0.15em] text-background/30">
                    Resend code in {resendCooldown}s
                  </p>
                ) : (
                  <button
                    onClick={handleResendCode}
                    disabled={otpLoading}
                    className="text-[11px] font-mono tracking-[0.2em] uppercase text-background/40 hover:text-background transition-colors underline underline-offset-4"
                  >
                    Resend Code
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
      <Dialog open={open} onOpenChange={(v) => { if (!v) close(); else onOpenChange(v); }}>
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md p-0 overflow-hidden border-0 bg-transparent shadow-none [&>button]:hidden max-h-[90dvh] sm:max-h-[85dvh] overflow-y-auto top-[50%] sm:top-[55%]">
          <div className="relative bg-foreground text-background p-5 sm:p-8">
            <button onClick={close} className="absolute top-4 right-4 sm:top-5 sm:right-5 text-background/40 hover:text-background transition-colors">
              <X className="w-5 h-5" />
            </button>
            <div className="space-y-4">
              <div className="w-10 h-10 border border-background/20 flex items-center justify-center">
                <span className="text-lg">✓</span>
              </div>
              <div>
                <p className="text-[10px] font-mono tracking-[0.3em] uppercase text-background/40 mb-3">
                  Reset Link Sent
                </p>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight leading-tight">
                  Check your inbox
                </h2>
              </div>
              <p className="text-sm text-background/60 leading-relaxed max-w-sm">
                We sent a password reset link to{" "}
                <span className="text-background font-medium">{email}</span>.
                Click the link to set a new password.
              </p>
              <button
                onClick={close}
                className="text-[11px] font-mono tracking-[0.2em] uppercase text-background/40 hover:text-background transition-colors underline underline-offset-4"
              >
                Close
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // ── OAuth buttons ──
  const OAuthButtons = () => (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => handleOAuthSignIn("google")}
        disabled={!!oauthLoading}
        className={oauthBtnClass}
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
        {oauthLoading === "google" ? "Connecting..." : "Continue with Google"}
      </button>
      <button
        type="button"
        onClick={() => handleOAuthSignIn("apple")}
        disabled={!!oauthLoading}
        className={oauthBtnClass}
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
        </svg>
        {oauthLoading === "apple" ? "Connecting..." : "Continue with Apple"}
      </button>
    </div>
  );

  const Divider = () => (
    <div className="flex items-center gap-3 my-2">
      <div className="flex-1 h-px bg-background/10" />
      <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-background/25">or</span>
      <div className="flex-1 h-px bg-background/10" />
    </div>
  );

  // ── Main login/signup/forgot view ──
  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) close(); else onOpenChange(v); }}>
      <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md p-0 overflow-hidden border-0 bg-transparent shadow-none [&>button]:hidden max-h-[90dvh] sm:max-h-[85dvh] overflow-y-auto top-[50%] sm:top-[55%]">
        <div className="relative bg-foreground text-background">
          <button onClick={close} className="absolute top-4 right-4 sm:top-5 sm:right-5 z-10 text-background/40 hover:text-background transition-colors">
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="p-5 sm:p-5 pb-0 sm:pb-0">
            {view === "forgot" ? (
              <>
                <button
                  type="button"
                  onClick={() => setView("login")}
                  className="flex items-center gap-1.5 text-[11px] font-mono tracking-[0.2em] uppercase text-background/40 hover:text-background transition-colors mb-4"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight leading-tight mb-2">
                  Reset your password
                </h2>
                <p className="text-xs text-background/40 mb-5">
                  Enter your email and we'll send a reset link.
                </p>
              </>
            ) : (
              <>
                <p className="text-[10px] font-mono tracking-[0.3em] uppercase text-background/40 mb-1">
                  {view === "login" ? "Welcome back" : "Join CarDoxa"}
                </p>
                <h2 className="text-base sm:text-lg font-bold tracking-tight leading-tight mb-3">
                  {view === "login" ? "Sign in to your account" : "Create your account"}
                </h2>
                <div className="flex gap-6 border-b border-background/10 mb-0">
                  <button
                    type="button"
                    onClick={() => setView("login")}
                    className={`pb-2 text-[11px] font-mono tracking-[0.2em] uppercase transition-all border-b-2 -mb-[1px] ${
                      view === "login"
                        ? "border-background text-background"
                        : "border-transparent text-background/30 hover:text-background/60"
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("signup")}
                    className={`pb-2 text-[11px] font-mono tracking-[0.2em] uppercase transition-all border-b-2 -mb-[1px] ${
                      view === "signup"
                        ? "border-background text-background"
                        : "border-transparent text-background/30 hover:text-background/60"
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Form */}
          <div className="p-5 sm:p-5 pt-4">
            {view === "forgot" ? (
              <form onSubmit={handleForgotPassword} className="space-y-5">
                <div>
                  <label className={labelClass}>Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className={inputClass}
                  />
                </div>
                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="group w-full flex items-center justify-between bg-background text-foreground h-11 sm:h-12 px-5 sm:px-6 text-[11px] font-mono tracking-[0.2em] uppercase hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    <span>{loading ? "Please wait..." : "Send Reset Link"}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </form>
            ) : (
              <>
                <OAuthButtons />
                <Divider />
                <form onSubmit={view === "login" ? handleLogin : handleSignup} className="space-y-3">
                  {view === "signup" && (
                    <div>
                      <label className={labelClass}>Full Name</label>
                      <input
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name"
                        required
                        className={inputClass}
                      />
                    </div>
                  )}
                  <div>
                    <label className={labelClass}>Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      minLength={6}
                      className={inputClass}
                    />
                  </div>

                  {view === "login" && (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setView("forgot")}
                        className="text-[11px] font-mono tracking-[0.15em] text-background/40 hover:text-background transition-colors underline underline-offset-4"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={loading}
                      className="group w-full flex items-center justify-between bg-background text-foreground h-10 px-5 text-[11px] font-mono tracking-[0.2em] uppercase hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                      <span>{loading ? "Please wait..." : view === "login" ? "Sign In" : "Create Account"}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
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
