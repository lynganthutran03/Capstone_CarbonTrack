package com.carbontrack.service;

import com.carbontrack.model.Challenge;
import com.carbontrack.model.Comment;
import com.carbontrack.model.Notification;
import com.carbontrack.model.Notification.Type;
import com.carbontrack.model.Post;
import com.carbontrack.model.User;
import com.carbontrack.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class NotificationServiceTest {

    private MongoTemplate mongo;
    private NotificationService service;
    private final Post post = new Post();

    @BeforeEach
    void setUp() {
        mongo = mock(MongoTemplate.class);
        service = new NotificationService(mongo, mock(UserRepository.class));
        post.setId("p1");
        post.setUserId("owner");
        post.setContent("Took the bus today");
    }

    private Comment comment(String id, String author) {
        Comment c = new Comment();
        c.setId(id);
        c.setPostId("p1");
        c.setUserId(author);
        c.setContent("Nice!");
        return c;
    }

    private List<Notification> inserted() {
        ArgumentCaptor<Notification> captor = ArgumentCaptor.forClass(Notification.class);
        verify(mongo, atLeast(0)).insert(captor.capture());
        return captor.getAllValues();
    }

    @Test
    void notifiesPostOwnerWhenSomeoneLikes() {
        service.postLiked("fan", post);

        Notification n = inserted().get(0);
        assertEquals("owner", n.getUserId());
        assertEquals(Type.POST_LIKED, n.getType());
        assertEquals("fan", n.getActorId());
        assertEquals("Took the bus today", n.getPreview());
        assertNotNull(n.getCreatedAt());
    }

    @Test
    void neverNotifiesYourself() {
        service.postLiked("owner", post);
        service.commentLiked("bob", comment("c1", "bob"));
        assertTrue(inserted().isEmpty());
    }

    @Test
    void skipsActorsTheRecipientHasHidden() {
        when(mongo.exists(any(Query.class), eq(User.class))).thenReturn(true);
        service.postLiked("hidden", post);
        assertTrue(inserted().isEmpty());
    }

    @Test
    void doesNotDuplicateLikeNotifications() {
        when(mongo.exists(any(Query.class), eq(Notification.class))).thenReturn(true);
        service.postLiked("fan", post);
        assertTrue(inserted().isEmpty());
    }

    @Test
    void replyNotifiesParentAuthorAndPostOwner() {
        service.commented("carol", post, comment("c2", "carol"), comment("c1", "bob"));

        List<Notification> sent = inserted();
        assertEquals(2, sent.size());
        assertEquals(Type.COMMENT_REPLIED, sent.get(0).getType());
        assertEquals("bob", sent.get(0).getUserId());
        assertEquals(Type.POST_COMMENTED, sent.get(1).getType());
        assertEquals("owner", sent.get(1).getUserId());
    }

    @Test
    void replyToPostOwnerSendsOnlyOneNotification() {
        service.commented("carol", post, comment("c2", "carol"), comment("c1", "owner"));

        List<Notification> sent = inserted();
        assertEquals(1, sent.size());
        assertEquals(Type.COMMENT_REPLIED, sent.get(0).getType());
    }

    @Test
    void challengeCompletionHasNoActor() {
        service.challengeCompleted("u1", new Challenge("c1", "Bus x3", "", 50, "SUBCATEGORY", "Bus", 3, true));

        Notification n = inserted().get(0);
        assertEquals(Type.CHALLENGE_COMPLETED, n.getType());
        assertNull(n.getActorId());
        assertEquals(50, n.getPoints());
        assertEquals("Bus x3", n.getChallengeTitle());
    }

    @Test
    void previewIsTrimmedAndShortened() {
        assertEquals("a b", NotificationService.preview("  a \n b "));
        String longText = "x".repeat(200);
        String preview = NotificationService.preview(longText);
        assertEquals(NotificationService.PREVIEW_LENGTH, preview.length());
        assertTrue(preview.endsWith("…"));
        assertNull(NotificationService.preview("   "));
    }
}
