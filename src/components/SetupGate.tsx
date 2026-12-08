import { useState, type FormEvent } from "react";
import { validateFirebaseSettings } from "../lib/adminLogic";
import type { FirebaseClientSettings } from "../lib/types";

interface SetupGateProps {
  settings: FirebaseClientSettings;
  isConfigured: boolean;
  authBusy: boolean;
  authError: string | null;
  onGoogleSignIn: () => void;
  onSaveSettings: (next: FirebaseClientSettings) => void;
}

export function SetupGate({
  settings,
  isConfigured,
  authBusy,
  authError,
  onGoogleSignIn,
  onSaveSettings,
}: SetupGateProps) {
  const [editingConfig, setEditingConfig] = useState(!isConfigured);
  const [form, setForm] = useState<FirebaseClientSettings>(settings);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validateFirebaseSettings(form);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setFormError(null);
    onSaveSettings(form);
    setEditingConfig(false);
  };

  if (isConfigured && !editingConfig) {
    return (
      <main className="mx-auto max-w-lg px-4 py-12 sm:px-6 lg:py-20">
        <section className="m3-card-elevated overflow-hidden p-3">
          <div className="m3-hero-gradient relative overflow-hidden rounded-[22px] p-6 text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-12 right-12 h-32 w-32 rounded-full bg-white/8"
            />
            <div className="relative flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h1 className="text-2xl font-bold tracking-tight text-white">
                  Admin Budgetin Aja
                </h1>
                <p className="text-xs font-medium text-white/85">
                  Verifikasi pembayaran Premium
                </p>
              </div>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/95 p-1.5 shadow-xs">
                <img
                  src="/assets/aistudio/app_icon_19b57df4.png"
                  alt="Logo Budgetin Aja"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <p className="text-sm leading-relaxed text-slate-600">
              Masuk pakai akun Google admin untuk cek bukti transfer yang masuk.
            </p>

            {authError && (
              <p
                role="alert"
                className="rounded-2xl bg-[#feeceb] px-4 py-3 text-sm font-medium text-[#b42318]"
              >
                {authError}
              </p>
            )}

            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled={authBusy}
                onClick={onGoogleSignIn}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full bg-[#1d56e8] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#1744bd] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d56e8]"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                </span>
                <span>{authBusy ? "Membuka Google..." : "Masuk dengan Google"}</span>
              </button>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1040px] px-4 py-10 sm:px-6 lg:py-16">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <section className="lg:col-span-5 space-y-5">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/app_icon_19b57df4.png"
              alt="Logo Budgetin Aja"
              className="h-10 w-10 shrink-0 object-contain"
            />
            <p className="text-xs font-medium text-slate-500">Budgetin Aja</p>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Portal Admin
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            Hubungkan proyek Firebase untuk cek bukti transfer dan aktifkan
            paket Premium.
          </p>
        </section>

        <section className="m3-card-elevated lg:col-span-7 p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="border-b border-[#eef2fc] pb-3">
              <h2 className="text-base font-bold text-slate-900">
                Konfigurasi Firebase Client SDK
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Isi kredensial Web App dari Firebase Console proyek Budgetin Aja.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="fb-api-key"
                  className="block text-xs font-medium text-slate-700"
                >
                  Firebase API Key *
                </label>
                <input
                  id="fb-api-key"
                  type="text"
                  value={form.apiKey}
                  onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
                  placeholder="AIzaSy..."
                  className="mt-1 w-full rounded-2xl border border-[#dce3f5] bg-[#f4f6fc] px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-[#1d56e8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="fb-auth-domain"
                  className="block text-xs font-medium text-slate-700"
                >
                  Auth Domain *
                </label>
                <input
                  id="fb-auth-domain"
                  type="text"
                  value={form.authDomain}
                  onChange={(e) =>
                    setForm({ ...form, authDomain: e.target.value })
                  }
                  placeholder="project-id.firebaseapp.com"
                  className="mt-1 w-full rounded-2xl border border-[#dce3f5] bg-[#f4f6fc] px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-[#1d56e8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="fb-project-id"
                  className="block text-xs font-medium text-slate-700"
                >
                  Project ID *
                </label>
                <input
                  id="fb-project-id"
                  type="text"
                  value={form.projectId}
                  onChange={(e) =>
                    setForm({ ...form, projectId: e.target.value })
                  }
                  placeholder="budgetin-aja-prod"
                  className="mt-1 w-full rounded-2xl border border-[#dce3f5] bg-[#f4f6fc] px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-[#1d56e8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="fb-app-id"
                  className="block text-xs font-medium text-slate-700"
                >
                  App ID *
                </label>
                <input
                  id="fb-app-id"
                  type="text"
                  value={form.appId}
                  onChange={(e) => setForm({ ...form, appId: e.target.value })}
                  placeholder="1:123456:web:abcdef"
                  className="mt-1 w-full rounded-2xl border border-[#dce3f5] bg-[#f4f6fc] px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-[#1d56e8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="fb-db-id"
                  className="block text-xs font-medium text-slate-700"
                >
                  Firestore Database ID (opsional)
                </label>
                <input
                  id="fb-db-id"
                  type="text"
                  value={form.databaseId}
                  onChange={(e) =>
                    setForm({ ...form, databaseId: e.target.value })
                  }
                  placeholder="(default) jika kosong"
                  className="mt-1 w-full rounded-2xl border border-[#dce3f5] bg-[#f4f6fc] px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-[#1d56e8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="fb-admin-email"
                  className="block text-xs font-medium text-slate-700"
                >
                  Email Admin Utama (opsional)
                </label>
                <input
                  id="fb-admin-email"
                  type="email"
                  value={form.adminEmail}
                  onChange={(e) =>
                    setForm({ ...form, adminEmail: e.target.value })
                  }
                  placeholder="admin@example.com"
                  className="mt-1 w-full rounded-2xl border border-[#dce3f5] bg-[#f4f6fc] px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-[#1d56e8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-2xl bg-[#feeceb] px-4 py-2.5 text-xs font-medium text-[#b42318]"
              >
                {formError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              {isConfigured && (
                <button
                  type="button"
                  onClick={() => setEditingConfig(false)}
                  className="rounded-full bg-[#eef2fc] px-5 py-2.5 text-xs font-semibold text-[#1d56e8] hover:bg-[#e0e8ff]"
                >
                  Batal
                </button>
              )}
              <button
                type="submit"
                className="rounded-full bg-[#1d56e8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1744bd] whitespace-nowrap shrink-0"
              >
                Simpan & Hubungkan Firebase
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
