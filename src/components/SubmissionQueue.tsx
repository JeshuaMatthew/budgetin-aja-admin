import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle2,
  Clock,
  ImageOff,
  Maximize2,
  Search,
  Wallet,
  XCircle,
} from "lucide-react";
import {
  computeQueueSummary,
  filterSubmissions,
  formatDateTimeId,
  formatRupiah,
  isSafeProofImageUrl,
} from "../lib/adminLogic";
import type { PaymentSubmission, StatusFilter } from "../lib/types";
import { M3ExpressiveShape } from "./M3ExpressiveShape";

interface SubmissionQueueProps {
  submissions: PaymentSubmission[];
  loading: boolean;
  error: string | null;
  busyId: string | null;
  onApprove: (sub: PaymentSubmission) => void;
  onOpenReject: (sub: PaymentSubmission) => void;
  onOpenLightbox: (url: string, fileName: string) => void;
  onRetry?: () => void;
}

function StatusLabel({ status }: { status: PaymentSubmission["status"] }) {
  if (status === "APPROVED") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0b875b] whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Disetujui
      </span>
    );
  }
  if (status === "REJECTED") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d92d20] whitespace-nowrap">
        <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Ditolak
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d56e8] whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      Menunggu
    </span>
  );
}

export function SubmissionQueue({
  submissions,
  loading,
  error,
  busyId,
  onApprove,
  onOpenReject,
  onOpenLightbox,
  onRetry,
}: SubmissionQueueProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const summary = useMemo(
    () => computeQueueSummary(submissions),
    [submissions]
  );

  const filtered = useMemo(
    () => filterSubmissions(submissions, statusFilter, searchQuery),
    [submissions, statusFilter, searchQuery]
  );

  const selected = useMemo(() => {
    if (filtered.length === 0) return null;
    if (selectedId) {
      const match = filtered.find((item) => item.docId === selectedId);
      if (match) return match;
    }
    return filtered[0];
  }, [filtered, selectedId]);

  const filterTabs: { id: StatusFilter; label: string; count: number }[] = [
    { id: "ALL", label: "Semua", count: summary.total },
    { id: "PENDING", label: "Menunggu", count: summary.pending },
    { id: "APPROVED", label: "Disetujui", count: summary.approved },
    { id: "REJECTED", label: "Ditolak", count: summary.rejected },
  ];

  const safeImageUrl =
    selected && isSafeProofImageUrl(selected.proofImageDataUrl)
      ? selected.proofImageDataUrl
      : null;

  const isImageBroken = selected
    ? Boolean(brokenImages[`${selected.docId}:${selected.proofImageDataUrl}`])
    : false;

  return (
    <div className="space-y-5">
      {/* Expressive Summary Band: Cobalt-Violet Hero + Tonal Scalloped Cards */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="m3-hero-gradient relative overflow-hidden rounded-[26px] p-5 text-white lg:col-span-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 right-14 h-28 w-28 rounded-full bg-white/8"
          />
          <div className="relative flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-white/85">
                Menunggu Dicek
              </p>
              <p className="mt-1 font-display text-3xl font-bold tracking-tight text-white tabular-nums">
                {formatRupiah(summary.pendingAmount)}
              </p>
              <p className="mt-1.5 text-xs text-white/85 tabular-nums">
                {summary.pending > 0
                  ? `Dari ${summary.pending} pembayaran masuk`
                  : "Semua sudah beres"}
              </p>
            </div>
            <M3ExpressiveShape colorClass="text-white/20" sizeClass="h-12 w-12">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </M3ExpressiveShape>
          </div>
        </motion.div>

        <div className="grid grid-cols-3 gap-3 lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: 0.03, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between rounded-[24px] bg-[#e4ecff] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <M3ExpressiveShape
                colorClass="text-[#1d56e8]"
                sizeClass="h-10 w-10"
              >
                <Clock className="h-4 w-4" aria-hidden="true" />
              </M3ExpressiveShape>
              <span className="font-display text-2xl font-bold text-[#102a6b] tabular-nums">
                {summary.pending}
              </span>
            </div>
            <p className="mt-2 text-xs font-semibold text-[#102a6b]">
              Menunggu
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between rounded-[24px] bg-[#dff7ec] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <M3ExpressiveShape
                colorClass="text-[#0b875b]"
                sizeClass="h-10 w-10"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </M3ExpressiveShape>
              <span className="font-display text-2xl font-bold text-[#065f46] tabular-nums">
                {summary.approved}
              </span>
            </div>
            <p className="mt-2 text-xs font-semibold text-[#065f46]">
              Disetujui
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: 0.09, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between rounded-[24px] bg-[#f1e8ff] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <M3ExpressiveShape
                colorClass="text-[#6d28d9]"
                sizeClass="h-10 w-10"
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
              </M3ExpressiveShape>
              <span className="font-display text-2xl font-bold text-[#4c1d95] tabular-nums">
                {summary.rejected}
              </span>
            </div>
            <p className="mt-2 text-xs font-semibold text-[#4c1d95]">
              Ditolak
            </p>
          </motion.div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#feeceb] px-4 py-3 text-sm text-[#b42318]"
        >
          <span>{error}</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#b42318] hover:bg-rose-50"
            >
              Coba Lagi
            </button>
          )}
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter status pengajuan"
          className="grid grid-cols-2 gap-1 rounded-2xl bg-[#e7ecf9] p-1 sm:inline-flex sm:items-center sm:rounded-full"
        >
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                aria-pressed={active}
                className={`relative rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums sm:rounded-full ${
                  active
                    ? "text-[#1d56e8]"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="queue-filter-pill"
                    transition={{ type: "spring", stiffness: 450, damping: 34 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl bg-white shadow-xs sm:rounded-full"
                  />
                )}
                <span className="relative z-10">
                  {tab.label} ({tab.count})
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <label htmlFor="submission-search" className="sr-only">
            Cari nama, email, atau metode pembayaran
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="submission-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama atau email..."
            className="w-full rounded-full border border-[#dce3f5] bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1d56e8] focus:outline-none"
          />
        </div>
      </div>

      {/* Master-Detail Verification Workspace */}
      {loading ? (
        <div
          aria-busy="true"
          aria-label="Memuat antrean verifikasi"
          className="m3-card-elevated grid grid-cols-1 divide-y divide-[#eef2fc] overflow-hidden lg:grid-cols-12 lg:divide-x lg:divide-y-0"
        >
          <div className="divide-y divide-[#eef2fc] lg:col-span-5">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="p-4 space-y-2 animate-pulse">
                <div className="h-4 w-40 rounded-full bg-slate-200" />
                <div className="h-3 w-56 rounded-full bg-slate-100" />
                <div className="h-3 w-28 rounded-full bg-slate-100" />
              </div>
            ))}
          </div>
          <div className="p-6 lg:col-span-7 space-y-4 animate-pulse">
            <div className="h-6 w-48 rounded-full bg-slate-200" />
            <div className="h-64 w-full rounded-[20px] bg-slate-100" />
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="m3-card-elevated px-6 py-12 text-center"
        >
          <p className="text-sm font-bold text-slate-900">
            Belum ada yang cocok
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {submissions.length === 0
              ? "Belum ada bukti transfer yang masuk."
              : "Coba ganti filter atau kata kunci lain."}
          </p>
          {(statusFilter !== "ALL" || searchQuery.trim() !== "") && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter("ALL");
                setSearchQuery("");
              }}
              className="mt-4 rounded-full bg-[#eef2fc] px-5 py-2 text-xs font-semibold text-[#1d56e8] hover:bg-[#e0e8ff]"
            >
              Tampilkan Semua
            </button>
          )}
        </motion.div>
      ) : (
        <div className="m3-card-elevated grid grid-cols-1 overflow-hidden lg:grid-cols-12 lg:divide-x lg:divide-[#eef2fc]">
          {/* Left Column: Submission List */}
          <div
            aria-label="Daftar pengajuan pembayaran"
            className="divide-y divide-[#eef2fc] lg:col-span-5 lg:max-h-[580px] lg:overflow-y-auto"
          >
            {filtered.map((item) => {
              const isSelected = selected?.docId === item.docId;
              return (
                <button
                  key={item.docId}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.docId);
                    if (
                      typeof window !== "undefined" &&
                      window.innerWidth < 1024
                    ) {
                      document
                        .getElementById("submission-detail-pane")
                        ?.scrollIntoView({
                          behavior: "smooth",
                          block: "start",
                        });
                    }
                  }}
                  aria-current={isSelected ? "true" : undefined}
                  aria-label={`Pilih pengajuan ${item.userName}, ${item.planLabel}, ${formatRupiah(item.amount)}`}
                  className={`w-full text-left px-5 py-4 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1d56e8] ${
                    isSelected
                      ? "bg-[#eef2fc]"
                      : "bg-white hover:bg-[#f8faff]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 truncate">
                        {item.userName}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {item.userEmail}
                      </p>
                    </div>
                    <StatusLabel status={item.status} />
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <span>
                      {item.planLabel} · {item.paymentMethod}
                    </span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {formatRupiah(item.amount)}
                    </span>
                  </div>

                  <p className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                    {formatDateTimeId(item.submittedAt)}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Column: Selected Submission Inspector */}
          <div
            id="submission-detail-pane"
            className="border-t border-[#eef2fc] lg:col-span-7 lg:border-t-0"
          >
            <AnimatePresence mode="wait">
              {selected && (
                <motion.section
                  key={selected.docId}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  aria-label="Detail pengajuan terpilih"
                  className="p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-lg font-bold text-slate-900">
                          {selected.userName}
                        </h2>
                        <StatusLabel status={selected.status} />
                      </div>
                      <p className="text-sm text-slate-600">
                        {selected.userEmail}
                      </p>
                    </div>

                    {selected.status === "PENDING" && (
                      <div className="flex items-center gap-2.5 shrink-0">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          disabled={busyId === selected.docId}
                          onClick={() => onOpenReject(selected)}
                          className="min-h-[42px] rounded-full bg-[#feeceb] px-5 py-2 text-xs font-semibold text-[#b42318] whitespace-nowrap shrink-0 transition-colors hover:bg-[#fbd5d2] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d92d20]"
                        >
                          Tolak
                        </motion.button>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          disabled={busyId === selected.docId}
                          onClick={() => onApprove(selected)}
                          className="min-h-[42px] rounded-full bg-[#0b875b] px-5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#086e4a] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b875b]"
                        >
                          {busyId === selected.docId
                            ? "Memproses..."
                            : "Setujui"}
                        </motion.button>
                      </div>
                    )}
                  </div>

                  <dl className="grid grid-cols-2 gap-4 rounded-[20px] bg-[#f4f6fc] p-4 text-sm sm:grid-cols-4">
                    <div>
                      <dt className="text-xs text-slate-500">Paket</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">
                        {selected.planLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Nominal</dt>
                      <dd className="mt-0.5 font-mono font-bold text-slate-900 tabular-nums">
                        {formatRupiah(selected.amount)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Metode</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">
                        {selected.paymentMethod}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Dikirim</dt>
                      <dd className="mt-0.5 font-mono text-xs text-slate-700 tabular-nums">
                        {formatDateTimeId(selected.submittedAt)}
                      </dd>
                    </div>
                  </dl>

                  {selected.note && (
                    <div className="rounded-2xl bg-[#eef2fc] px-4 py-2.5 text-xs text-[#102a6b]">
                      <span className="font-semibold">Catatan: </span>
                      {selected.note}
                    </div>
                  )}

                  {selected.status !== "PENDING" && (
                    <div className="rounded-2xl bg-[#f4f6fc] px-4 py-3 text-xs text-slate-700 space-y-1">
                      <p>
                        <span className="font-semibold text-slate-900">
                          Dicek oleh:{" "}
                        </span>
                        {selected.reviewedBy || "Admin"} ·{" "}
                        <span className="font-mono tabular-nums">
                          {formatDateTimeId(selected.reviewedAt)}
                        </span>
                      </p>
                      {selected.rejectionReason && (
                        <p className="text-[#b42318] font-medium">
                          <span className="font-semibold">Alasan: </span>
                          {selected.rejectionReason}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Proof Image Viewer */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-700">
                        Bukti Transfer
                      </p>
                      {safeImageUrl && !isImageBroken && (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() =>
                            onOpenLightbox(safeImageUrl, selected.proofFileName)
                          }
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2fc] px-3.5 py-1.5 text-xs font-semibold text-[#1d56e8] transition-colors hover:bg-[#e0e8ff] whitespace-nowrap shrink-0"
                        >
                          <Maximize2
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Perbesar
                        </motion.button>
                      )}
                    </div>

                    {safeImageUrl && !isImageBroken ? (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenLightbox(safeImageUrl, selected.proofFileName)
                        }
                        aria-label={`Perbesar bukti transfer ${selected.userName}`}
                        className="group relative flex w-full cursor-zoom-in items-center justify-center rounded-[22px] bg-[#f4f6fc] p-3 transition-colors hover:bg-[#eaeffb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a56eb]"
                      >
                        <img
                          src={safeImageUrl}
                          alt={`Bukti transfer ${selected.userName} (${selected.proofFileName})`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({
                              ...prev,
                              [`${selected.docId}:${selected.proofImageDataUrl}`]:
                                true,
                            }))
                          }
                          className="max-h-[260px] w-auto rounded-xl object-contain transition-transform duration-200 group-hover:scale-[1.015]"
                        />
                      </button>
                    ) : (
                      <div className="flex flex-col items-center justify-center rounded-[22px] bg-[#f4f6fc] px-4 py-10 text-center">
                        <ImageOff
                          className="h-7 w-7 text-slate-400"
                          aria-hidden="true"
                        />
                        <p className="mt-2 text-xs font-semibold text-slate-700">
                          Foto bukti gagal dimuat
                        </p>
                      </div>
                    )}
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
