package com.carbontrack.dto;

import com.carbontrack.dto.CommunityDtos.Author;
import com.carbontrack.model.Notification;

import java.time.Instant;
import java.util.List;

public class NotificationDtos {

    public record NotificationView(
            String id,
            Notification.Type type,
            Author actor,
            String postId,
            String commentId,
            String challengeId,
            String challengeTitle,
            Integer points,
            String preview,
            boolean read,
            Instant createdAt
    ) {}

    public record NotificationList(List<NotificationView> items, long unread) {}

    public record UnreadCount(long unread) {}
}
