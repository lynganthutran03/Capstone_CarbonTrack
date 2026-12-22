package com.carbontrack.service;

import com.carbontrack.error.ApiError;
import com.carbontrack.dto.AdminDtos.AdminUserView;
import com.carbontrack.model.User;
import com.carbontrack.repository.ActivityRepository;
import com.carbontrack.repository.UserChallengeRepository;
import com.carbontrack.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Set;

@Service
public class AdminService {

    private static final Set<String> VALID_ROLES = Set.of("USER", "ADMIN");

    private final UserRepository userRepository;
    private final ActivityRepository activityRepository;
    private final UserChallengeRepository userChallengeRepository;

    private final CommunityService communityService;

    public AdminService(UserRepository userRepository, ActivityRepository activityRepository,
                        UserChallengeRepository userChallengeRepository,
                        CommunityService communityService) {
        this.userRepository = userRepository;
        this.activityRepository = activityRepository;
        this.userChallengeRepository = userChallengeRepository;
        this.communityService = communityService;
    }

    public List<AdminUserView> listUsers() {
        return userRepository.findAll().stream()
                .map(this::toView)
                .toList();
    }

    public AdminUserView changeRole(String callerId, String targetId, String role) {
        if (!VALID_ROLES.contains(role)) {
            throw ApiError.INVALID_ROLE.ex();
        }
        if (callerId.equals(targetId)) {
            throw ApiError.CANNOT_CHANGE_OWN_ROLE.ex();
        }
        User target = userRepository.findById(targetId)
                .orElseThrow(() -> ApiError.USER_NOT_FOUND.ex());
        target.setRole(role);
        User saved = userRepository.save(target);
        return toView(saved);
    }

    public void deleteUser(String callerId, String targetId) {
        if (callerId.equals(targetId)) {
            throw ApiError.CANNOT_DELETE_SELF.ex();
        }
        if (!userRepository.existsById(targetId)) {
            throw ApiError.USER_NOT_FOUND.ex();
        }
        activityRepository.deleteByUserId(targetId);
        userChallengeRepository.deleteByUserId(targetId);
        communityService.deleteAllOfUser(targetId);
        userRepository.deleteById(targetId);
    }

    private AdminUserView toView(User u) {
        return new AdminUserView(u.getId(), u.getName(), u.getEmail(), u.getRole(),
                activityRepository.countByUserId(u.getId()),
                u.getAvatarUrl(), u.getPoints(), joinedAt(u), u.getLastActiveAt());
    }

    private static Instant joinedAt(User u) {
        if (u.getCreatedAt() != null) return u.getCreatedAt();
        String id = u.getId();
        if (id != null && id.matches("[0-9a-fA-F]{24}")) {
            return Instant.ofEpochSecond(Long.parseLong(id.substring(0, 8), 16));
        }
        return null;
    }
}
