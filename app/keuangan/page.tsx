import type { Metadata } from "next";
import { FinanceWorkspace } from "@/components/section/keuangan";
import { getMockFinanceData } from "@/lib/finance-mock";

export const metadata: Metadata = {
  title: "Keuangan — Triplan",
  description:
    "Catat asal dana masuk dan pengeluaran liburan kelas secara terstruktur.",
};

export default function KeuanganPage() {
  const initialData = getMockFinanceData();

  return <FinanceWorkspace initialData={initialData} />;
}
