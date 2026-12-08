import { useState } from "react";
import { ShieldAlert, Copy, Check } from "lucide-react";
import { M3ExpressiveShape } from "./M3ExpressiveShape";

interface UnauthorizedScreenProps {
  email: string;
  uid: string;
  onSignOut: () => void;
}

export function UnauthorizedScreen({
  email,
  uid,
  onSignOut,
}: UnauthorizedScreenProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyUid = async () => {
    try {
      await navigator.clipboard.writeText(uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <main className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <div className="m3-card-elevated p-6 sm:p-7 space-y-5">
        <div className="flex items-start gap-4">
          <M3ExpressiveShape colorClass="text-[#d92d20]" sizeClass="h-12 w-12">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </M3ExpressiveShape>
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Belum Ada Akses
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Akun <span className="font-semibold text-slate-900">{email}</span>{" "}
              belum terdaftar sebagai admin.
            </p>
          </div>
        </div>

        <div className="rounded-[20px] bg-[#f4f6fc] p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">ID Akun</p>
            <p className="font-mono text-xs text-slate-900 truncate">{uid}</p>
          </div>
          <button
            type="button"
            onClick={handleCopyUid}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#1d56e8] shadow-xs hover:bg-[#eef2fc] shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#0b875b]" aria-hidden="true" />
                Tersalin
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Salin
              </>
            )}
          </button>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onSignOut}
            className="rounded-full bg-[#1d56e8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1744bd]"
          >
            Ganti Akun
          </button>
        </div>
      </div>
    </main>
  );
}
