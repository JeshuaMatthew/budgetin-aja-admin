import type { User } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  type Firestore,
  type Unsubscribe,
} from "firebase/firestore";
import {
  calculateNextPremiumExpiry,
  isBootstrappedAdminMatch,
  normalizeRejectionReason,
} from "./adminLogic";
import type { AdminRecord, PaymentSubmission, VerificationLog } from "./types";

export async function checkIsAdmin(
  db: Firestore,
  user: User | null,
  bootstrapAdminEmail?: string
): Promise<boolean> {
  if (!user) return false;

  if (
    isBootstrappedAdminMatch(
      user.email,
      user.emailVerified,
      bootstrapAdminEmail
    )
  ) {
    return true;
  }

  const adminSnap = await getDoc(doc(db, "admins", user.uid));
  return adminSnap.exists();
}

export function subscribeSubmissions(
  db: Firestore,
  onData: (items: PaymentSubmission[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, "paymentSubmissions"),
    orderBy("submittedAt", "desc")
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({
        docId: d.id,
        ...(d.data() as Omit<PaymentSubmission, "docId">),
      }));
      onData(items);
    },
    (err) => onError?.(err)
  );
}

export function subscribeVerificationLogs(
  db: Firestore,
  onData: (items: VerificationLog[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, "verificationLogs"),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({
        docId: d.id,
        ...(d.data() as Omit<VerificationLog, "docId">),
      }));
      onData(items);
    },
    (err) => onError?.(err)
  );
}

export function subscribeAdmins(
  db: Firestore,
  onData: (items: AdminRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, "admins"), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as AdminRecord);
      onData(items);
    },
    (err) => onError?.(err)
  );
}

export async function approveSubmission(
  db: Firestore,
  sub: PaymentSubmission,
  adminUid: string,
  adminLabel: string
): Promise<void> {
  const now = new Date();
  const nowIso = now.toISOString();

  await updateDoc(doc(db, "paymentSubmissions", sub.docId), {
    status: "APPROVED",
    rejectionReason: null,
    reviewedAt: nowIso,
    reviewedBy: adminLabel,
  });

  const userRef = doc(db, "users", sub.uid);
  const userSnap = await getDoc(userRef);
  const existingExpStr = userSnap.data()?.premiumExpiresAt as string | undefined;
  const nextExpIso = calculateNextPremiumExpiry(
    sub.planId,
    existingExpStr,
    now
  );

  await updateDoc(userRef, {
    subscriptionTier: "PREMIUM",
    premiumExpiresAt: nextExpIso,
    rejectionReason: null,
    updatedAt: nowIso,
  });

  const logId = Date.now();
  await setDoc(doc(db, "verificationLogs", `log_${logId}`), {
    id: logId,
    submissionId: sub.docId,
    uid: sub.uid,
    userName: sub.userName,
    action: "APPROVED",
    adminUid,
    adminLabel,
    reason: `Aktivasi ${sub.planLabel} (${sub.paymentMethod})`,
    createdAt: nowIso,
  });
}

export async function rejectSubmission(
  db: Firestore,
  sub: PaymentSubmission,
  reason: string,
  adminUid: string,
  adminLabel: string
): Promise<void> {
  const nowIso = new Date().toISOString();
  const cleanReason = normalizeRejectionReason(reason);

  await updateDoc(doc(db, "paymentSubmissions", sub.docId), {
    status: "REJECTED",
    rejectionReason: cleanReason,
    reviewedAt: nowIso,
    reviewedBy: adminLabel,
  });

  await updateDoc(doc(db, "users", sub.uid), {
    subscriptionTier: "REJECTED",
    rejectionReason: cleanReason,
    updatedAt: nowIso,
  });

  const logId = Date.now();
  await setDoc(doc(db, "verificationLogs", `log_${logId}`), {
    id: logId,
    submissionId: sub.docId,
    uid: sub.uid,
    userName: sub.userName,
    action: "REJECTED",
    adminUid,
    adminLabel,
    reason: cleanReason,
    createdAt: nowIso,
  });
}

export async function registerNewAdmin(
  db: Firestore,
  uid: string,
  email: string,
  label: string
): Promise<void> {
  const cleanUid = uid.trim();
  const cleanEmail = email.trim();
  const cleanLabel = label.trim() || "Tim Admin Budgetin Aja";

  await setDoc(doc(db, "admins", cleanUid), {
    uid: cleanUid,
    email: cleanEmail,
    label: cleanLabel,
    createdAt: new Date().toISOString(),
  });
}
