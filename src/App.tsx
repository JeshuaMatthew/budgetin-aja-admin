import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { AdminAccessView } from "./components/AdminAccessView";
import { AuditLogsView } from "./components/AuditLogsView";
import { ExpressiveBackground } from "./components/ExpressiveBackground";
import { ProofLightbox } from "./components/ProofLightbox";
import { RejectModal } from "./components/RejectModal";
import { SetupGate } from "./components/SetupGate";
import { SubmissionQueue } from "./components/SubmissionQueue";
import { Toaster, type ToastItem } from "./components/Toaster";
import { TopBar, type AdminTab } from "./components/TopBar";
import { UnauthorizedScreen } from "./components/UnauthorizedScreen";
import {
  formatRupiah,
  normalizeRejectionReason,
} from "./lib/adminLogic";
import {
  buildActionNotificationPayload,
  buildSubmissionNotificationPayload,
  detectNewPendingSubmissions,
  getBrowserNotificationPermission,
  requestBrowserNotificationPermission,
  sendBrowserNotification,
  type BrowserNotificationPermissionState,
} from "./lib/browserNotifications";
import {
  approveSubmission,
  checkIsAdmin,
  registerNewAdmin,
  rejectSubmission,
  subscribeAdmins,
  subscribeSubmissions,
  subscribeVerificationLogs,
} from "./lib/adminService";
import {
  createFirebaseBundle,
  hasRequiredFirebaseSettings,
  loadSavedFirebaseSettings,
  saveFirebaseSettings,
  type FirebaseBundle,
} from "./lib/firebaseClient";
import type {
  AdminRecord,
  FirebaseClientSettings,
  PaymentSubmission,
  VerificationLog,
} from "./lib/types";

