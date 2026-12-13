import type { Metadata } from "next";
import { RundownWorkspace } from "@/components/section/rundown";
import { getMockRundownData } from "@/lib/rundown-mock";

export const metadata: Metadata = {
  title: "Rundown Acara — Triplan",
  description:
    "Susun jadwal liburan kelas per hari dan unduh sebagai dokumen PDF.",
};

export default function RundownPage() {
  const initialData = getMockRundownData();

  return <RundownWorkspace initialData={initialData} />;
}
