import { db } from "@/src/prisma/db";
import type {
  GenerateRundownAiInput,
  ReviseRundownAiInput,
  RundownAiDraftPayload,
  RundownAiResponse,
} from "@/types/rundown";

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

interface TripAiContext {
  trip: {
    name: string;
    villaName: string;
    address: string;
    startDate: string;
    endDate: string;
  };
  memberCount: number;
  games: {
    id: number;
    name: string;
    description: string;
    durationMinutes: number;
  }[];
  consumables: {
    name: string;
    type: string;
    quantity: number;
    unit: string;
  }[];
  existingRundown: {
    date: string;
    startTime: string;
    endTime: string;
    activity: string;
  }[];
}

function getFallbackDates(): { startDate: string; endDate: string } {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const fmt = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  return { startDate: fmt(today), endDate: fmt(tomorrow) };
}

async function loadTripContextForAi(): Promise<TripAiContext> {
  const [tripRow, gameRows, consumableRows, memberRows, rundownRows] =
    await Promise.all([
      db.orm.public.Trip.orderBy((t) => t.id.asc()).first(),
      db.orm.public.Game.select("id", "name", "description", "durationMinutes")
        .orderBy((g) => g.id.asc())
        .all(),
      db.orm.public.Consumable.select("name", "type", "quantity", "unit")
        .orderBy((c) => c.type.asc())
        .all(),
      db.orm.public.Member.select("id").all(),
      db.orm.public.RundownItem.select(
        "date",
        "startTime",
        "endTime",
        "activity"
      )
        .orderBy([(r) => r.date.asc(), (r) => r.startTime.asc()])
        .all(),
    ]);

  const fallback = getFallbackDates();
  const startDate =
    tripRow?.startDate && ISO_DATE_RE.test(tripRow.startDate)
      ? tripRow.startDate
      : fallback.startDate;
  const endDate =
    tripRow?.endDate && ISO_DATE_RE.test(tripRow.endDate)
      ? tripRow.endDate
      : startDate;

  return {
    trip: {
      name: tripRow?.name || "Liburan Kelas",
      villaName: tripRow?.villaName || "Villa",
      address: tripRow?.address || "",
      startDate,
      endDate,
    },
    memberCount: memberRows.length,
    games: gameRows,
    consumables: consumableRows,
    existingRundown: rundownRows,
  };
}

function buildSystemPrompt(ctx: TripAiContext): string {
  const gamesText =
    ctx.games.length > 0
      ? ctx.games
          .map(
            (g) =>
              `- [gameId=${g.id}] ${g.name} (${g.durationMinutes} menit): ${g.description}`
          )
          .join("\n")
      : "- Belum ada game tercatat di database.";

  const consumablesText =
    ctx.consumables.length > 0
      ? ctx.consumables
          .slice(0, 40)
          .map((c) => `- ${c.name} (${c.type}, ${c.quantity} ${c.unit})`)
          .join("\n")
      : "- Belum ada data konsumsi tercatat.";

  return `Kamu adalah asisten perencana acara (rundown) liburan kelas ke villa bernama Triplan AI.
Tugasmu adalah menyusun atau merevisi jadwal rundown yang realistis, menyenangkan, tidak bentrok jamnya, dan sesuai dengan data nyata kelas berikut:

=== DATA LIBURAN DARI DATABASE ===
- Nama Trip: ${ctx.trip.name}
- Villa: ${ctx.trip.villaName}${ctx.trip.address ? ` (${ctx.trip.address})` : ""}
- Rentang Tanggal: ${ctx.trip.startDate} s.d. ${ctx.trip.endDate}
- Jumlah Peserta: ${ctx.memberCount > 0 ? `${ctx.memberCount} orang` : "belum diisi"}

Daftar Games yang sudah disiapkan kelas:
${gamesText}

Daftar Konsumsi / Bahan Makanan & Minuman:
${consumablesText}

=== ATURAN PENYUSUNAN RUNDOWN ===
1. Gunakan Bahasa Indonesia yang natural, singkat, dan jelas.
2. Semua tanggal HARUS berada dalam rentang ${ctx.trip.startDate} sampai ${ctx.trip.endDate} dengan format "YYYY-MM-DD".
3. Format jam HARUS 24-jam "HH:mm" (contoh: "07:30", "19:00"). endTime HARUS lebih besar dari startTime pada hari yang sama. Jangan membuat kegiatan yang melewati tengah malam dalam 1 baris (maksimal "23:59").
4. Pastikan TIDAK ADA dua kegiatan yang jamnya saling tumpang tindih pada tanggal yang sama.
5. Jika kamu menjadwalkan salah satu game dari daftar database di atas, WAJIB isi "gameId" dengan ID game yang tepat dan sesuaikan durasinya dengan durationMinutes game tersebut. Untuk kegiatan non-game, isi "gameId": null.
6. Kamu BOLEH dan DIANJURKAN menambahkan kegiatan pendukung yang wajar untuk liburan villa kelas: kumpul di titik kumpul, perjalanan, check-in & pembagian kamar, ISHOMA / makan, masak / BBQ (jika relevan dengan konsumsi), waktu bebas / berenang, sesi games, makrab / malam keakraban, istirahat tidur, sarapan, foto bersama, bersih-bersih & check-out, perjalanan pulang.
7. Pada field "reply", berikan ringkasan singkat (2–4 kalimat) mengenai jadwal yang disusun atau perubahan apa saja yang baru dilakukan atas permintaan revisi pengguna.`;
}

