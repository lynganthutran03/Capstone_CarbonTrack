"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useInterval } from "@/hooks/useInterval";
import { ACTIVITY_LOGGED_EVENT } from "@/features/activities/events";
import type { AppNotification } from "../types";
import {
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notification.service";

const POLL_MS = 60_000;

interface NotificationsApi {
  items: AppNotification[];
  unread: number;
  loaded: boolean;
  loadList: () => void;
  markRead: (n: AppNotification) => void;
  markAllRead: () => void;
}

const NotificationsContext = createContext<NotificationsApi | null>(null);

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const refreshCount = useCallback(() => {
    getUnreadCount()
      .then((r) => setUnread(r.unread))
      .catch(() => {});
  }, []);

  const loadList = useCallback(() => {
    getNotifications()
      .then((r) => {
        setItems(r.items);
        setUnread(r.unread);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  useEffect(() => {
    refreshCount();
    const onLogged = () => setTimeout(refreshCount, 500);
    window.addEventListener(ACTIVITY_LOGGED_EVENT, onLogged);
    return () => window.removeEventListener(ACTIVITY_LOGGED_EVENT, onLogged);
  }, [refreshCount]);

  useInterval(refreshCount, POLL_MS);

  const markRead = useCallback((n: AppNotification) => {
    if (n.read) return;
    setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    setUnread((u) => Math.max(0, u - 1));
    markNotificationRead(n.id).catch(() => {});
  }, []);

  const markAllRead = useCallback(() => {
    setItems((prev) => prev.map((x) => ({ ...x, read: true })));
    setUnread(0);
    markAllNotificationsRead().catch(() => {});
  }, []);

  const value = useMemo(
    () => ({ items, unread, loaded, loadList, markRead, markAllRead }),
    [items, unread, loaded, loadList, markRead, markAllRead]
  );
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications(): NotificationsApi {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used inside <NotificationsProvider>");
  return ctx;
}
