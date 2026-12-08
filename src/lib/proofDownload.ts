const MIME_EXTENSION_MAP: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function inferExtensionFromUrl(imageUrl: string): string {
  const dataMatch = /^data:([^;,]+)[;,]/i.exec(imageUrl);
  if (dataMatch?.[1]) {
    const mapped = MIME_EXTENSION_MAP[dataMatch[1].toLowerCase()];
    if (mapped) return mapped;
  }

  try {
    const cleanPath = imageUrl.split("?")[0]?.split("#")[0] || "";
    const extMatch = /\.([a-z0-9]{2,5})$/i.exec(cleanPath);
    if (extMatch?.[1]) {
      return extMatch[1].toLowerCase();
    }
  } catch {
    // fallback below
  }

  return "png";
}

export function deriveProofDownloadFilename(
  fileName: string,
  imageUrl: string
): string {
  const trimmed = (fileName || "").trim();
  const sanitized = trimmed
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "_")
    .replace(/^-+|-+$/g, "");

  if (sanitized) {
    if (/\.[a-z0-9]{2,5}$/i.test(sanitized)) {
      return sanitized;
    }
    return `${sanitized}.${inferExtensionFromUrl(imageUrl)}`;
  }

  return `bukti-transfer.${inferExtensionFromUrl(imageUrl)}`;
}

function triggerAnchorDownload(href: string, downloadName: string): void {
  const link = document.createElement("a");
  link.href = href;
  link.download = downloadName;
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadProofImage(
  imageUrl: string,
  fileName: string
): Promise<string> {
  if (!imageUrl) {
    throw new Error("Gambar bukti transfer tidak tersedia.");
  }

  const downloadName = deriveProofDownloadFilename(fileName, imageUrl);

  if (
    imageUrl.startsWith("data:") ||
    imageUrl.startsWith("blob:") ||
    imageUrl.startsWith("/")
  ) {
    triggerAnchorDownload(imageUrl, downloadName);
    return downloadName;
  }

  try {
    const response = await fetch(imageUrl, { mode: "cors" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    try {
      triggerAnchorDownload(objectUrl, downloadName);
    } finally {
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    }
    return downloadName;
  } catch {
    triggerAnchorDownload(imageUrl, downloadName);
    return downloadName;
  }
}
