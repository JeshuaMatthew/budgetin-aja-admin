import { useMemo, useState } from "react";
import { CheckCircle2, Search, XCircle } from "lucide-react";
import { formatDateTimeId } from "../lib/adminLogic";
import type { VerificationLog } from "../lib/types";

interface AuditLogsViewProps {
  logs: VerificationLog[];
  loading: boolean;
}

export function AuditLogsView({ logs, loading }: AuditLogsViewProps) {
  const [queryText, setQueryText] = useState("");

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (item) =>
        item.userName.toLowerCase().includes(q) ||
        item.adminLabel.toLowerCase().includes(q) ||
        item.submissionId.toLowerCase().includes(q) ||
        item.reason.toLowerCase().includes(q)
    );
  }, [logs, queryText]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Riwayat Verifikasi
          </h2>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <label htmlFor="audit-search" className="sr-only">
            Cari log audit verifikasi
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="audit-search"
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Cari nama atau alasan..."
            className="w-full rounded-full border border-[#dce3f5] bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1d56e8] focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="m3-card-elevated p-6 space-y-3 animate-pulse">
          <div className="h-4 w-1/3 rounded-full bg-slate-200" />
          <div className="h-10 w-full rounded-2xl bg-slate-100" />
          <div className="h-10 w-full rounded-2xl bg-slate-100" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="m3-card-elevated px-6 py-12 text-center">
          <p className="text-sm font-bold text-slate-900">
            Belum ada riwayat
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Keputusan setuju atau tolak bakal muncul di sini.
          </p>
        </div>
      ) : (
        <div className="m3-card-elevated overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#eef2fc] bg-[#f4f6fc]/80 text-xs font-semibold text-slate-600">
                <th className="px-5 py-3.5 whitespace-nowrap">Waktu</th>
                <th className="px-5 py-3.5 whitespace-nowrap">Pengguna</th>
                <th className="px-5 py-3.5 whitespace-nowrap">Status</th>
                <th className="px-5 py-3.5 whitespace-nowrap">Dicek Oleh</th>
                <th className="px-5 py-3.5">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2fc]">
              {filtered.map((log) => (
                <tr key={log.docId} className="hover:bg-[#f8faff]">
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                    {formatDateTimeId(log.createdAt)}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">
                      {log.userName}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    {log.action === "APPROVED" ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0b875b]">
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        Disetujui
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d92d20]">
                        <XCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        Ditolak
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-700 whitespace-nowrap">
                    {log.adminLabel}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-700">
                    {log.reason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