export default function App() {
  const [settings, setSettings] = useState<FirebaseClientSettings>(() =>
    loadSavedFirebaseSettings()
  );

  const [bundle, setBundle] = useState<FirebaseBundle | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(() =>
    hasRequiredFirebaseSettings(loadSavedFirebaseSettings())
  );
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>("queue");

  // Live Firestore states
  const [liveSubmissions, setLiveSubmissions] = useState<PaymentSubmission[]>(
    []
  );
  const [liveLogs, setLiveLogs] = useState<VerificationLog[]>([]);
  const [liveAdmins, setLiveAdmins] = useState<AdminRecord[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  // Shared interaction states
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<PaymentSubmission | null>(
    null
  );
  const [lightboxData, setLightboxData] = useState<{
    url: string;
    fileName: string;
  } | null>(null);

  // Toaster & Browser Notification states
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [notificationPermission, setNotificationPermission] =
    useState<BrowserNotificationPermissionState>(() =>
      getBrowserNotificationPermission()
    );
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );
  const knownSubmissionIdsRef = useRef<Set<string>>(new Set());
  const submissionsInitializedRef = useRef<boolean>(false);

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (
      type: "success" | "error",
      message: string,
      options?: { skipBrowserNotification?: boolean }
    ) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      const timer = setTimeout(() => {
        dismissToast(id);
      }, 4500);
      timersRef.current.set(id, timer);

      if (!options?.skipBrowserNotification) {
        sendBrowserNotification(buildActionNotificationPayload(type, message));
      }
    },
    [dismissToast]
  );

  const handleRequestBrowserNotifications = useCallback(async () => {
    const current = getBrowserNotificationPermission();
    setNotificationPermission(current);

    if (current === "unsupported") {
      pushToast("error", "Browser ini belum mendukung notifikasi.", {
        skipBrowserNotification: true,
      });
      return;
    }

    if (current === "denied") {
      pushToast(
        "error",
        "Notifikasi lagi diblokir di browser. Cek pengaturan izin situs ya.",
        { skipBrowserNotification: true }
      );
      return;
    }

    if (current === "granted") {
      sendBrowserNotification(
        {
          title: "Notifikasi Aktif",
          body: "Pemberitahuan pembayaran baru siap dikirim.",
          tag: `test-notif-${Date.now()}`,
        },
        { onClick: () => setActiveTab("queue") }
      );
      pushToast("success", "Notifikasi sudah aktif.", {
        skipBrowserNotification: true,
      });
      return;
    }

    const nextPermission = await requestBrowserNotificationPermission();
    setNotificationPermission(nextPermission);

    if (nextPermission === "granted") {
      sendBrowserNotification(
        {
          title: "Notifikasi Aktif",
          body: "Anda bakal langsung dikabari kalau ada pembayaran baru.",
          tag: `welcome-notif-${Date.now()}`,
        },
        { onClick: () => setActiveTab("queue") }
      );
      pushToast("success", "Sip, notifikasi browser sekarang aktif.", {
        skipBrowserNotification: true,
      });
    } else if (nextPermission === "denied") {
      pushToast("error", "Izin notifikasi ditolak.", {
        skipBrowserNotification: true,
      });
    }
  }, [pushToast]);

  useEffect(() => {
    const syncPermission = () => {
      setNotificationPermission(getBrowserNotificationPermission());
    };
    window.addEventListener("focus", syncPermission);
    document.addEventListener("visibilitychange", syncPermission);
    const timers = timersRef.current;
    return () => {
      window.removeEventListener("focus", syncPermission);
      document.removeEventListener("visibilitychange", syncPermission);
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const isConfigured = useMemo(
    () => hasRequiredFirebaseSettings(settings),
    [settings]
  );

  useEffect(() => {
    if (!isConfigured) {
      setBundle(null);
      setUser(null);
      setIsAdmin(false);
      setCheckingAuth(false);
      return;
    }

    let cancelled = false;
    let unsubscribeAuth: (() => void) | undefined;

    setCheckingAuth(true);
    setAuthError(null);

    createFirebaseBundle(settings)
      .then((nextBundle) => {
        if (cancelled) return;
        setBundle(nextBundle);

        unsubscribeAuth = onAuthStateChanged(
          nextBundle.auth,
          async (fbUser) => {
            if (cancelled) return;
            setUser(fbUser);
            if (fbUser) {
              try {
                const ok = await checkIsAdmin(
                  nextBundle.db,
                  fbUser,
                  settings.adminEmail
                );
                if (!cancelled) setIsAdmin(ok);
              } catch (err) {
                if (!cancelled) {
                  setIsAdmin(false);
                  setAuthError(
                    err instanceof Error
                      ? err.message
                      : "Gagal memverifikasi hak akses admin."
                  );
                }
              }
            } else {
              setIsAdmin(false);
            }
            if (!cancelled) setCheckingAuth(false);
          }
        );
      })
      .catch((err) => {
        if (!cancelled) {
          setCheckingAuth(false);
          setAuthError(
            err instanceof Error
              ? err.message
              : "Gagal menginisialisasi Firebase SDK."
          );
        }
      });

    return () => {
      cancelled = true;
      unsubscribeAuth?.();
    };
  }, [settings, isConfigured]);

  useEffect(() => {
    if (!bundle || !user || !isAdmin) {
      knownSubmissionIdsRef.current = new Set();
      submissionsInitializedRef.current = false;
      return;
    }

    setLiveLoading(true);
    setLiveError(null);

    const unsubSubs = subscribeSubmissions(
      bundle.db,
      (items) => {
        const { nextKnownIds, newPending } = detectNewPendingSubmissions(
          knownSubmissionIdsRef.current,
          submissionsInitializedRef.current,
          items
        );
        knownSubmissionIdsRef.current = nextKnownIds;
        submissionsInitializedRef.current = true;

        for (const sub of newPending) {
          sendBrowserNotification(buildSubmissionNotificationPayload(sub), {
            onClick: () => setActiveTab("queue"),
          });
          pushToast(
            "success",
            `Ada pembayaran baru dari ${sub.userName} (${formatRupiah(sub.amount)}).`,
            { skipBrowserNotification: true }
          );
        }

        setLiveSubmissions(items);
        setLiveLoading(false);
      },
      (err) => {
        setLiveError(`Gagal membaca data pengajuan: ${err.message}`);
        setLiveLoading(false);
      }
    );

    const unsubLogs = subscribeVerificationLogs(bundle.db, setLiveLogs);
    const unsubAdmins = subscribeAdmins(bundle.db, setLiveAdmins);

    return () => {
      unsubSubs();
      unsubLogs();
      unsubAdmins();
    };
  }, [bundle, user, isAdmin, pushToast]);

  const handleSaveSettings = (next: FirebaseClientSettings) => {
    saveFirebaseSettings(next);
    setSettings(next);
    setAuthError(null);
    pushToast("success", "Pengaturan tersimpan.");
  };

  const handleGoogleSignIn = async () => {
    if (!bundle) return;
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(bundle.auth, bundle.googleProvider);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Gagal masuk dengan Google.";
      if (message.includes("unauthorized-domain")) {
        const host =
          typeof window !== "undefined" ? window.location.hostname : "";
        setAuthError(
          `Domain "${host}" belum terdaftar di Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else {
        setAuthError(message);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (bundle) {
      await signOut(bundle.auth);
    }
    setActiveTab("queue");
  };

  const handleApprove = useCallback(
    async (sub: PaymentSubmission) => {
      if (!bundle || !user) return;
      setBusyId(sub.docId);

      try {
        const adminLabel = user.email || user.displayName || "Admin";
        await approveSubmission(bundle.db, sub, user.uid, adminLabel);
        pushToast(
          "success",
          `Sip! Pembayaran ${sub.userName} disetujui, Premium langsung aktif.`
        );
      } catch (err) {
        pushToast(
          "error",
          err instanceof Error ? err.message : "Gagal menyetujui pembayaran."
        );
      } finally {
        setBusyId(null);
      }
    },
    [bundle, user, pushToast]
  );

  const handleConfirmReject = useCallback(
    async (reason: string) => {
      if (!rejectTarget || !bundle || !user) return;
      setBusyId(rejectTarget.docId);

      try {
        const cleanReason = normalizeRejectionReason(reason);
        const adminLabel = user.email || user.displayName || "Admin";
        await rejectSubmission(
          bundle.db,
          rejectTarget,
          cleanReason,
          user.uid,
          adminLabel
        );
        pushToast("success", `Pembayaran ${rejectTarget.userName} ditolak.`);
        setRejectTarget(null);
      } catch (err) {
        pushToast(
          "error",
          err instanceof Error
            ? err.message
            : "Gagal menolak pengajuan pembayaran."
        );
      } finally {
        setBusyId(null);
      }
    },
    [rejectTarget, bundle, user, pushToast]
  );

  const handleRegisterAdmin = useCallback(
    async (uid: string, email: string, label: string) => {
      if (bundle) {
        await registerNewAdmin(bundle.db, uid, email, label);
      }
    },
    [bundle]
  );

  const pendingCount = liveSubmissions.filter(
    (item) => item.status === "PENDING"
  ).length;

  const isAuthenticatedAdmin = Boolean(user) && isAdmin;
  const viewKey = checkingAuth
    ? "loading"
    : !user
      ? "setup"
      : !isAdmin
        ? "unauthorized"
        : "workspace";

  return (
    <MotionConfig reducedMotion="user">
      <div className="m3-ambient-canvas relative min-h-screen overflow-x-clip text-slate-900">
        <ExpressiveBackground />
        <div className="relative z-10">
        <TopBar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          showNav={isAuthenticatedAdmin}
          primaryActionLabel={user ? "Keluar" : undefined}
          onPrimaryAction={user ? () => void handleSignOut() : undefined}
          pendingCount={pendingCount}
          notificationPermission={notificationPermission}
          onRequestNotificationPermission={() =>
            void handleRequestBrowserNotifications()
          }
        />

        <AnimatePresence mode="wait">
          {viewKey === "loading" && (
            <motion.main
              key="view-loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="mx-auto max-w-[1360px] px-4 py-12 sm:px-6"
            >
              <div className="m3-card-elevated p-8 text-sm text-slate-600">
                Sebentar ya, lagi memeriksa akun...
              </div>
            </motion.main>
          )}

          {viewKey === "setup" && (
            <motion.div
              key="view-setup"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <SetupGate
                settings={settings}
                isConfigured={isConfigured}
                authBusy={authBusy}
                authError={authError}
                onGoogleSignIn={() => void handleGoogleSignIn()}
                onSaveSettings={handleSaveSettings}
              />
            </motion.div>
          )}

          {viewKey === "unauthorized" && user && (
            <motion.div
              key="view-unauthorized"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <UnauthorizedScreen
                email={user.email || "(Tanpa Email)"}
                uid={user.uid}
                onSignOut={() => void handleSignOut()}
              />
            </motion.div>
          )}

          {viewKey === "workspace" && (
            <motion.main
              key="view-workspace"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8 space-y-6"
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Cek Pembayaran
                  </h1>
                  <p className="mt-1 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">
                      {user?.email || "Admin"}
                    </span>
                  </p>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {activeTab === "queue" && (
                  <motion.div
                    key="tab-queue"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <SubmissionQueue
                      submissions={liveSubmissions}
                      loading={liveLoading}
                      error={liveError}
                      busyId={busyId}
                      onApprove={(sub) => void handleApprove(sub)}
                      onOpenReject={(sub) => setRejectTarget(sub)}
                      onOpenLightbox={(url, fileName) =>
                        setLightboxData({ url, fileName })
                      }
                    />
                  </motion.div>
                )}

                {activeTab === "logs" && (
                  <motion.div
                    key="tab-logs"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <AuditLogsView
                      logs={liveLogs}
                      loading={liveLoading}
                    />
                  </motion.div>
                )}

                {activeTab === "admins" && (
                  <motion.div
                    key="tab-admins"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <AdminAccessView
                      admins={liveAdmins}
                      onRegisterAdmin={handleRegisterAdmin}
                      onNotify={pushToast}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.main>
          )}
        </AnimatePresence>

        <RejectModal
          submission={rejectTarget}
          busy={Boolean(busyId)}
          onCancel={() => {
            if (!busyId) setRejectTarget(null);
          }}
          onConfirm={(reason) => void handleConfirmReject(reason)}
        />

        <ProofLightbox
          imageUrl={lightboxData?.url ?? null}
          fileName={lightboxData?.fileName ?? ""}
          onClose={() => setLightboxData(null)}
          onNotify={pushToast}
        />

        <Toaster toasts={toasts} onDismiss={dismissToast} />
        </div>
      </div>
    </MotionConfig>
  );
}
