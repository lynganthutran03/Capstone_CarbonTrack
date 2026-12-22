package com.carbontrack.controller;

import com.carbontrack.dto.UserDtos.ChangePasswordRequest;
import com.carbontrack.dto.UserDtos.UpdateAvatarRequest;
import com.carbontrack.dto.UserDtos.UpdateProfileRequest;
import com.carbontrack.dto.UserDtos.UpdateTrackingRequest;
import com.carbontrack.dto.UserDtos.UserProfile;
import com.carbontrack.service.UserService;
import jakarta.validation.Valid;
import java.util.Map;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public UserProfile me(@AuthenticationPrincipal String userId) {
        return userService.getProfile(userId);
    }

    @PutMapping("/me")
    public UserProfile updateProfile(@AuthenticationPrincipal String userId,
                                     @Valid @RequestBody UpdateProfileRequest request) {
        return userService.updateName(userId, request.name());
    }

    @PutMapping("/me/tracking")
    public UserProfile updateTracking(@AuthenticationPrincipal String userId,
                                      @Valid @RequestBody UpdateTrackingRequest request) {
        return userService.updateTracking(userId, request.yearlyGoalKg());
    }

    @PutMapping("/me/avatar")
    public UserProfile updateAvatar(@AuthenticationPrincipal String userId,
                                    @RequestBody UpdateAvatarRequest request) {
        return userService.updateAvatar(userId, request.avatarUrl());
    }

    @PutMapping("/me/password")
    public Map<String, String> changePassword(@AuthenticationPrincipal String userId,
                                              @Valid @RequestBody ChangePasswordRequest request) {
        String token = userService.changePassword(userId, request.currentPassword(), request.newPassword());
        return Map.of("token", token);
    }
}
