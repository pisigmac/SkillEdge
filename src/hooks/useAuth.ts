import { trpc } from "@/providers/trpc";
import { useCallback } from "react";

export function useAuth() {
  const { data: user, isLoading, refetch } = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  const logout = useCallback(async () => {
    try {
      await fetch("/api/oauth/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout failed", err);
    }
    window.location.href = "/";
  }, []);

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    login: () => { window.location.href = "/api/oauth/login"; }, // Point to OAuth initiation
    logout,
  };
}
