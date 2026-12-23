package com.carbontrack.service;

import com.carbontrack.config.AppTime;
import com.carbontrack.dto.ChallengeDtos.ChallengeView;
import com.carbontrack.dto.ChallengeDtos.CreateChallengeRequest;
import com.carbontrack.model.Activity;
import com.carbontrack.model.Challenge;
import com.carbontrack.model.User;
import com.carbontrack.model.UserChallenge;
import com.carbontrack.repository.ActivityRepository;
import com.carbontrack.repository.ChallengeRepository;
import com.carbontrack.repository.UserChallengeRepository;
import com.carbontrack.repository.UserRepository;
import com.mongodb.client.result.UpdateResult;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class ChallengeServiceTest {

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private ChallengeRepository challengeRepo;
    private UserChallengeRepository userChallengeRepo;
    private ActivityRepository activityRepo;
    private MongoTemplate mongo;
    private NotificationService notifications;
    private ChallengeService service;

    private final LocalDate joined = AppTime.today().minusDays(3);
    private final Challenge bus3 = new Challenge("c1", "Bus x3", "Ride the bus", 50, "SUBCATEGORY", "Bus", 3, true);

    @BeforeEach
    void setUp() {
        challengeRepo = mock(ChallengeRepository.class);
        userChallengeRepo = mock(UserChallengeRepository.class);
        activityRepo = mock(ActivityRepository.class);
        mongo = mock(MongoTemplate.class);
        notifications = mock(NotificationService.class);
        service = new ChallengeService(challengeRepo, userChallengeRepo, activityRepo,
                mock(UserRepository.class), mongo, notifications);
        when(challengeRepo.findByActiveTrue()).thenReturn(List.of(bus3));
    }

    private UserChallenge joinedChallenge() {
        return new UserChallenge("uc1", "u1", "c1", joined.toString(), "IN_PROGRESS");
    }

    private Activity bus(double km, Instant createdAt) {
        Activity a = new Activity();
        a.setUserId("u1");
        a.setActivity("Bus");
        a.setCategory("Transport");
        a.setAmount(km);
        a.setDetail(km + " km");
        a.setDate(AppTime.today().format(FMT));
        a.setCreatedAt(createdAt);
        return a;
    }

    private Instant afterJoin() {
        return joined.plusDays(1).atStartOfDay(AppTime.ZONE).toInstant();
    }

    private void stubCompletion(long modified) {
        when(mongo.updateFirst(any(Query.class), any(Update.class), eq(UserChallenge.class)))
                .thenReturn(UpdateResult.acknowledged(1, modified, null));
    }

    @Test
    void countsOnlyActivitiesLoggedAfterJoiningAndAboveMinimum() {
        Instant beforeJoin = joined.minusDays(1).atStartOfDay(AppTime.ZONE).toInstant();
        when(userChallengeRepo.findByUserIdAndChallengeId("u1", "c1")).thenReturn(Optional.of(joinedChallenge()));
        when(activityRepo.findByUserId("u1")).thenReturn(List.of(
                bus(5, afterJoin()),
                bus(0.5, afterJoin()),
                bus(5, beforeJoin)));

        ChallengeView view = service.listForUser("u1").get(0);

        assertEquals(1, view.progress());
        assertEquals("IN_PROGRESS", view.status());
        assertEquals(2.0, view.minAmount());
        assertEquals("km", view.minUnit());
    }

    @Test
    void backdatedActivityLoggedTodayStillCounts() {
        Activity backdated = bus(5, Instant.now());
        backdated.setDate(joined.minusDays(10).format(FMT));
        when(userChallengeRepo.findByUserIdAndChallengeId("u1", "c1")).thenReturn(Optional.of(joinedChallenge()));
        when(activityRepo.findByUserId("u1")).thenReturn(List.of(backdated));

        assertEquals(1, service.listForUser("u1").get(0).progress());
    }

    @Test
    void awardsPointsWhenThisRequestCompletesTheChallenge() {
        when(userChallengeRepo.findByUserIdAndChallengeId("u1", "c1")).thenReturn(Optional.of(joinedChallenge()));
        when(activityRepo.findByUserId("u1")).thenReturn(List.of(
                bus(3, afterJoin()), bus(3, afterJoin()), bus(3, afterJoin())));
        stubCompletion(1);

        ChallengeView view = service.listForUser("u1").get(0);

        assertEquals("COMPLETED", view.status());
        verify(mongo, times(1)).updateFirst(any(Query.class), any(Update.class), eq(User.class));
        verify(notifications).challengeCompleted("u1", bus3);
    }

    @Test
    void doesNotAwardTwiceWhenAnotherRequestCompletedFirst() {
        when(userChallengeRepo.findByUserIdAndChallengeId("u1", "c1")).thenReturn(Optional.of(joinedChallenge()));
        when(activityRepo.findByUserId("u1")).thenReturn(List.of(
                bus(3, afterJoin()), bus(3, afterJoin()), bus(3, afterJoin())));
        stubCompletion(0);

        service.listForUser("u1");

        verify(mongo, never()).updateFirst(any(Query.class), any(Update.class), eq(User.class));
        verifyNoInteractions(notifications);
    }

    @Test
    void refreshProgressCompletesOpenChallenges() {
        when(userChallengeRepo.findByUserId("u1")).thenReturn(List.of(joinedChallenge()));
        when(challengeRepo.findAllById(List.of("c1"))).thenReturn(List.of(bus3));
        when(activityRepo.findByUserId("u1")).thenReturn(List.of(
                bus(3, afterJoin()), bus(3, afterJoin()), bus(3, afterJoin())));
        stubCompletion(1);

        service.refreshProgress("u1");

        verify(mongo).updateFirst(any(Query.class), any(Update.class), eq(User.class));
    }

    @Test
    void refreshProgressSkipsCompletedChallenges() {
        UserChallenge done = joinedChallenge();
        done.setStatus("COMPLETED");
        when(userChallengeRepo.findByUserId("u1")).thenReturn(List.of(done));

        service.refreshProgress("u1");

        verifyNoInteractions(activityRepo, mongo);
    }

    @Test
    void rejectsUnknownMatchValue() {
        assertThrows(ResponseStatusException.class, () -> service.create(
                new CreateChallengeRequest("T", "D", 10, "SUBCATEGORY", "Rocket", 3, null)));
        assertThrows(ResponseStatusException.class, () -> service.create(
                new CreateChallengeRequest("T", "D", 10, "CATEGORY", "Bus", 3, null)));
        verify(challengeRepo, never()).save(any());
    }

    @Test
    void customMinimumOverridesDefault() {
        Challenge longBus = new Challenge("c1", "Long bus", "Ride far", 50, "SUBCATEGORY", "Bus", 3, true, 10.0);
        when(challengeRepo.findByActiveTrue()).thenReturn(List.of(longBus));
        when(userChallengeRepo.findByUserIdAndChallengeId("u1", "c1")).thenReturn(Optional.of(joinedChallenge()));
        when(activityRepo.findByUserId("u1")).thenReturn(List.of(bus(5, afterJoin()), bus(12, afterJoin())));

        ChallengeView view = service.listForUser("u1").get(0);

        assertEquals(1, view.progress());
        assertEquals(10.0, view.minAmount());
    }

    @Test
    void createStoresMinimumOnlyForSubcategory() {
        when(challengeRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var sub = service.create(new CreateChallengeRequest("T", "D", 10, "SUBCATEGORY", "Bus", 3, 5.0));
        assertEquals(5.0, sub.minAmount());
        assertTrue(sub.customMin());

        var cat = service.create(new CreateChallengeRequest("T", "D", 10, "CATEGORY", "Transport", 3, 5.0));
        assertNull(cat.minAmount());
        assertFalse(cat.customMin());
    }
}
