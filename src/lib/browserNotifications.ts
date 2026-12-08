import { formatRupiah } from "./adminLogic";
import type { PaymentSubmission } from "./types";

export type BrowserNotificationPermissionState =
  | "unsupported"
  | "default"
  | "granted"
  | "denied";

export interface BrowserNotificationPayload {
  title: string;
  body: string;
  tag: string;
}

export function getBrowserNotificationPermission(): BrowserNotificationPermissionState {
  if (typeof window === "undefined" || typeof Notification === "undefined") {
    return "unsupported";
  }
  const perm = Notification.permission;
  if (perm === "granted" || perm === "denied" || perm === "default") {
    return perm;
  }
  return "default";
}

export function detectNewPendingSubmissions(
  knownDocIds: ReadonlySet<string>,
  hasInitialized: boolean,
  nextSubmissions: PaymentSubmission[]
): { nextKnownIds: Set<string>; newPending: PaymentSubmission[] } {
  const nextKnownIds = new Set(knownDocIds);
  const newPending: PaymentSubmission[] = [];

  for (const item of nextSubmissions) {
    if (!hasInitialized) {
      nextKnownIds.add(item.docId);
      continue;
    }

    if (!knownDocIds.has(item.docId)) {
      nextKnownIds.add(item.docId);
      if (item.status === "PENDING") {
        newPending.push(item);
      }
    }
  }

  return { nextKnownIds, newPending };
}

export function buildSubmissionNotificationPayload(
  submission: PaymentSubmission
): BrowserNotificationPayload {
  return {
    title: "Ada Pembayaran Baru",
    body: `${submission.userName} · ${submission.planLabel} (${formatRupiah(submission.amount)})`,
    tag: `submission-${submission.docId}`,
  };
}

export function buildActionNotificationPayload(
  type: "success" | "error",
  message: string
): BrowserNotificationPayload {
  return {
    title: "Budgetin Aja",
    body: message,
    tag: `action-${type}-${Date.now()}`,
  };
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationPermissionState> {
  if (typeof window === "undefined" || typeof Notification === "undefined") {
    return "unsupported";
  }
  if (Notification.permission === "granted") {
    return "granted";
  }
  try {
    const result = await Notification.requestPermission();
    if (result === "granted" || result === "denied" || result === "default") {
      return result;
    }
    return getBrowserNotificationPermission();
  } catch {
    return getBrowserNotificationPermission();
  }
}

export function sendBrowserNotification(
  payload: BrowserNotificationPayload,
  options?: { onClick?: () => void }
): boolean {
  if (typeof window === "undefined" || typeof Notification === "undefined") {
    return false;
  }
  if (Notification.permission !== "granted") {
    return false;
  }

  try {
    const notification = new Notification(payload.title, {
      body: payload.body,
      tag: payload.tag,
      icon: "/assets/aistudio/app_icon_19b57df4.png",
      badge: "/assets/aistudio/app_icon_19b57df4.png",
    });
    notification.onclick = () => {
      try {
        window.focus();
        options?.onClick?.();
        notification.close();
      } catch {
        // Ignore restricted frame focus/close errors
      }
    };
    return true;
  } catch {
    return false;
  }
}
