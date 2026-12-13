"use server";

import { getDashboardData } from "@/services/dashboard.service";
import type { DashboardData } from "@/types/dashboard";

export async function getDashboardDataAction(): Promise<DashboardData> {
  return getDashboardData();
}
