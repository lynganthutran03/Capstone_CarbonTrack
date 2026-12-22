package com.carbontrack.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@NoArgsConstructor
@Document(collection = "notifications")
@CompoundIndex(name = "recipient_recent", def = "{'userId': 1, 'createdAt': -1}")
public class Notification implements HasId {

    public enum Type { POST_LIKED, POST_COMMENTED, COMMENT_REPLIED, COMMENT_LIKED, CHALLENGE_COMPLETED }

    @Id
    private String id;

    private String userId;
    private Type type;
    private String actorId;
    private String postId;
    private String commentId;
    private String challengeId;
    private String challengeTitle;
    private Integer points;
    private String preview;
    private boolean read;

    @Indexed(name = "expire_after_90_days", expireAfter = "90d")
    private Instant createdAt;
}
