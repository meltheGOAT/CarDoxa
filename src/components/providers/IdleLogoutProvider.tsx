"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/integrations/supabase/client";
import { useIdleTimeout } from "@/hooks/useIdleTimeout";
import { toast } from "sonner";
import { analytics, AnalyticsEvents } from "@/lib/analytics";

export function IdleLogoutProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  // Check initial auth state
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
    };
    checkAuth();

    // Subscribe to auth changes to know if we should monitor inactivity
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Set timeout to 30 minutes
  const handleIdle = async () => {
    if (isAuthenticated) {
      console.log("User idle for 30 minutes, logging out...");
      await supabase.auth.signOut();
      analytics.trackEvent(AnalyticsEvents.LOGOUT, { reason: "idle_timeout" });
      setIsAuthenticated(false);
      
      // If the user is on a protected route like dashboard, redirect to login
      if (pathname.startsWith("/dashboard") || pathname.startsWith("/checkout")) {
        router.push("/?reason=timeout");
      }
      
      toast.error("You have been logged out due to inactivity", {
        duration: 8000,
      });
    }
  };

  useIdleTimeout(handleIdle, 30);

  return <>{children}</>;
}
