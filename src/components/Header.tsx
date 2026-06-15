"use client";

import { Button } from "@/components/ui/button";
import { Menu, X, ArrowRight, FileText, Settings } from "lucide-react";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import AuthModal from "@/components/AuthModal";
import ProfileDropdown from "@/components/ProfileDropdown";
import { useTranslation } from "react-i18next";

const Header = () => {
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authDefaultTab, setAuthDefaultTab] = useState<"login" | "signup">(
    "login",
  );
  const { user, profile, loading, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const openAuth = (tab: "login" | "signup") => {
    setAuthDefaultTab(tab);
    setAuthModalOpen(true);
    setMobileMenuOpen(false);
  };

  // Handle navigation for both hash links and page links
  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);

  
    if (href.startsWith("#")) {
      // Hash link — if we're already on the homepage, just scroll
      if (pathname === "/") {
        const el = document.querySelector(href);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      } else {
        // Navigate to homepage first, then scroll after mount
        router.push("/" + href);
      }
    } else {
      // Regular page link
      if (href === "/compare" && user) {
        router.push("/dashboard/compare");
      } else {
        router.push(href);
      }
    }
  };

  const navLinks = [
    { label: t("header.nav.compare"), href: "/compare" },
    { label: t("header.nav.about"), href: "/about" },
    { label: t("header.nav.howitworks"), href: "#how-it-works" },
    { label: t("header.nav.pricing"), href: "#pricing" },
    { label: t("header.nav.contact"), href: "/contact" },
  ];

  return (
    <>
      <header className="w-full py-0 px-6 bg-background/90 backdrop-blur-xl border-b border-border/50 fixed top-0 z-[60] transition-all duration-300">
        <div className="container flex items-center justify-between">
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <img
                src="/CarDoxa256.png"
                alt="CarDoxa"
                className="h-14 md:h-16 w-auto"
                loading="eager"
              />
              <span className="text-base md:text-xl font-light italic text-muted-foreground tracking-tighter">
                CarDoxa
              </span>
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map(link => (
              <button
                key={link.href}
                onClick={() => handleNavClick(link.href)}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors duration-200 tracking-wide uppercase bg-transparent border-none cursor-pointer"
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            {!loading &&
              (user ? (
                <ProfileDropdown
                  user={user}
                  profile={profile}
                  onSignOut={signOut}
                />
              ) : (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openAuth("login")}
                  >
                    {t("header.login")}
                  </Button>
                  <Button size="sm" onClick={() => openAuth("signup")}>
                    {t("header.signup")}
                  </Button>
                </>
              ))}
          </div>

          <button
            className="lg:hidden relative z-[60] w-10 h-10 flex items-center justify-center text-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </header>

      {/* Full-screen mobile overlay */}
      <div
        className={`fixed inset-0 z-[55] bg-background transition-all duration-500 ease-out lg:hidden ${
          mobileMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Grid overlay */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/3 w-px h-full bg-border/30" />
          <div className="absolute top-0 left-2/3 w-px h-full bg-border/30" />
          <div className="absolute top-1/4 left-0 w-full h-px bg-border/30" />
          <div className="absolute top-2/4 left-0 w-full h-px bg-border/30" />
          <div className="absolute top-3/4 left-0 w-full h-px bg-border/30" />
        </div>

        <div className="flex flex-col justify-between h-full pt-24 pb-8 px-6 relative">
          {/* Navigation links */}
          <nav className="flex flex-col">
            {navLinks.map((link, index) => (
              <button
                key={link.href}
                onClick={() => handleNavClick(link.href)}
                className={`group flex items-center justify-between py-5 border-b border-border text-foreground transition-all duration-500 ease-out bg-transparent text-left cursor-pointer ${
                  mobileMenuOpen
                    ? "opacity-100 translate-x-0"
                    : "opacity-0 -translate-x-8"
                }`}
                style={{
                  transitionDelay: mobileMenuOpen
                    ? `${index * 80 + 100}ms`
                    : "0ms",
                }}
              >
                <div className="flex items-baseline gap-4">
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-3xl sm:text-4xl font-black tracking-tighter uppercase">
                    {link.label}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            ))}
          </nav>

          {/* Bottom section */}
          <div
            className={`transition-all duration-500 ease-out ${
              mobileMenuOpen
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-4"
            }`}
            style={{ transitionDelay: mobileMenuOpen ? "500ms" : "0ms" }}
          >
            {!loading &&
              (user ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 flex items-center justify-center bg-foreground text-background font-semibold text-[10px] tracking-wider">
                        {(
                          profile?.full_name?.[0] ||
                          user.email?.[0] ||
                          "U"
                        ).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {profile?.full_name || user.email}
                        </p>
                        <p className="text-[10px] text-muted-foreground font-mono">
                          {t("header.checksRemaining", { count: profile?.remaining_checks ?? 0 })}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        signOut();
                        setMobileMenuOpen(false);
                      }}
                      className="text-xs uppercase tracking-wider"
                    >
                      {t("header.signout")}
                    </Button>
                  </div>

                  {/* Dashboard Quick Links for Mobile */}
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-none text-[9px] uppercase tracking-widest h-10 border-border"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        router.push("/dashboard/reports");
                      }}
                    >
                      <FileText className="w-3 h-3 mr-2" />
                      {t("header.myReports")}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-none text-[9px] uppercase tracking-widest h-10 border-border"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        router.push("/dashboard/settings");
                      }}
                    >
                      <Settings className="w-3 h-3 mr-2" />
                      {t("header.settings")}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 h-12 text-xs font-semibold tracking-widest uppercase"
                    onClick={() => openAuth("login")}
                  >
                    {t("header.login")}
                  </Button>
                  <Button
                    className="flex-1 h-12 text-xs font-semibold tracking-widest uppercase"
                    onClick={() => openAuth("signup")}
                  >
                    {t("header.signup")}
                    <ArrowRight className="w-3 h-3 ml-2" />
                  </Button>
                </div>
              ))}
          </div>
        </div>
      </div>

      <AuthModal
        open={authModalOpen}
        onOpenChange={setAuthModalOpen}
        defaultTab={authDefaultTab}
      />
    </>
  );
};

export default Header;
