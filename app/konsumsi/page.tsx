import type { Metadata } from "next";
import { ConsumableWorkspace } from "@/components/section/konsumsi";
import { getMockConsumableData } from "@/lib/consumable-mock";

export const metadata: Metadata = {
  title: "Konsumsi — Triplan",
  description:
    "Catat makanan, minuman, snack, dan bumbu lengkap dengan jumlah, satuan, dan total harga.",
};

export default function KonsumsiPage() {
  const initialData = getMockConsumableData();

  return <ConsumableWorkspace initialData={initialData} />;
}
