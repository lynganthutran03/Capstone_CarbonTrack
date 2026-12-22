"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { FaBell, FaComment, FaHeart, FaReply, FaTrophy } from "react-icons/fa6";
import Avatar from "@/components/ui/Avatar";
import { timeAgo } from "@/utils/date";
import { useI18n } from "@/i18n/I18nProvider";
import type { AppNotification, NotificationType } from "../types";
import { useNotifications } from "../hooks/useNotifications";

const TYPE_ICON: Record<NotificationType, { icon: React.ReactNode; cls: string }> = {
  POST_LIKED: { icon: <FaHeart size={9} />, cls: "bg-rose-500" },
  COMMENT_LIKED: { icon: <FaHeart size={9} />, cls: "bg-rose-500" },
  POST_COMMENTED: { icon: <FaComment size={9} />, cls: "bg-sky-500" },
  COMMENT_REPLIED: { icon: <FaReply size={9} />, cls: "bg-sky-500" },
  CHALLENGE_COMPLETED: { icon: <FaTrophy size={9} />, cls: "bg-amber-500" },
};

function targetOf(n: AppNotification): string {
  if (n.type === "CHALLENGE_COMPLETED") return "/challenges";
  return n.postId ? `/community?post=${n.postId}` : "/community";
}

function NotificationItem({ n, onOpen }: { n: AppNotification; onOpen: (n: AppNotification) => void }) {
  const { t, locale } = useI18n();
  const meta = TYPE_ICON[n.type];
  const name = n.actor?.name ?? t("common.user");
  const text =
    n.type === "CHALLENGE_COMPLETED"
      ? t("notifications.CHALLENGE_COMPLETED", { title: n.challengeTitle ?? "", points: n.points ?? 0 })
      : t(`notifications.${n.type}`, { name });

  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(n)}
        className={`w-full text-left flex gap-3 px-4 py-3 transition-colors hover:bg-subtle ${n.read ? "" : "bg-brand-50/60"}`}
      >
        <span className="relative shrink-0">
          {n.actor ? (
            <Avatar id={n.actor.id} name={name} avatarUrl={n.actor.avatarUrl} size="md" />
          ) : (
            <span className="w-10 h-10 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center">
              <FaTrophy size={16} />
            </span>
          )}
          <span
            className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full text-white flex items-center justify-center ring-2 ring-surface ${meta.cls}`}
          >
            {meta.icon}
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm text-ink leading-snug">{text}</span>
          {n.preview && <span className="block text-xs text-muted truncate mt-0.5">“{n.preview}”</span>}
          <span className={`block text-xs mt-1 ${n.read ? "text-muted" : "text-brand-600 font-semibold"}`}>
            {timeAgo(n.createdAt, t, locale)}
          </span>
        </span>
        {!n.read && <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0 mt-2" aria-hidden />}
      </button>
    </li>
  );
}

export default function NotificationBell({ placement }: { placement: "sidebar" | "topbar" }) {
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const { items, unread, loaded, loadList, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    if (!open) loadList();
    setOpen((o) => !o);
  };

  const openItem = (n: AppNotification) => {
    markRead(n);
    setOpen(false);
    const url = targetOf(n);
    if (pathname === "/community" && url.startsWith("/community")) window.location.assign(url);
    else router.push(url);
  };

  const panelPos =
    placement === "sidebar"
      ? "absolute left-full bottom-0 ml-3 w-[360px]"
      : "fixed inset-x-3 top-[calc(4.5rem+env(safe-area-inset-top))]";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label={unread ? t("notifications.titleUnread", { n: unread }) : t("notifications.title")}
        aria-expanded={open}
        title={t("notifications.title")}
        className="relative w-9 h-9 rounded-full flex items-center justify-center text-muted hover:text-brand-700 hover:bg-brand-50 transition-colors"
      >
        <FaBell size={17} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[0.65rem] font-bold flex items-center justify-center ring-2 ring-surface">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t("notifications.title")}
          className={`${panelPos} z-50 bg-surface rounded-2xl shadow-card border border-line overflow-hidden`}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-line">
            <span className="font-bold text-ink">{t("notifications.title")}</span>
            <button
              type="button"
              onClick={markAllRead}
              disabled={unread === 0}
              className="text-xs font-semibold text-brand-600 hover:underline disabled:text-muted disabled:no-underline disabled:cursor-default"
            >
              {t("notifications.markAllRead")}
            </button>
          </div>
          <div className="max-h-[min(480px,70vh)] overflow-y-auto">
            {!loaded ? (
              <p className="m-0 py-10 text-center text-muted text-sm">{t("common.loading")}</p>
            ) : items.length === 0 ? (
              <p className="m-0 py-10 px-6 text-center text-muted text-sm">{t("notifications.empty")}</p>
            ) : (
              <ul className="m-0 p-0 list-none divide-y divide-line">
                {items.map((n) => (
                  <NotificationItem key={n.id} n={n} onOpen={openItem} />
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
