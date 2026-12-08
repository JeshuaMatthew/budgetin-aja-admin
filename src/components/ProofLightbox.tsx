import { Download, RotateCw, ZoomIn, ZoomOut } from "lucide-react";
import { PhotoSlider } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import { downloadProofImage } from "../lib/proofDownload";

interface ProofLightboxProps {
  imageUrl: string | null;
  fileName: string;
  onClose: () => void;
  onNotify?: (
    type: "success" | "error",
    message: string,
    options?: { skipBrowserNotification?: boolean }
  ) => void;
}

export function ProofLightbox({
  imageUrl,
  fileName,
  onClose,
  onNotify,
}: ProofLightboxProps) {
  const images = imageUrl ? [{ key: imageUrl, src: imageUrl }] : [];

  const handleDownload = async () => {
    if (!imageUrl) return;
    try {
      await downloadProofImage(imageUrl, fileName);
      onNotify?.("success", "Bukti transfer berhasil diunduh.", {
        skipBrowserNotification: true,
      });
    } catch (err) {
      onNotify?.(
        "error",
        err instanceof Error ? err.message : "Gagal mengunduh gambar.",
        { skipBrowserNotification: true }
      );
    }
  };

  return (
    <PhotoSlider
      images={images}
      visible={Boolean(imageUrl)}
      onClose={onClose}
      maskOpacity={0.86}
      maskClosable
      pullClosable
      bannerVisible
      toolbarRender={({ scale, onScale, rotate, onRotate }) => (
        <div className="flex items-center gap-1.5 mr-2">
          <button
            type="button"
            onClick={() => onScale(Math.max(0.5, scale - 0.5))}
            aria-label="Perkecil gambar"
            title="Perkecil"
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onScale(Math.min(4, scale + 0.5))}
            aria-label="Perbesar gambar"
            title="Perbesar"
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onRotate(rotate + 90)}
            aria-label="Putar gambar 90 derajat"
            title="Putar 90°"
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
          >
            <RotateCw className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => void handleDownload()}
            aria-label="Unduh gambar bukti transfer"
            title="Unduh gambar"
            className="ml-1 inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1a56eb] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1744bd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Unduh</span>
          </button>
        </div>
      )}
      overlayRender={() =>
        fileName ? (
          <div className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4">
            <span className="rounded-full bg-slate-950/75 px-4 py-1.5 text-xs font-medium text-white/95 backdrop-blur-xs">
              {fileName}
            </span>
          </div>
        ) : null
      }
    />
  );
}
