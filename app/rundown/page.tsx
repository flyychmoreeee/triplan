import type { Metadata } from "next";
import { RundownWorkspace } from "@/components/section/rundown";

export const metadata: Metadata = {
  title: "Rundown Acara — Triplan",
  description:
    "Susun jadwal liburan kelas per hari dan unduh sebagai dokumen PDF.",
};

export default function RundownPage() {
  return <RundownWorkspace />;
}
