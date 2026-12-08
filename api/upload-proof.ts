import type { IncomingMessage, ServerResponse } from "node:http";
import { put } from "@vercel/blob";
import { validateUploadPayload } from "../src/lib/uploadValidation";

type VercelRequest = IncomingMessage & {
  body?: unknown;
  method?: string;
};

type VercelResponse = ServerResponse & {
  status?: (code: number) => VercelResponse;
  json?: (body: unknown) => void;
};

const MAX_BODY_BYTES = 6 * 1024 * 1024;

function sendJson(res: VercelResponse, statusCode: number, payload: unknown): void {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === "string") {
      return JSON.parse(req.body);
    }
    return req.body;
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buf = typeof chunk === "string" ? Buffer.from(chunk) : chunk;
    totalBytes += buf.byteLength;
    if (totalBytes > MAX_BODY_BYTES) {
      throw new Error("BODY_TOO_LARGE");
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString("utf8").trim();
  return raw ? JSON.parse(raw) : null;
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Metode tidak diizinkan." });
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    if (err instanceof Error && err.message === "BODY_TOO_LARGE") {
      sendJson(res, 413, { error: "Ukuran payload terlalu besar." });
      return;
    }
    sendJson(res, 400, { error: "Format JSON tidak valid." });
    return;
  }

  const validation = validateUploadPayload(body);
  if (!validation.ok) {
    sendJson(res, validation.status, { error: validation.error });
    return;
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!token) {
    sendJson(res, 503, {
      error: "BLOB_READ_WRITE_TOKEN belum dikonfigurasi di server.",
    });
    return;
  }

  try {
    const blob = await put(
      `payment-proofs/${Date.now()}_${validation.safeName}`,
      validation.buffer,
      {
        access: "public",
        contentType: validation.mimeType,
        addRandomSuffix: true,
        token,
      }
    );

    sendJson(res, 200, { url: blob.url });
  } catch (err) {
    console.error("Upload proof error:", err);
    sendJson(res, 500, { error: "Gagal mengunggah bukti pembayaran." });
  }
}
