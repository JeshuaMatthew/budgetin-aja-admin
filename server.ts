import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { put } from "@vercel/blob";
import { validateUploadPayload } from "./src/lib/uploadValidation.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();

  app.use(express.json({ limit: "6mb" }));

  app.options("/api/upload-proof", (_req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.status(204).end();
  });

  app.post("/api/upload-proof", async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");

    const validation = validateUploadPayload(req.body);
    if (!validation.ok) {
      res.status(validation.status).json({ error: validation.error });
      return;
    }

    const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
    if (!token) {
      res.status(503).json({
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

      res.status(200).json({ url: blob.url });
    } catch (err) {
      console.error("Upload proof error:", err);
      res.status(500).json({
        error: "Gagal mengunggah bukti pembayaran.",
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Budgetin Aja Admin Portal listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