const RUNDOWN_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["reply", "items"],
  properties: {
    reply: {
      type: "string",
      description:
        "Penjelasan singkat dalam Bahasa Indonesia mengenai rundown atau revisi yang dibuat.",
    },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "date",
          "startTime",
          "endTime",
          "activity",
          "location",
          "gameId",
          "note",
        ],
        properties: {
          date: {
            type: "string",
            description: "Tanggal kegiatan format YYYY-MM-DD",
          },
          startTime: {
            type: "string",
            description: "Jam mulai format HH:mm (24 jam)",
          },
          endTime: {
            type: "string",
            description: "Jam selesai format HH:mm (24 jam, setelah startTime)",
          },
          activity: {
            type: "string",
            description: "Nama kegiatan yang jelas dan singkat",
          },
          location: {
            type: ["string", "null"],
            description: "Lokasi kegiatan (misal: Halaman Villa, Kolam Renang)",
          },
          gameId: {
            type: ["integer", "null"],
            description: "ID game dari daftar database jika kegiatan ini adalah game tersebut, atau null",
          },
          note: {
            type: ["string", "null"],
            description: "Catatan singkat opsional untuk kegiatan",
          },
        },
      },
    },
  },
} as const;

interface RawAiItem {
  date?: unknown;
  startTime?: unknown;
  endTime?: unknown;
  activity?: unknown;
  location?: unknown;
  gameId?: unknown;
  note?: unknown;
}

interface RawAiPayload {
  reply?: unknown;
  items?: unknown;
}

function sanitizeAiItems(
  rawItems: unknown,
  ctx: TripAiContext
): RundownAiDraftPayload[] {
  if (!Array.isArray(rawItems)) return [];
  const validGameIds = new Set(ctx.games.map((g) => g.id));
  const sanitized: RundownAiDraftPayload[] = [];

  for (const raw of rawItems as RawAiItem[]) {
    const activity =
      typeof raw.activity === "string" ? raw.activity.trim() : "";
    if (!activity) continue;

    const rawDate = typeof raw.date === "string" ? raw.date.trim() : "";
    const date = ISO_DATE_RE.test(rawDate) ? rawDate : ctx.trip.startDate;

    const rawStart =
      typeof raw.startTime === "string" ? raw.startTime.trim() : "";
    if (!TIME_RE.test(rawStart)) continue;

    const rawEnd = typeof raw.endTime === "string" ? raw.endTime.trim() : "";
    const endTime =
      TIME_RE.test(rawEnd) && rawEnd > rawStart ? rawEnd : null;

    const location =
      typeof raw.location === "string" && raw.location.trim()
        ? raw.location.trim()
        : null;

    const note =
      typeof raw.note === "string" && raw.note.trim() ? raw.note.trim() : null;

    const gameId =
      typeof raw.gameId === "number" &&
      Number.isInteger(raw.gameId) &&
      validGameIds.has(raw.gameId)
        ? raw.gameId
        : null;

    sanitized.push({
      date,
      startTime: rawStart,
      endTime,
      activity,
      location,
      gameId,
      note,
    });
  }

  return sanitized.sort((a, b) => {
    const d = a.date.localeCompare(b.date);
    if (d !== 0) return d;
    return a.startTime.localeCompare(b.startTime);
  });
}

