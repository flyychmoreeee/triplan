"use server";

import { revalidatePath } from "next/cache";
import { formatDbError } from "@/lib/db-error";
import * as rundownService from "@/services/rundown.service";
import { fail, ok, type ActionResult } from "@/types/action-result";
import type {
  RundownBundle,
  RundownEntry,
  RundownInput,
} from "@/types/rundown";

export async function getRundownBundleAction(): Promise<RundownBundle> {
  return rundownService.getRundownBundle();
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

function validateRundownInput(input: RundownInput): string | null {
  if (!input.activity.trim()) {
    return "Nama kegiatan wajib diisi.";
  }
  if (!ISO_DATE_RE.test(input.date.trim())) {
    return "Tanggal kegiatan tidak valid.";
  }
  if (!TIME_RE.test(input.startTime.trim())) {
    return "Jam mulai tidak valid.";
  }
  const endTime = input.endTime?.trim() ?? "";
  if (endTime) {
    if (!TIME_RE.test(endTime)) {
      return "Jam selesai tidak valid.";
    }
    if (endTime <= input.startTime.trim()) {
      return "Jam selesai harus setelah jam mulai.";
    }
  }
  if (
    input.picId !== undefined &&
    input.picId !== null &&
    (!Number.isInteger(input.picId) || input.picId <= 0)
  ) {
    return "PIC tidak valid.";
  }
  if (
    input.gameId !== undefined &&
    input.gameId !== null &&
    (!Number.isInteger(input.gameId) || input.gameId <= 0)
  ) {
    return "Game terkait tidak valid.";
  }
  return null;
}

export async function createRundownItemAction(
  input: RundownInput
): Promise<ActionResult<RundownEntry>> {
  const err = validateRundownInput(input);
  if (err) return fail(err);

  try {
    const item = await rundownService.createRundownItem({
      date: input.date.trim(),
      startTime: input.startTime.trim(),
      endTime: input.endTime?.trim() || null,
      activity: input.activity.trim(),
      location: input.location?.trim() || null,
      picId: input.picId ?? null,
      gameId: input.gameId ?? null,
      note: input.note?.trim() || null,
    });
    revalidatePath("/rundown");
    revalidatePath("/");
    return ok(item);
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal menambah kegiatan rundown." })
    );
  }
}

export async function updateRundownItemAction(
  id: number,
  input: RundownInput
): Promise<ActionResult<RundownEntry>> {
  const err = validateRundownInput(input);
  if (err) return fail(err);

  try {
    const item = await rundownService.updateRundownItem(id, {
      date: input.date.trim(),
      startTime: input.startTime.trim(),
      endTime: input.endTime?.trim() || null,
      activity: input.activity.trim(),
      location: input.location?.trim() || null,
      picId: input.picId ?? null,
      gameId: input.gameId ?? null,
      note: input.note?.trim() || null,
    });
    revalidatePath("/rundown");
    revalidatePath("/");
    return ok(item);
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal memperbarui kegiatan rundown." })
    );
  }
}

export async function deleteRundownItemAction(
  id: number
): Promise<ActionResult<{ id: number }>> {
  try {
    await rundownService.deleteRundownItem(id);
    revalidatePath("/rundown");
    revalidatePath("/");
    return ok({ id });
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal menghapus kegiatan rundown." })
    );
  }
}
