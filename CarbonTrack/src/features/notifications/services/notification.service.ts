import { request } from "@/services/http";
import type { NotificationList } from "../types";

export const getNotifications = () => request<NotificationList>("/api/notifications");

export const getUnreadCount = () => request<{ unread: number }>("/api/notifications/unread-count");

export const markNotificationRead = (id: string) => request(`/api/notifications/${id}/read`, { method: "POST" });

export const markAllNotificationsRead = () => request("/api/notifications/read-all", { method: "POST" });
