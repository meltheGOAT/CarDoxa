"use client";

import { useState, useRef, useEffect } from "react";
import { LogOut, Car, Settings, History, CreditCard, HelpCircle, ChevronRight, Swords } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { useTranslation } from "react-i18next";

interface ProfileDropdownProps {
  user: User;
  profile: { full_name: string | null; remaining_checks: number } | null;
  onSignOut: () => void;
}

const ProfileDropdown = ({ user, profile, onSignOut }: ProfileDropdownProps) => {
  const { t } = useTranslation();
  const displayName = profile?.full_name || user.email?.split("@")[0] || "User";
  const initials = displayName.slice(0, 1).toUpperCase();
  const checksRemaining = profile?.remaining_checks ?? 0;
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const openDropdown = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const closeDropdown = () => {
    timeoutRef.current = setTimeout(() => setIsOpen(false), 200);
  };

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNavigate = (path: string) => {
    setIsOpen(false);
    router.push(path);
  };

  const menuItems = [
    { icon: History, label: t("profileDropdown.menu.reporthistory"), path: "/dashboard/reports" },
    { icon: Swords, label: t("profileDropdown.menu.comparevehicles"), path: "/dashboard/compare" },
    { icon: CreditCard, label: t("profileDropdown.menu.buychecks"), path: "/dashboard/purchase" },
    { icon: Settings, label: t("profileDropdown.menu.accountsettings"), path: "/dashboard/settings" },
    { icon: HelpCircle, label: t("profileDropdown.menu.helpsupport"), path: "/contact" },
  ];

  return (
    <div ref={containerRef} className="relative" onMouseEnter={openDropdown} onMouseLeave={closeDropdown}>
      {/* Trigger */}
      <button
        className="flex items-center gap-2.5 focus:outline-none group"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold transition-opacity group-hover:opacity-80">
          {initials}
        </div>
        <div className="hidden md:flex flex-col items-start ml-0.5">
          <span className="text-sm font-semibold text-foreground leading-tight truncate max-w-[120px]">
            {displayName}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground mt-0.5">
            {t("profileDropdown.checks", { count: checksRemaining })}
          </span>
        </div>
      </button>

      {/* Dropdown */}
      <div
        className={`absolute right-0 top-full mt-3 w-64 border border-border bg-card shadow-xl rounded-2xl z-50 transition-all duration-150 overflow-hidden ${
          isOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-1 pointer-events-none"
        }`}
      >
        {/* Profile header */}
        <div className="px-5 py-4 border-b border-border bg-muted/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shadow-sm flex-shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-foreground truncate">{displayName}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
          </div>
        </div>

        {/* Checks balance */}
        <div className="px-5 py-3 border-b border-border bg-background">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-primary/10 rounded-md">
                <Car className="w-3.5 h-3.5 text-primary" />
              </div>
              <span className="text-xs font-semibold text-foreground">
                {t("profileDropdown.vinChecks")}
              </span>
            </div>
            <span className="text-sm font-bold text-foreground tabular-nums bg-muted/50 px-2 py-0.5 rounded-md border border-border/50">
              {checksRemaining}
            </span>
          </div>
        </div>

        {/* Menu items */}
        <div className="py-1.5 bg-background">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              onClick={() => setIsOpen(false)}
              className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors text-left"
            >
              <item.icon className="w-4 h-4" />
              <span className="flex-1">{item.label}</span>
              <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            </Link>
          ))}
        </div>

        {/* Sign out */}
        <div className="border-t border-border bg-muted/10">
          <button
            onClick={() => { setIsOpen(false); onSignOut(); }}
            className="w-full flex items-center gap-3 px-5 py-3.5 text-sm font-semibold text-destructive hover:bg-destructive/10 transition-colors text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>{t("profileDropdown.signOut")}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileDropdown;
