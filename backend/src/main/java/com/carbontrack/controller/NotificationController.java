package com.carbontrack.controller;

import com.carbontrack.dto.NotificationDtos.NotificationList;
import com.carbontrack.dto.NotificationDtos.UnreadCount;
import com.carbontrack.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notifications;

    public NotificationController(NotificationService notifications) {
        this.notifications = notifications;
    }

    @GetMapping
    public NotificationList list(@AuthenticationPrincipal String userId) {
        return notifications.list(userId);
    }

    @GetMapping("/unread-count")
    public UnreadCount unreadCount(@AuthenticationPrincipal String userId) {
        return new UnreadCount(notifications.unreadCount(userId));
    }

    @PostMapping("/{id}/read")
    public ResponseEntity<Void> markRead(@AuthenticationPrincipal String userId, @PathVariable String id) {
        notifications.markRead(userId, id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/read-all")
    public ResponseEntity<Void> markAllRead(@AuthenticationPrincipal String userId) {
        notifications.markAllRead(userId);
        return ResponseEntity.noContent().build();
    }
}
