package com.carbontrack.service;

import com.carbontrack.dto.CommunityDtos.Author;
import com.carbontrack.dto.NotificationDtos.NotificationList;
import com.carbontrack.dto.NotificationDtos.NotificationView;
import com.carbontrack.model.Challenge;
import com.carbontrack.model.Comment;
import com.carbontrack.model.Notification;
import com.carbontrack.model.Notification.Type;
import com.carbontrack.model.Post;
import com.carbontrack.model.User;
import com.carbontrack.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
public class NotificationService {

    static final int LIST_LIMIT = 30;
    static final int PREVIEW_LENGTH = 80;

    private final MongoTemplate mongo;
    private final UserRepository userRepo;

    public NotificationService(MongoTemplate mongo, UserRepository userRepo) {
        this.mongo = mongo;
        this.userRepo = userRepo;
    }

    public void postLiked(String actorId, Post post) {
        Notification n = base(post.getUserId(), Type.POST_LIKED, actorId);
        if (n == null) return;
        n.setPostId(post.getId());
        n.setPreview(preview(post.getContent()));
        insertUnlessExists(n, Criteria.where("postId").is(post.getId()));
    }

    public void postUnliked(String actorId, String postId) {
        mongo.remove(new Query(Criteria.where("type").is(Type.POST_LIKED).and("actorId").is(actorId)
                .and("postId").is(postId)), Notification.class);
    }

    public void commented(String actorId, Post post, Comment comment, Comment parent) {
        String parentAuthor = parent == null ? null : parent.getUserId();
        if (parentAuthor != null) {
            Notification reply = base(parentAuthor, Type.COMMENT_REPLIED, actorId);
            if (reply != null) save(withComment(reply, post, comment));
        }
        if (!post.getUserId().equals(parentAuthor)) {
            Notification onPost = base(post.getUserId(), Type.POST_COMMENTED, actorId);
            if (onPost != null) save(withComment(onPost, post, comment));
        }
    }

    public void commentLiked(String actorId, Comment comment) {
        Notification n = base(comment.getUserId(), Type.COMMENT_LIKED, actorId);
        if (n == null) return;
        n.setPostId(comment.getPostId());
        n.setCommentId(comment.getId());
        n.setPreview(preview(comment.getContent()));
        insertUnlessExists(n, Criteria.where("commentId").is(comment.getId()));
    }

    public void commentUnliked(String actorId, String commentId) {
        mongo.remove(new Query(Criteria.where("type").is(Type.COMMENT_LIKED).and("actorId").is(actorId)
                .and("commentId").is(commentId)), Notification.class);
    }

    public void challengeCompleted(String userId, Challenge challenge) {
        Notification n = new Notification();
        n.setUserId(userId);
        n.setType(Type.CHALLENGE_COMPLETED);
        n.setChallengeId(challenge.getId());
        n.setChallengeTitle(challenge.getTitle());
        n.setPoints(challenge.getPoints());
        save(n);
    }

    public NotificationList list(String userId) {
        Query q = new Query(Criteria.where("userId").is(userId))
                .with(Sort.by(Sort.Direction.DESC, "createdAt")).limit(LIST_LIMIT);
        List<Notification> items = mongo.find(q, Notification.class);
        Map<String, User> actors = new HashMap<>();
        userRepo.findAllById(items.stream().map(Notification::getActorId).filter(Objects::nonNull).distinct().toList())
                .forEach(u -> actors.put(u.getId(), u));
        List<NotificationView> views = items.stream().map(n -> toView(n, actors)).toList();
        return new NotificationList(views, unreadCount(userId));
    }

    public long unreadCount(String userId) {
        return mongo.count(new Query(Criteria.where("userId").is(userId).and("read").is(false)), Notification.class);
    }

    public void markRead(String userId, String id) {
        mongo.updateFirst(new Query(Criteria.where("_id").is(id).and("userId").is(userId)),
                new Update().set("read", true), Notification.class);
    }

    public void markAllRead(String userId) {
        mongo.updateMulti(new Query(Criteria.where("userId").is(userId).and("read").is(false)),
                new Update().set("read", true), Notification.class);
    }

    public void deleteForPost(String postId) {
        mongo.remove(new Query(Criteria.where("postId").is(postId)), Notification.class);
    }

    public void deleteForComments(Collection<String> commentIds) {
        if (commentIds.isEmpty()) return;
        mongo.remove(new Query(Criteria.where("commentId").in(commentIds)), Notification.class);
    }

    public void deleteForUser(String userId) {
        mongo.remove(new Query(new Criteria().orOperator(
                Criteria.where("userId").is(userId), Criteria.where("actorId").is(userId))), Notification.class);
    }

    private Notification base(String recipientId, Type type, String actorId) {
        if (recipientId == null || recipientId.equals(actorId) || hasMuted(recipientId, actorId)) return null;
        Notification n = new Notification();
        n.setUserId(recipientId);
        n.setType(type);
        n.setActorId(actorId);
        return n;
    }

    private boolean hasMuted(String recipientId, String actorId) {
        return mongo.exists(new Query(Criteria.where("_id").is(recipientId).and("mutedUserIds").is(actorId)),
                User.class);
    }

    private static Notification withComment(Notification n, Post post, Comment comment) {
        n.setPostId(post.getId());
        n.setCommentId(comment.getId());
        n.setPreview(preview(comment.getContent()));
        return n;
    }

    private void insertUnlessExists(Notification n, Criteria target) {
        Query existing = new Query(Criteria.where("userId").is(n.getUserId()).and("type").is(n.getType())
                .and("actorId").is(n.getActorId())).addCriteria(target);
        if (!mongo.exists(existing, Notification.class)) save(n);
    }

    private void save(Notification n) {
        n.setCreatedAt(Instant.now());
        mongo.insert(n);
    }

    static String preview(String text) {
        if (text == null || text.isBlank()) return null;
        String flat = text.strip().replaceAll("\\s+", " ");
        return flat.length() <= PREVIEW_LENGTH ? flat : flat.substring(0, PREVIEW_LENGTH - 1) + "…";
    }

    private static NotificationView toView(Notification n, Map<String, User> actors) {
        Author actor = null;
        if (n.getActorId() != null) {
            User u = actors.get(n.getActorId());
            actor = u == null ? new Author(n.getActorId(), "Deleted user", null, null)
                    : new Author(u.getId(), u.getName(), u.getAvatarUrl(), u.getLastActiveAt());
        }
        return new NotificationView(n.getId(), n.getType(), actor, n.getPostId(), n.getCommentId(),
                n.getChallengeId(), n.getChallengeTitle(), n.getPoints(), n.getPreview(), n.isRead(), n.getCreatedAt());
    }
}
