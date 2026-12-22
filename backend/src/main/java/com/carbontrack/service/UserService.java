package com.carbontrack.service;

import com.carbontrack.error.ApiError;
import com.carbontrack.dto.UserDtos.UserProfile;
import com.carbontrack.model.User;
import com.carbontrack.repository.UserRepository;
import com.carbontrack.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    private final UploadService uploadService;
    private final JwtService jwtService;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       UploadService uploadService, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.uploadService = uploadService;
        this.jwtService = jwtService;
    }

    private User findOrThrow(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> ApiError.SESSION_INVALID.ex());
    }

    public UserProfile getProfile(String userId) {
        return toProfile(findOrThrow(userId));
    }

    public UserProfile updateName(String userId, String name) {
        User user = findOrThrow(userId);
        user.setName(name.trim());
        return toProfile(userRepository.save(user));
    }

    public String changePassword(String userId, String currentPassword, String newPassword) {
        User user = findOrThrow(userId);

        if (user.getPassword() != null
                && (currentPassword == null || !passwordEncoder.matches(currentPassword, user.getPassword()))) {
            throw ApiError.WRONG_CURRENT_PASSWORD.ex();
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setTokenVersion(user.getTokenVersion() + 1);
        User saved = userRepository.save(user);
        return jwtService.generateToken(saved.getEmail(), saved.getRole(), saved.getId(), saved.getTokenVersion());
    }

    public UserProfile updateTracking(String userId, double yearlyGoalKg) {
        User user = findOrThrow(userId);
        user.setYearlyGoalKg(Math.round(yearlyGoalKg * 10) / 10.0);
        return toProfile(userRepository.save(user));
    }

    public UserProfile updateAvatar(String userId, String avatarUrl) {
        if (avatarUrl != null && !uploadService.isOwnImage(avatarUrl, UploadService.Kind.AVATAR)) {
            throw ApiError.INVALID_AVATAR_URL.ex();
        }
        User user = findOrThrow(userId);
        user.setAvatarUrl(avatarUrl);
        return toProfile(userRepository.save(user));
    }

    private UserProfile toProfile(User u) {
        return new UserProfile(u.getId(), u.getName(), u.getEmail(), u.getRole(), u.getPoints(),
                u.getAvatarUrl(), u.effectiveYearlyGoalKg(), u.getPassword() != null);
    }
}
