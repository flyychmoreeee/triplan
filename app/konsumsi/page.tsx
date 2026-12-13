import type { Metadata } from "next";
import { ConsumableWorkspace } from "@/components/section/konsumsi";

export const metadata: Metadata = {
  title: "Konsumsi — Triplan",
  description:
    "Catat makanan, minuman, snack, bumbu, serta perlengkapan alat masak secara terstruktur.",
};

export default function KonsumsiPage() {
  return <ConsumableWorkspace />;
}
