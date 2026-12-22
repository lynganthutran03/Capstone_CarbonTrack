package com.carbontrack.service;

import com.carbontrack.error.ApiError;
import com.carbontrack.dto.CommunityDtos.*;
import static com.carbontrack.dto.CommunityDtos.*;
import com.carbontrack.model.Comment;
import com.carbontrack.model.Post;
import com.carbontrack.model.User;
import com.carbontrack.repository.CommentRepository;
import com.carbontrack.repository.PostRepository;
import com.carbontrack.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class CommunityService {

    private static final int PAGE_SIZE = 10;

    private final PostRepository postRepo;
    private final CommentRepository commentRepo;
    private final UserRepository userRepo;
    private final MongoTemplate mongo;
    private final UploadService uploadService;

    private final NotificationService notifications;

    public CommunityService(PostRepository postRepo, CommentRepository commentRepo,
                            UserRepository userRepo, MongoTemplate mongo, UploadService uploadService,
                            NotificationService notifications) {
        this.postRepo = postRepo;
        this.commentRepo = commentRepo;
        this.userRepo = userRepo;
        this.mongo = mongo;
        this.uploadService = uploadService;
        this.notifications = notifications;
    }

    public FeedPage feed(String viewerId, int page) {
        User viewer = loadUser(viewerId);
        Page<Post> result = postRepo.findByUserIdNotInOrderByCreatedAtDesc(
                mutedOf(viewer), PageRequest.of(Math.max(page, 0), PAGE_SIZE));
        Set<String> muted = new HashSet<>(mutedOf(viewer));
        Map<String, List<Comment>> previews = new HashMap<>();
        result.getContent().forEach(p -> previews.put(p.getId(), previewOf(p.getId(), muted)));
        Map<String, User> users = usersById(result.getContent().stream()
                .flatMap(p -> java.util.stream.Stream.concat(
                        java.util.stream.Stream.concat(java.util.stream.Stream.of(p.getUserId()), recentLikerIds(p).stream()),
                        previews.get(p.getId()).stream().map(Comment::getUserId)))
                .toList());
        List<PostView> posts = result.getContent().stream()
                .map(p -> toView(p, viewer, users, previews.get(p.getId())))
                .toList();
        return new FeedPage(posts, result.getNumber(), result.hasNext());
    }

    public PostView getPost(String viewerId, String postId) {
        User viewer = loadUser(viewerId);
        Post p = loadPost(postId);
        if (mutedOf(viewer).contains(p.getUserId())) throw ApiError.POST_NOT_FOUND.ex();
        List<Comment> preview = previewOf(p.getId(), new HashSet<>(mutedOf(viewer)));
        List<String> ids = new ArrayList<>(recentLikerIds(p));
        ids.add(p.getUserId());
        preview.forEach(c -> ids.add(c.getUserId()));
        return toView(p, viewer, usersById(ids), preview);
    }

    public PostView create(String userId, CreatePostRequest req) {
        String content = req.content() == null ? "" : req.content().trim();
        List<String> images = req.imageUrls() == null ? List.of() : req.imageUrls();
        if (content.isEmpty() && images.isEmpty()) {
            throw ApiError.POST_EMPTY.ex();
        }
        if (content.length() > MAX_CONTENT) throw ApiError.POST_TOO_LONG.ex("max", MAX_CONTENT);
        if (images.size() > MAX_IMAGES) throw ApiError.TOO_MANY_IMAGES.ex("max", MAX_IMAGES);
        if (!images.stream().allMatch(u -> uploadService.isOwnImage(u, UploadService.Kind.POST))) throw ApiError.INVALID_IMAGE_URL.ex();

        Post p = new Post();
        p.setUserId(userId);
        p.setContent(content);
        p.setImageUrls(new ArrayList<>(images));
        p.setCreatedAt(Instant.now());
        Post saved = postRepo.save(p);
        User me = loadUser(userId);
        return toView(saved, me, Map.of(me.getId(), me), List.of());
    }

    public void delete(String userId, String postId) {
        User me = loadUser(userId);
        Post p = loadPost(postId);
        if (!p.getUserId().equals(userId) && !isAdmin(me)) {
            throw ApiError.CANNOT_DELETE_POST.ex();
        }
        commentRepo.deleteByPostId(postId);
        postRepo.deleteById(postId);
        notifications.deleteForPost(postId);
    }

    public LikeResult toggleLike(String userId, String postId) {
        Post p = loadPost(postId);
        boolean liked = p.getLikedBy().contains(userId);
        Update u = liked ? new Update().pull("likedBy", userId) : new Update().addToSet("likedBy", userId);
        Post updated = mongo.findAndModify(byId(postId), u,
                FindAndModifyOptions.options().returnNew(true), Post.class);
        if (updated == null) throw ApiError.POST_NOT_FOUND.ex();
        if (liked) notifications.postUnliked(userId, postId);
        else notifications.postLiked(userId, updated);
        return new LikeResult(updated.getLikedBy().size(), updated.getLikedBy().contains(userId),
                likersOf(updated, usersById(recentLikerIds(updated))));
    }

    public List<Author> postLikers(String postId) {
        return likersFromIds(loadPost(postId).getLikedBy());
    }

    public List<Author> commentLikers(String commentId) {
        Comment c = commentRepo.findById(commentId).orElseThrow(ApiError.COMMENT_NOT_FOUND::ex);
        return likersFromIds(c.getLikedBy() == null ? List.of() : c.getLikedBy());
    }

    private List<Author> likersFromIds(List<String> likedBy) {
        List<String> ids = new ArrayList<>(likedBy);
        Collections.reverse(ids);
        Map<String, User> users = usersById(ids);
        return ids.stream().filter(users::containsKey).map(id -> authorOf(id, users.get(id))).toList();
    }

    public List<Author> postSharers(String postId) {
        List<String> ids = loadPost(postId).getSharedBy();
        return likersFromIds(ids == null ? List.of() : ids);
    }

    public ShareResult share(String userId, String postId) {
        if (loadPost(postId).getUserId().equals(userId)) throw ApiError.CANNOT_SHARE_OWN_POST.ex();
        Query notYet = new Query(Criteria.where("_id").is(postId).and("sharedBy").ne(userId));
        Post updated = mongo.findAndModify(notYet,
                new Update().addToSet("sharedBy", userId).inc("shareCount", 1),
                FindAndModifyOptions.options().returnNew(true), Post.class);
        if (updated == null) updated = loadPost(postId);
        return new ShareResult(updated.getShareCount(), true);
    }

    public List<CommentView> comments(String viewerId, String postId) {
        User viewer = loadUser(viewerId);
        Post post = loadPost(postId);
        boolean viewerOwnsPost = post.getUserId().equals(viewer.getId());
        Set<String> muted = new HashSet<>(mutedOf(viewer));
        List<Comment> all = commentRepo.findByPostIdOrderByCreatedAtAsc(postId);
        Set<String> hiddenRoots = new HashSet<>();
        all.stream().filter(c -> c.getParentId() == null && muted.contains(c.getUserId()))
                .forEach(c -> hiddenRoots.add(c.getId()));
        List<Comment> list = all.stream()
                .filter(c -> !muted.contains(c.getUserId()))
                .filter(c -> c.getParentId() == null || !hiddenRoots.contains(c.getParentId()))
                .toList();
        Map<String, Integer> replyCounts = new HashMap<>();
        list.stream().filter(c -> c.getParentId() != null)
                .forEach(c -> replyCounts.merge(c.getParentId(), 1, Integer::sum));
        Map<String, User> authors = usersById(list.stream().map(Comment::getUserId).toList());
        return list.stream()
                .map(c -> toView(c, viewer, authors.get(c.getUserId()), viewerOwnsPost,
                        replyCounts.getOrDefault(c.getId(), 0)))
                .toList();
    }

    public CommentView addComment(String userId, String postId, CreateCommentRequest req) {
        Post post = loadPost(postId);
        String content = req.content().trim();
        if (content.isEmpty()) throw ApiError.COMMENT_EMPTY.ex();

        String parentId = null;
        Comment parent = null;
        if (req.parentId() != null && !req.parentId().isBlank()) {
            parent = commentRepo.findById(req.parentId())
                    .orElseThrow(ApiError.COMMENT_NOT_FOUND::ex);
            if (!parent.getPostId().equals(postId)) throw ApiError.COMMENT_WRONG_POST.ex();
            parentId = parent.getParentId() != null ? parent.getParentId() : parent.getId();
        }

        Comment c = new Comment();
        c.setPostId(postId);
        c.setParentId(parentId);
        c.setUserId(userId);
        c.setContent(content);
        c.setCreatedAt(Instant.now());
        Comment saved = commentRepo.save(c);
        mongo.updateFirst(byId(postId), new Update().inc("commentCount", 1), Post.class);
        notifications.commented(userId, post, saved, parent);
        User me = loadUser(userId);
        return toView(saved, me, me, post.getUserId().equals(userId), 0);
    }

    public int deleteComment(String userId, String commentId) {
        User me = loadUser(userId);
        Comment c = commentRepo.findById(commentId).orElseThrow(ApiError.COMMENT_NOT_FOUND::ex);
        boolean postOwner = postRepo.findById(c.getPostId())
                .map(p -> p.getUserId().equals(userId)).orElse(false);
        if (!c.getUserId().equals(userId) && !postOwner && !isAdmin(me)) {
            throw ApiError.CANNOT_DELETE_COMMENT.ex();
        }
        return removeWithReplies(c);
    }

    private int removeWithReplies(Comment c) {
        List<String> removedIds = new ArrayList<>(List.of(c.getId()));
        if (c.getParentId() == null) {
            Query replies = new Query(Criteria.where("parentId").is(c.getId()));
            replies.fields().include("_id");
            mongo.find(replies, Comment.class).forEach(r -> removedIds.add(r.getId()));
            commentRepo.deleteByParentId(c.getId());
        }
        int deleted = removedIds.size();
        commentRepo.deleteById(c.getId());
        notifications.deleteForComments(removedIds);
        mongo.updateFirst(byId(c.getPostId()), new Update().inc("commentCount", -deleted), Post.class);
        return deleted;
    }

    public LikeResult toggleCommentLike(String userId, String commentId) {
        Comment c = commentRepo.findById(commentId).orElseThrow(ApiError.COMMENT_NOT_FOUND::ex);
        boolean liked = c.getLikedBy() != null && c.getLikedBy().contains(userId);
        Update u = liked ? new Update().pull("likedBy", userId) : new Update().addToSet("likedBy", userId);
        Comment updated = mongo.findAndModify(byId(commentId), u,
                FindAndModifyOptions.options().returnNew(true), Comment.class);
        if (updated == null) throw ApiError.COMMENT_NOT_FOUND.ex();
        if (liked) notifications.commentUnliked(userId, commentId);
        else notifications.commentLiked(userId, updated);
        return new LikeResult(updated.getLikedBy().size(), updated.getLikedBy().contains(userId));
    }

    public List<Author> mutedUsers(String userId) {
        List<String> ids = mutedOf(loadUser(userId));
        Map<String, User> users = usersById(ids);
        return ids.stream().filter(users::containsKey)
                .map(id -> authorOf(id, users.get(id))).toList();
    }

    public void mute(String userId, String targetId) {
        if (userId.equals(targetId)) throw ApiError.CANNOT_MUTE_SELF.ex();
        if (!userRepo.existsById(targetId)) throw ApiError.USER_NOT_FOUND.ex();
        mongo.updateFirst(byId(userId), new Update().addToSet("mutedUserIds", targetId), User.class);
    }

    public void unmute(String userId, String targetId) {
        mongo.updateFirst(byId(userId), new Update().pull("mutedUserIds", targetId), User.class);
    }

    public List<LeaderboardEntry> leaderboard() {
        Query q = new Query(Criteria.where("role").is("USER"))
                .with(Sort.by(Sort.Direction.DESC, "points")).limit(5);
        return mongo.find(q, User.class).stream()
                .map(u -> new LeaderboardEntry(u.getId(), u.getName(), u.getAvatarUrl(), u.getPoints(), u.getLastActiveAt())).toList();
    }

    public void deleteAllOfUser(String userId) {
        commentRepo.findByUserId(userId).forEach(c -> {
            if (commentRepo.existsById(c.getId())) removeWithReplies(c);
        });
        postRepo.findByUserId(userId).forEach(p -> {
            commentRepo.deleteByPostId(p.getId());
            notifications.deleteForPost(p.getId());
        });
        notifications.deleteForUser(userId);
        postRepo.deleteByUserId(userId);
        mongo.updateMulti(new Query(), new Update().pull("likedBy", userId), Post.class);
        mongo.updateMulti(new Query(Criteria.where("sharedBy").is(userId)),
                new Update().pull("sharedBy", userId).inc("shareCount", -1), Post.class);
        mongo.updateMulti(new Query(), new Update().pull("likedBy", userId), Comment.class);
        mongo.updateMulti(new Query(), new Update().pull("mutedUserIds", userId), User.class);
    }

    private static final int RECENT_LIKERS = 3;

    private static List<String> recentLikerIds(Post p) {
        List<String> all = p.getLikedBy();
        List<String> out = new ArrayList<>();
        for (int i = all.size() - 1; i >= 0 && out.size() < RECENT_LIKERS; i--) out.add(all.get(i));
        return out;
    }

    private static List<Author> likersOf(Post p, Map<String, User> users) {
        return recentLikerIds(p).stream().filter(users::containsKey)
                .map(id -> authorOf(id, users.get(id))).toList();
    }

    private static final int PREVIEW_COMMENTS = 2;

    private List<Comment> previewOf(String postId, Set<String> muted) {
        List<Comment> latest = new ArrayList<>(commentRepo.findTop10ByPostIdAndParentIdIsNullOrderByCreatedAtDesc(postId).stream()
                .filter(c -> !muted.contains(c.getUserId()))
                .limit(PREVIEW_COMMENTS)
                .toList());
        Collections.reverse(latest);
        return latest;
    }

    private PostView toView(Post p, User viewer, Map<String, User> users, List<Comment> preview) {
        boolean viewerOwnsPost = p.getUserId().equals(viewer.getId());
        List<CommentView> previewViews = preview.stream()
                .map(c -> toView(c, viewer, users.get(c.getUserId()), viewerOwnsPost,
                        (int) commentRepo.countByParentId(c.getId())))
                .toList();
        return new PostView(p.getId(), authorOf(p.getUserId(), users.get(p.getUserId())), p.getContent(),
                p.getImageUrls(), p.getLikedBy().size(), p.getLikedBy().contains(viewer.getId()),
                likersOf(p, users), previewViews, p.getCommentCount(), p.getShareCount(),
                p.getSharedBy() != null && p.getSharedBy().contains(viewer.getId()), p.getCreatedAt(),
                p.getUserId().equals(viewer.getId()) || isAdmin(viewer));
    }

    private CommentView toView(Comment c, User viewer, User author, boolean viewerOwnsPost, int replyCount) {
        List<String> likedBy = c.getLikedBy() == null ? List.of() : c.getLikedBy();
        return new CommentView(c.getId(), authorOf(c.getUserId(), author), c.getContent(), c.getCreatedAt(),
                c.getUserId().equals(viewer.getId()) || viewerOwnsPost || isAdmin(viewer),
                likedBy.size(), likedBy.contains(viewer.getId()), c.getParentId(), replyCount);
    }

    private static Author authorOf(String id, User u) {
        return u == null ? new Author(id, "Deleted user", null, null)
                : new Author(id, u.getName(), u.getAvatarUrl(), u.getLastActiveAt());
    }

    private Map<String, User> usersById(Collection<String> ids) {
        return userRepo.findAllById(new HashSet<>(ids)).stream()
                .collect(Collectors.toMap(User::getId, Function.identity()));
    }

    private static List<String> mutedOf(User u) {
        return u.getMutedUserIds() == null ? List.of() : u.getMutedUserIds();
    }

    private static boolean isAdmin(User u) {
        return "ADMIN".equals(u.getRole());
    }

    private User loadUser(String id) {
        return userRepo.findById(id).orElseThrow(ApiError.SESSION_INVALID::ex);
    }

    private Post loadPost(String id) {
        return postRepo.findById(id).orElseThrow(ApiError.POST_NOT_FOUND::ex);
    }

    private static Query byId(String id) {
        return new Query(Criteria.where("_id").is(id));
    }

}
