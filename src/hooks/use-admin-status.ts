"use client";

import { useQuery } from "@tanstack/react-query";

// ─── READ: useAdminStatus ─────────────────────────────────────────────────────
// Used to show/hide Trade Setups admin controls (+ Trade Setup button, edit/
// delete). Hits the same /api/subscription/status route kept from the
// (currently removed) Premium feature — see that route for why.

export const adminStatusKey = ["admin-status"] as const;

interface AdminStatus {
  isAdmin: boolean;
}

export function useAdminStatus() {
  return useQuery({
    queryKey: adminStatusKey,
    queryFn: async (): Promise<AdminStatus> => {
      const res = await fetch("/api/subscription/status");
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error ?? "Failed to load admin status");
      return json.data as AdminStatus;
    },
    staleTime: 60 * 1000,
  });
}
