import type { Author } from "@/features/community/types";

export type NotificationType = "POST_LIKED" | "POST_COMMENTED" | "COMMENT_REPLIED" | "COMMENT_LIKED" | "CHALLENGE_COMPLETED";

export interface AppNotification {
  id: string;
  type: NotificationType;
  actor: Author | null;
  postId: string | null;
  commentId: string | null;
  challengeId: string | null;
  challengeTitle: string | null;
  points: number | null;
  preview: string | null;
  read: boolean;
  createdAt: string;
}

export interface NotificationList {
  items: AppNotification[];
  unread: number;
}
