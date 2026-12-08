import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { DEFAULT_REJECTION_REASON } from "../lib/adminLogic";
import type { PaymentSubmission } from "../lib/types";

interface RejectModalProps {
  submission: PaymentSubmission | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

const PRESET_REASONS = [
  "Bukti transfer buram atau nominalnya kurang.",
  "Foto struk terpotong dan info transfer tidak lengkap.",
  "Dana belum masuk ke rekening atau QRIS kami.",
];

export function RejectModal({
  submission,
  busy,
  onCancel,
  onConfirm,
}: RejectModalProps) {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (submission) {
      setReason("");
    }
  }, [submission]);

  useEffect(() => {
    if (!submission) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [submission, busy, onCancel]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onConfirm(reason);
  };

  return (
    <AnimatePresence>
      {submission && (
        <motion.div
          key="reject-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-dialog-title"
        >
          <motion.div
            key="reject-modal-card"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="m3-card-elevated w-full max-w-lg p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="reject-dialog-title"
                  className="text-lg font-bold text-slate-900"
                >
                  Tolak Pembayaran?
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {submission.userName} · {submission.planLabel} ·{" "}
                  {submission.paymentMethod}
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={onCancel}
                aria-label="Tutup dialog penolakan"
                className="rounded-full bg-[#f4f6fc] p-2 text-slate-500 transition-colors hover:bg-[#e0e8ff] hover:text-slate-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Pilih alasan:
                </p>
                <div className="flex flex-col gap-2">
                  {PRESET_REASONS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setReason(preset)}
                      className="text-left rounded-2xl bg-[#f4f6fc] px-4 py-2.5 text-xs text-slate-700 transition-colors hover:bg-[#e0e8ff] hover:text-[#102a6b]"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="rejection-reason-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Alasan lain
                </label>
                <textarea
                  id="rejection-reason-input"
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={DEFAULT_REJECTION_REASON}
                  className="mt-1.5 w-full rounded-2xl border border-[#dce3f5] bg-[#f4f6fc] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#d92d20] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={onCancel}
                  className="rounded-full bg-[#eef2fc] px-5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-[#e0e8ff]"
                >
                  Batal
                </button>
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.97 }}
                  disabled={busy}
                  className="rounded-full bg-[#d92d20] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#b42318] disabled:opacity-60"
                >
                  {busy ? "Menyimpan..." : "Tolak Pembayaran"}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
