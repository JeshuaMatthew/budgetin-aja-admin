import {
  Bell,
  BellOff,
  BellRing,
  History,
  Inbox,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import type { BrowserNotificationPermissionState } from "../lib/browserNotifications";

export type AdminTab = "queue" | "logs" | "admins";

interface TopBarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  showNav: boolean;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  pendingCount: number;
  notificationPermission?: BrowserNotificationPermissionState;
  onRequestNotificationPermission?: () => void;
}

export function TopBar({
  activeTab,
  onSelectTab,
  showNav,
  primaryActionLabel,
  onPrimaryAction,
  pendingCount,
  notificationPermission = "unsupported",
  onRequestNotificationPermission,
}: TopBarProps) {
  const navItems: { id: AdminTab; label: string; icon: LucideIcon }[] = [
    {
      id: "queue",
      label: pendingCount > 0 ? `Antrean (${pendingCount})` : "Antrean",
      icon: Inbox,
    },
    { id: "logs", label: "Riwayat", icon: History },
    { id: "admins", label: "Tim Admin", icon: ShieldCheck },
  ];

  return (
    <header className="px-4 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto max-w-[1360px] rounded-[28px] md:rounded-full bg-white/95 backdrop-blur-md shadow-[0_10px_32px_-12px_rgba(29,86,232,0.14),0_2px_6px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between gap-4 px-4 py-2.5 sm:px-5 sm:py-3">
          {/* Zone 1: Brand Mark */}
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0 pl-0.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#eef2fc]">
              <img
                src="/assets/aistudio/app_icon_19b57df4.png"
                alt="Logo Budgetin Aja"
                className="h-7 w-7 object-contain"
              />
            </span>
            <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900">
              Budgetin Aja
            </span>
          </div>

          {/* Zone 2: Material 3 Expressive Tonal Pill Navigation */}
          {showNav ? (
            <nav
              aria-label="Navigasi utama portal admin"
              className="hidden md:flex items-center gap-1 rounded-full bg-[#f4f6fc] p-1.5"
            >
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a56eb] ${
                      isActive
                        ? "text-[#1a56eb]"
                        : "text-slate-600 hover:bg-white/75 hover:text-slate-900"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="topbar-desktop-pill"
                        transition={{
                          type: "spring",
                          stiffness: 440,
                          damping: 32,
                        }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-[#dce6ff]"
                      />
                    )}
                    <Icon
                      className="relative z-10 h-4 w-4 shrink-0"
                      strokeWidth={isActive ? 2.3 : 1.9}
                      aria-hidden="true"
                    />
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          ) : (
            <div className="hidden md:block" />
          )}

          {/* Zone 3: Expressive Trailing Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {showNav &&
              notificationPermission !== "unsupported" &&
              onRequestNotificationPermission && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={onRequestNotificationPermission}
                  aria-label={
                    notificationPermission === "granted"
                      ? "Notifikasi browser aktif"
                      : notificationPermission === "denied"
                        ? "Notifikasi browser diblokir"
                        : "Aktifkan notifikasi browser"
                  }
                  title={
                    notificationPermission === "granted"
                      ? "Notifikasi aktif — klik untuk tes"
                      : notificationPermission === "denied"
                        ? "Izin notifikasi diblokir di browser"
                        : "Aktifkan notifikasi browser"
                  }
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a56eb] shrink-0 ${
                    notificationPermission === "granted"
                      ? "bg-[#dff7ec] text-[#0b875b] hover:bg-[#ccf1e0]"
                      : notificationPermission === "denied"
                        ? "bg-[#f4f6fc] text-slate-500 hover:bg-slate-200"
                        : "bg-[#eef2fc] text-[#1a56eb] hover:bg-[#dce6ff]"
                  }`}
                >
                  {notificationPermission === "granted" ? (
                    <BellRing className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : notificationPermission === "denied" ? (
                    <BellOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                </motion.button>
              )}

            {primaryActionLabel && onPrimaryAction && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={onPrimaryAction}
                className="rounded-full bg-[#eef2fc] px-5 py-2.5 text-xs font-bold text-[#1a56eb] whitespace-nowrap shrink-0 transition-colors hover:bg-[#dce6ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a56eb]"
              >
                {primaryActionLabel}
              </motion.button>
            )}
          </div>
        </div>

        {/* Mobile Expressive Navigation Bar (Icon-in-Pill + Label) */}
        {showNav && (
          <nav
            aria-label="Navigasi seluler portal admin"
            className="grid grid-cols-3 gap-1 border-t border-[#eef2fc] px-3 py-2 md:hidden"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className="flex flex-col items-center justify-center gap-1 rounded-2xl py-1 text-[11px] font-semibold whitespace-nowrap transition-colors"
                >
                  <span
                    className={`relative flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                      isActive ? "text-[#1a56eb]" : "text-slate-500"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="topbar-mobile-pill"
                        transition={{
                          type: "spring",
                          stiffness: 440,
                          damping: 32,
                        }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-[#dce6ff]"
                      />
                    )}
                    <Icon
                      className="relative z-10 h-4 w-4"
                      strokeWidth={isActive ? 2.3 : 1.9}
                      aria-hidden="true"
                    />
                  </span>
                  <span
                    className={
                      isActive ? "text-[#1a56eb] font-bold" : "text-slate-600"
                    }
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
