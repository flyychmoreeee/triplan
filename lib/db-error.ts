interface PostgresLikeError {
  code?: string;
  cause?: PostgresLikeError;
  message?: string;
}

function extractPgCode(error: unknown): string | undefined {
  let current = error as PostgresLikeError | undefined;
  let depth = 0;

  while (current && depth < 5) {
    if (typeof current.code === "string" && /^\d{5}$/.test(current.code)) {
      return current.code;
    }
    current = current.cause;
    depth += 1;
  }

  return undefined;
}

export interface DbErrorMessages {
  unique?: string;
  foreignKey?: string;
  fallback?: string;
}

export function formatDbError(
  error: unknown,
  messages: DbErrorMessages = {}
): string {
  const code = extractPgCode(error);

  if (code === "23505") {
    return messages.unique ?? "Data dengan nama yang sama sudah ada.";
  }

  if (code === "23503") {
    return (
      messages.foreignKey ??
      "Data tidak dapat dihapus karena masih digunakan di bagian lain."
    );
  }

  return messages.fallback ?? "Terjadi kesalahan saat menyimpan ke database.";
}
