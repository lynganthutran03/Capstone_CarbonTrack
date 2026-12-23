package com.carbontrack.service;

import com.carbontrack.error.ApiError;
import com.carbontrack.config.AppTime;
import com.carbontrack.dto.ChallengeDtos.AdminChallengeView;
import com.carbontrack.dto.ChallengeDtos.ChallengeView;
import com.carbontrack.dto.ChallengeDtos.CreateChallengeRequest;
import com.carbontrack.dto.ChallengeDtos.Participant;
import com.carbontrack.model.Activity;
import com.carbontrack.model.Challenge;
import com.carbontrack.model.User;
import com.carbontrack.model.UserChallenge;
import com.carbontrack.repository.ActivityRepository;
import com.carbontrack.repository.ChallengeRepository;
import com.carbontrack.repository.UserChallengeRepository;
import com.carbontrack.repository.UserRepository;
import com.mongodb.client.result.UpdateResult;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class ChallengeService {

    private static final DateTimeFormatter ACT_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final Set<String> VALID_MATCH = Set.of("SUBCATEGORY", "CATEGORY");

    private final ChallengeRepository challengeRepo;
    private final UserChallengeRepository userChallengeRepo;
    private final ActivityRepository activityRepo;
    private final UserRepository userRepo;
    private final MongoTemplate mongo;
    private final NotificationService notifications;

    public ChallengeService(ChallengeRepository challengeRepo,
                            UserChallengeRepository userChallengeRepo,
                            ActivityRepository activityRepo,
                            UserRepository userRepo,
                            MongoTemplate mongo,
                            NotificationService notifications) {
        this.notifications = notifications;
        this.challengeRepo = challengeRepo;
        this.userChallengeRepo = userChallengeRepo;
        this.activityRepo = activityRepo;
        this.userRepo = userRepo;
        this.mongo = mongo;
    }

    public List<ChallengeView> listForUser(String userId) {
        List<Activity> acts = activityRepo.findByUserId(userId);

        return challengeRepo.findByActiveTrue().stream().map(ch -> {
            var ucOpt = userChallengeRepo.findByUserIdAndChallengeId(userId, ch.getId());
            if (ucOpt.isEmpty()) {
                return toView(ch, false, 0, null);
            }

            UserChallenge uc = ucOpt.get();
            int progress = computeProgress(acts, ch, uc.getJoinedDate());
            String status = uc.getStatus();

            if (progress >= ch.getTarget() && !"COMPLETED".equals(status)) {
                completeAndAward(uc, userId, ch);
                status = "COMPLETED";
            }

            return toView(ch, true, Math.min(progress, ch.getTarget()), status);
        }).toList();
    }

    public void refreshProgress(String userId) {
        List<UserChallenge> open = userChallengeRepo.findByUserId(userId).stream()
                .filter(uc -> !"COMPLETED".equals(uc.getStatus()))
                .toList();
        if (open.isEmpty()) return;
        List<Activity> acts = activityRepo.findByUserId(userId);
        Map<String, Challenge> byId = new HashMap<>();
        challengeRepo.findAllById(open.stream().map(UserChallenge::getChallengeId).toList())
                .forEach(ch -> byId.put(ch.getId(), ch));
        for (UserChallenge uc : open) {
            Challenge ch = byId.get(uc.getChallengeId());
            if (ch == null || !ch.isActive()) continue;
            if (computeProgress(acts, ch, uc.getJoinedDate()) >= ch.getTarget()) {
                completeAndAward(uc, userId, ch);
            }
        }
    }

    private void completeAndAward(UserChallenge uc, String userId, Challenge ch) {
        Query notYetCompleted = new Query(Criteria.where("_id").is(uc.getId())
                .and("status").ne("COMPLETED"));
        UpdateResult result = mongo.updateFirst(notYetCompleted,
                new Update().set("status", "COMPLETED"), UserChallenge.class);
        if (result.getModifiedCount() == 1) {
            mongo.updateFirst(new Query(Criteria.where("_id").is(userId)),
                    new Update().inc("points", ch.getPoints()), User.class);
            notifications.challengeCompleted(userId, ch);
        }
    }

    private static ChallengeView toView(Challenge ch, boolean joined, int progress, String status) {
        boolean bySub = "SUBCATEGORY".equals(ch.getMatchType());
        return new ChallengeView(ch.getId(), ch.getTitle(), ch.getDescription(),
                ch.getPoints(), ch.getTarget(), joined, progress, status,
                ch.getMatchType(), ch.getMatchValue(),
                bySub ? effectiveMin(ch) : null,
                bySub ? EmissionService.unitOf(ch.getMatchValue()) : null);
    }

    private static Double effectiveMin(Challenge ch) {
        return ch.getMinAmount() != null ? ch.getMinAmount() : EmissionService.challengeMin(ch.getMatchValue());
    }

    private int computeProgress(List<Activity> acts, Challenge ch, String joinedDateIso) {
        LocalDate joined = LocalDate.parse(joinedDateIso);
        Instant joinedAt = joined.atStartOfDay(AppTime.ZONE).toInstant();
        boolean byCategory = "CATEGORY".equals(ch.getMatchType());
        return (int) acts.stream().filter(a -> {
            boolean afterJoin = a.getCreatedAt() != null
                    ? !a.getCreatedAt().isBefore(joinedAt)
                    : !LocalDate.parse(a.getDate(), ACT_FMT).isBefore(joined);
            if (!afterJoin || !EmissionService.countsForChallenge(a, ch.getMinAmount())) return false;
            return byCategory
                    ? ch.getMatchValue().equals(a.getCategory())
                    : ch.getMatchValue().equals(a.getActivity());
        }).count();
    }

    public void join(String userId, String challengeId) {
        Challenge ch = challengeRepo.findById(challengeId)
                .orElseThrow(() -> ApiError.CHALLENGE_NOT_FOUND.ex());
        if (userChallengeRepo.findByUserIdAndChallengeId(userId, ch.getId()).isPresent()) {
            return;
        }
        try {
            userChallengeRepo.save(new UserChallenge(
                    null, userId, challengeId, AppTime.today().toString(), "IN_PROGRESS"));
        } catch (DuplicateKeyException alreadyJoined) {
            return;
        }
    }

    public List<AdminChallengeView> listAll() {
        List<UserChallenge> all0 = userChallengeRepo.findAll();
        Set<String> existing = new HashSet<>();
        userRepo.findAllById(all0.stream().map(UserChallenge::getUserId).distinct().toList())
                .forEach(u -> existing.add(u.getId()));
        List<UserChallenge> joins = all0.stream().filter(uc -> existing.contains(uc.getUserId())).toList();
        Map<String, Challenge> byId = new HashMap<>();
        List<Challenge> all = challengeRepo.findAll();
        all.forEach(ch -> byId.put(ch.getId(), ch));

        Map<String, List<Activity>> actsByUser = new HashMap<>();
        Map<String, int[]> stats = new HashMap<>();
        for (UserChallenge uc : joins) {
            Challenge ch = byId.get(uc.getChallengeId());
            if (ch == null) continue;
            List<Activity> acts = actsByUser.computeIfAbsent(uc.getUserId(), activityRepo::findByUserId);
            int[] s = stats.computeIfAbsent(ch.getId(), k -> new int[2]);
            s[0]++;
            if (isCompleted(uc, computeProgress(acts, ch, uc.getJoinedDate()), ch)) s[1]++;
        }
        return all.stream().map(ch -> {
            int[] s = stats.getOrDefault(ch.getId(), new int[2]);
            return toAdminView(ch, s[0], s[1]);
        }).toList();
    }

    public List<Participant> participants(String challengeId) {
        Challenge ch = challengeRepo.findById(challengeId)
                .orElseThrow(() -> ApiError.CHALLENGE_NOT_FOUND.ex());
        List<UserChallenge> joins = userChallengeRepo.findByChallengeId(challengeId);
        Map<String, User> users = new HashMap<>();
        userRepo.findAllById(joins.stream().map(UserChallenge::getUserId).toList())
                .forEach(u -> users.put(u.getId(), u));

        return joins.stream()
                .filter(uc -> users.containsKey(uc.getUserId()))
                .map(uc -> {
                    User u = users.get(uc.getUserId());
                    int progress = computeProgress(activityRepo.findByUserId(u.getId()), ch, uc.getJoinedDate());
                    String status = isCompleted(uc, progress, ch) ? "COMPLETED" : "IN_PROGRESS";
                    return new Participant(u.getId(), u.getName(), u.getAvatarUrl(), uc.getJoinedDate(),
                            Math.min(progress, ch.getTarget()), ch.getTarget(), status);
                })
                .sorted(Comparator.comparing((Participant p) -> !"COMPLETED".equals(p.status()))
                        .thenComparing(Participant::progress, Comparator.reverseOrder()))
                .toList();
    }

    private static boolean isCompleted(UserChallenge uc, int progress, Challenge ch) {
        return "COMPLETED".equals(uc.getStatus()) || progress >= ch.getTarget();
    }

    private static AdminChallengeView toAdminView(Challenge ch, int participants, int completed) {
        boolean bySub = "SUBCATEGORY".equals(ch.getMatchType());
        return new AdminChallengeView(ch.getId(), ch.getTitle(), ch.getDescription(), ch.getPoints(),
                ch.getMatchType(), ch.getMatchValue(), ch.getTarget(), ch.isActive(), participants, completed,
                bySub ? effectiveMin(ch) : null,
                bySub ? EmissionService.unitOf(ch.getMatchValue()) : null,
                ch.getMinAmount() != null);
    }

    public AdminChallengeView create(CreateChallengeRequest r) {
        if (!VALID_MATCH.contains(r.matchType())) {
            throw ApiError.INVALID_MATCH_TYPE.ex();
        }
        boolean validValue = "CATEGORY".equals(r.matchType())
                ? EmissionService.isCategory(r.matchValue())
                : EmissionService.isSubCategory(r.matchValue());
        if (!validValue) {
            throw ApiError.UNKNOWN_MATCH_VALUE.ex("value", r.matchValue());
        }
        Double minAmount = "SUBCATEGORY".equals(r.matchType()) ? r.minAmount() : null;
        Challenge ch = new Challenge(null, r.title(), r.description(),
                r.points(), r.matchType(), r.matchValue(), r.target(), true, minAmount);
        return toAdminView(challengeRepo.save(ch), 0, 0);
    }

    public void delete(String challengeId) {
        if (!challengeRepo.existsById(challengeId)) {
            throw ApiError.CHALLENGE_NOT_FOUND.ex();
        }
        challengeRepo.deleteById(challengeId);
        userChallengeRepo.deleteByChallengeId(challengeId);
    }
}
