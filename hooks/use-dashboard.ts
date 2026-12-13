"use client";

import { useQuery } from "@tanstack/react-query";
import { getDashboardDataAction } from "@/actions/dashboard.actions";
import { queryKeys } from "@/lib/query-keys";

export function useDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: () => getDashboardDataAction(),
  });
}
