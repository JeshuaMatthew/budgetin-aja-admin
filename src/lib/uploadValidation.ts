export const ALLOWED_PROOF_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export const MAX_PROOF_BYTES = 4 * 1024 * 1024;

export interface UploadValidationSuccess {
  ok: true;
  buffer: Buffer;
  safeName: string;
  mimeType: string;
}

export interface UploadValidationFailure {
  ok: false;
  status: number;
  error: string;
}

export function validateUploadPayload(
  body: unknown
): UploadValidationSuccess | UploadValidationFailure {
  if (!body || typeof body !== "object") {
    return { ok: false, status: 400, error: "Payload tidak lengkap." };
  }

  const record = body as Record<string, unknown>;
  const rawFileName = record.fileName;
  const rawMimeType = record.mimeType;
  const rawBase64 = record.base64Data;

  if (
    typeof rawFileName !== "string" ||
    typeof rawMimeType !== "string" ||
    typeof rawBase64 !== "string" ||
    !rawFileName.trim() ||
    !rawMimeType.trim() ||
    !rawBase64.trim()
  ) {
    return { ok: false, status: 400, error: "Payload tidak lengkap." };
  }

  const mimeType = rawMimeType.trim().toLowerCase();
  if (!ALLOWED_PROOF_MIME.has(mimeType)) {
    return {
      ok: false,
      status: 400,
      error: "Format gambar harus JPG, PNG, atau WEBP.",
    };
  }

  const cleanedBase64 = rawBase64
    .trim()
    .replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, "");

  if (!/^[A-Za-z0-9+/=\s]+$/.test(cleanedBase64)) {
    return {
      ok: false,
      status: 400,
      error: "Data base64 gambar tidak valid.",
    };
  }

  const buffer = Buffer.from(cleanedBase64, "base64");
  if (buffer.byteLength === 0 || buffer.byteLength > MAX_PROOF_BYTES) {
    return {
      ok: false,
      status: 400,
      error: "Ukuran gambar maksimal 4 MB.",
    };
  }

  const sanitized = rawFileName
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/^\.+/, "");
  const safeName = sanitized.length > 0 ? sanitized : "proof.jpg";

  return {
    ok: true,
    buffer,
    safeName,
    mimeType,
  };
}
