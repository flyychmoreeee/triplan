import { formatDateRange } from "./format";
import type { TripInfo } from "@/types/master-data";
import type { RundownEntry } from "@/types/rundown";
import { groupRundownByDay } from "./rundown-utils";

function slugifyFileName(text: string): string {
  const slug = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "acara";
}

function parseIsoDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export async function downloadRundownPdf(
  trip: TripInfo,
  items: RundownEntry[]
): Promise<void> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const marginX = 14;
  let cursorY = 18;

  // Header dokumen
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(15, 15, 18);
  doc.text(`Rundown — ${trip.name}`, marginX, cursorY);

  cursorY += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(95, 95, 105);

  const dateRange =
    trip.startDate && trip.endDate
      ? formatDateRange(parseIsoDate(trip.startDate), parseIsoDate(trip.endDate))
      : "";
  const subtitle = dateRange
    ? `${trip.villaName}  |  ${dateRange}`
    : trip.villaName;
  doc.text(subtitle, marginX, cursorY);

  if (trip.address) {
    cursorY += 5;
    doc.setFontSize(9);
    doc.text(trip.address, marginX, cursorY);
  }

  cursorY += 5;
  doc.setDrawColor(228, 228, 231);
  doc.line(marginX, cursorY, 196, cursorY);
  cursorY += 8;

  const groups = groupRundownByDay(items);

  if (groups.length === 0) {
    doc.setFontSize(10);
    doc.setTextColor(113, 113, 122);
    doc.text("Belum ada kegiatan yang dijadwalkan.", marginX, cursorY);
  } else {
    for (const group of groups) {
      if (cursorY > 265) {
        doc.addPage();
        cursorY = 18;
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(24, 24, 27);
      doc.text(group.heading, marginX, cursorY);
      cursorY += 3;

      const body = group.items.map((item) => {
        const timeLabel = item.endTime
          ? `${item.startTime} - ${item.endTime}`
          : item.startTime;
        const activityLabel = item.gameName
          ? `${item.activity}\n(Game: ${item.gameName})`
          : item.activity;

        return [
          timeLabel,
          activityLabel,
          item.location || "-",
          item.picName || "-",
          item.note || "-",
        ];
      });

      autoTable(doc, {
        startY: cursorY,
        margin: { left: marginX, right: marginX },
        head: [["Jam", "Kegiatan", "Lokasi", "PIC", "Catatan"]],
        body,
        theme: "grid",
        styles: {
          font: "helvetica",
          fontSize: 8.5,
          cellPadding: 2.8,
          textColor: [24, 24, 27],
          lineColor: [228, 228, 231],
          lineWidth: 0.2,
          valign: "top",
        },
        headStyles: {
          fillColor: [24, 24, 27],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 8.5,
        },
        alternateRowStyles: {
          fillColor: [250, 250, 250],
        },
        columnStyles: {
          0: { cellWidth: 26, fontStyle: "bold" },
          1: { cellWidth: 52 },
          2: { cellWidth: 34 },
          3: { cellWidth: 26 },
          4: { cellWidth: "auto" },
        },
      });

      const lastTable = (doc as unknown as { lastAutoTable?: { finalY: number } })
        .lastAutoTable;
      cursorY = (lastTable?.finalY ?? cursorY + 20) + 9;
    }
  }

  doc.save(`rundown-${slugifyFileName(trip.name)}.pdf`);
}
