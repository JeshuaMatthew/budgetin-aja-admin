import type {
  FirebaseClientSettings,
  PaymentSubmission,
  PlanId,
  QueueSummary,
  StatusFilter,
} from "./types";

export const PLAN_DURATION_DAYS: Record<PlanId, number> = {
  MONTHLY: 30,
  SEMESTER: 180,
};

export const DEFAULT_REJECTION_REASON =
  "Bukti pembayaran tidak jelas atau nominal tidak sesuai.";

export function calculateNextPremiumExpiry(
  planId: PlanId | string,
  existingExpiresAt?: string | null,
  now: Date = new Date()
): string {
  const durationDays =
    PLAN_DURATION_DAYS[planId as PlanId] ?? PLAN_DURATION_DAYS.MONTHLY;

  let baseDate = new Date(now.getTime());
  if (existingExpiresAt) {
    const parsed = new Date(existingExpiresAt);
    if (!Number.isNaN(parsed.getTime()) && parsed.getTime() > now.getTime()) {
      baseDate = parsed;
    }
  }

  const nextExpiry = new Date(baseDate.getTime());
  nextExpiry.setDate(nextExpiry.getDate() + durationDays);
  return nextExpiry.toISOString();
}

export function normalizeRejectionReason(reason: string): string {
  const trimmed = reason.trim();
  return trimmed.length > 0 ? trimmed : DEFAULT_REJECTION_REASON;
}

export function isBootstrappedAdminMatch(
  userEmail: string | null | undefined,
  emailVerified: boolean,
  bootstrapAdminEmail: string | null | undefined
): boolean {
  const cleanBootstrap = bootstrapAdminEmail?.trim().toLowerCase();
  const cleanUser = userEmail?.trim().toLowerCase();
  if (!cleanBootstrap || !cleanUser || !emailVerified) {
    return false;
  }
  return cleanUser === cleanBootstrap;
}

export function filterSubmissions(
  submissions: PaymentSubmission[],
  statusFilter: StatusFilter,
  searchQuery: string
): PaymentSubmission[] {
  const q = searchQuery.trim().toLowerCase();
  return submissions.filter((item) => {
    if (statusFilter !== "ALL" && item.status !== statusFilter) {
      return false;
    }
    if (!q) return true;
    return (
      item.userName.toLowerCase().includes(q) ||
      item.userEmail.toLowerCase().includes(q) ||
      item.docId.toLowerCase().includes(q) ||
      item.uid.toLowerCase().includes(q) ||
      item.paymentMethod.toLowerCase().includes(q) ||
      item.planLabel.toLowerCase().includes(q)
    );
  });
}

export function computeQueueSummary(
  submissions: PaymentSubmission[]
): QueueSummary {
  let pending = 0;
  let approved = 0;
  let rejected = 0;
  let pendingAmount = 0;

  for (const item of submissions) {
    if (item.status === "PENDING") {
      pending += 1;
      pendingAmount += Number(item.amount) || 0;
    } else if (item.status === "APPROVED") {
      approved += 1;
    } else if (item.status === "REJECTED") {
      rejected += 1;
    }
  }

  return {
    total: submissions.length,
    pending,
    approved,
    rejected,
    pendingAmount,
  };
}

export function isSafeProofImageUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl) return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  if (/^data:image\/(jpeg|jpg|png|webp);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") {
      return true;
    }
    if (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function validateNewAdminInput(input: {
  uid: string;
  email: string;
  label: string;
}): { ok: true; uid: string; email: string; label: string } | { ok: false; error: string } {
  const uid = input.uid.trim();
  const email = input.email.trim();
  const label = input.label.trim() || "Tim Admin Budgetin Aja";

  if (!uid || uid.length < 6) {
    return {
      ok: false,
      error: "UID Firebase user wajib diisi (minimal 6 karakter).",
    };
  }
  if (uid.includes("/")) {
    return {
      ok: false,
      error: "UID tidak boleh mengandung karakter '/'.",
    };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      ok: false,
      error: "Masukkan alamat email Google admin yang valid.",
    };
  }
  return { ok: true, uid, email, label };
}

export function validateFirebaseSettings(
  settings: FirebaseClientSettings
): { ok: true } | { ok: false; error: string } {
  if (!settings.apiKey.trim()) {
    return { ok: false, error: "Firebase API Key wajib diisi." };
  }
  if (!settings.authDomain.trim()) {
    return { ok: false, error: "Firebase Auth Domain wajib diisi." };
  }
  if (!settings.projectId.trim()) {
    return { ok: false, error: "Firebase Project ID wajib diisi." };
  }
  if (!settings.appId.trim()) {
    return { ok: false, error: "Firebase App ID wajib diisi." };
  }
  return { ok: true };
}

export function formatRupiah(amount: number): string {
  return `Rp${Math.round(amount).toLocaleString("id-ID")}`;
}

export function formatDateTimeId(isoString: string | null | undefined): string {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