async function callOpenAiStructured(
  messages: { role: "system" | "user" | "assistant"; content: string }[],
  ctx: TripAiContext
): Promise<RundownAiResponse> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY belum diatur di file .env. Tambahkan OPENAI_API_KEY terlebih dahulu lalu restart server."
    );
  }

  const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;

  const response = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "rundown_plan",
          strict: true,
          schema: RUNDOWN_JSON_SCHEMA,
        },
      },
    }),
  });

  if (!response.ok) {
    let errMessage = `OpenAI API gagal (HTTP ${response.status}).`;
    try {
      const errBody = (await response.json()) as {
        error?: { message?: string };
      };
      if (errBody.error?.message) {
        errMessage = `OpenAI: ${errBody.error.message}`;
      }
    } catch {
      // Abaikan error parsing body
    }
    throw new Error(errMessage);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string | null } }[];
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI tidak mengembalikan isi jadwal.");
  }

  let parsed: RawAiPayload;
  try {
    parsed = JSON.parse(content) as RawAiPayload;
  } catch {
    throw new Error("Format respons AI tidak valid. Silakan coba lagi.");
  }

  const items = sanitizeAiItems(parsed.items, ctx);
  if (items.length === 0) {
    throw new Error(
      "AI belum menghasilkan daftar kegiatan yang valid. Coba ulangi dengan instruksi lebih jelas."
    );
  }

  const reply =
    typeof parsed.reply === "string" && parsed.reply.trim()
      ? parsed.reply.trim()
      : `Berhasil menyusun ${items.length} kegiatan rundown.`;

  return { reply, items };
}

export async function generateRundownWithAi(
  input: GenerateRundownAiInput
): Promise<RundownAiResponse> {
  const ctx = await loadTripContextForAi();
  const paceLabel =
    input.pace === "santai"
      ? "Santai (banyak waktu bebas, jeda istirahat longgar, tidak terburu-buru)"
      : input.pace === "padat"
        ? "Padat & Seru (banyak aktivitas terstruktur dan games dimaksimalkan)"
        : "Seimbang (kombinasi pas antara games, kegiatan bersama, dan waktu santai)";

  const userPrompt = [
    `Tolong buatkan draft rundown liburan kelas untuk tanggal ${ctx.trip.startDate} sampai ${ctx.trip.endDate}.`,
    `- Jam kumpul / berangkat Hari 1: ${input.departureTime || "07:00"}`,
    `- Jam check-out / pulang hari terakhir: ${input.checkoutTime || "12:00"}`,
    `- Gaya acara: ${paceLabel}`,
    input.notes.trim()
      ? `- Catatan & permintaan khusus dari ketua kelas: ${input.notes.trim()}`
      : "- Tidak ada catatan khusus tambahan, buat semenarik dan senyaman mungkin untuk anak kelas.",
  ].join("\n");

  return callOpenAiStructured(
    [
      { role: "system", content: buildSystemPrompt(ctx) },
      { role: "user", content: userPrompt },
    ],
    ctx
  );
}

export async function reviseRundownWithAi(
  input: ReviseRundownAiInput
): Promise<RundownAiResponse> {
  const ctx = await loadTripContextForAi();

  const recentHistory = input.history.slice(-6).map((msg) => ({
    role: msg.role,
    content: msg.content,
  }));

  const revisionPrompt = [
    "Berikut adalah draft rundown saat ini (sudah termasuk edit manual jika ada):",
    JSON.stringify(input.currentDraft),
    "",
    `Permintaan revisi dari ketua kelas: "${input.instruction.trim()}"`,
    "",
    "Kembalikan seluruh daftar rundown terbaru yang sudah direvisi sesuai permintaan di atas (tetap pertahankan kegiatan lain yang tidak diminta diubah, pastikan tidak ada jam bentrok, dan jelaskan secara singkat perubahan yang kamu lakukan di field reply).",
  ].join("\n");

  return callOpenAiStructured(
    [
      { role: "system", content: buildSystemPrompt(ctx) },
      ...recentHistory,
      { role: "user", content: revisionPrompt },
    ],
    ctx
  );
}
