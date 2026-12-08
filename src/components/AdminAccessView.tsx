import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { validateNewAdminInput, formatDateTimeId } from "../lib/adminLogic";
import type { AdminRecord } from "../lib/types";

interface AdminAccessViewProps {
  admins: AdminRecord[];
  onRegisterAdmin: (uid: string, email: string, label: string) => Promise<void>;
  onNotify: (type: "success" | "error", message: string) => void;
}

export function AdminAccessView({
  admins,
  onRegisterAdmin,
  onNotify,
}: AdminAccessViewProps) {
  const [uid, setUid] = useState("");
  const [email, setEmail] = useState("");
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateNewAdminInput({ uid, email, label });
    if (!validation.ok) {
      onNotify("error", validation.error);
      return;
    }

    setBusy(true);
    try {
      await onRegisterAdmin(validation.uid, validation.email, validation.label);
      setUid("");
      setEmail("");
      setLabel("");
      onNotify("success", `${validation.email} sekarang terdaftar jadi admin.`);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Gagal menambah admin."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <section className="m3-card-elevated p-6 sm:p-7 lg:col-span-5 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Tambah Admin</h2>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="admin-uid-input"
              className="block text-xs font-medium text-slate-700"
            >
              ID Pengguna *
            </label>
            <input
              id="admin-uid-input"
              type="text"
              value={uid}
              onChange={(e) => setUid(e.target.value)}
              placeholder="Tempel ID akun Google"
              className="mt-1 w-full rounded-2xl border border-[#dce3f5] bg-[#f4f6fc] px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-[#1d56e8] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-email-input"
              className="block text-xs font-medium text-slate-700"
            >
              Email Google *
            </label>
            <input
              id="admin-email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tim@budgetinaja.id"
              className="mt-1 w-full rounded-2xl border border-[#dce3f5] bg-[#f4f6fc] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1d56e8] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-label-input"
              className="block text-xs font-medium text-slate-700"
            >
              Nama / Peran
            </label>
            <input
              id="admin-label-input"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Tim Operasional"
              className="mt-1 w-full rounded-2xl border border-[#dce3f5] bg-[#f4f6fc] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1d56e8] focus:bg-white focus:outline-none"
            />
          </div>

          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            disabled={busy}
            className="w-full min-h-[44px] rounded-full bg-[#1d56e8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1744bd] disabled:opacity-60"
          >
            {busy ? "Menyimpan..." : "Tambah Admin"}
          </motion.button>
        </form>
      </section>

      <div className="lg:col-span-7">
        <section className="m3-card-elevated overflow-hidden">
          <div className="border-b border-[#eef2fc] px-6 py-4">
            <h2 className="text-base font-bold text-slate-900">
              Daftar Admin ({admins.length})
            </h2>
          </div>

          {admins.length === 0 ? (
            <div className="px-6 py-8 text-center text-xs text-slate-500">
              Belum ada admin tambahan.
            </div>
          ) : (
            <div className="divide-y divide-[#eef2fc]">
              {admins.map((admin) => (
                <div
                  key={admin.uid}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {admin.label}
                    </p>
                    <p className="text-xs text-slate-600">{admin.email}</p>
                  </div>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {formatDateTimeId(admin.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
