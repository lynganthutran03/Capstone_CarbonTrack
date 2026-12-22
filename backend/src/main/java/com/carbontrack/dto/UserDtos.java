package com.carbontrack.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class UserDtos {

    public record UserProfile(
            String id,
            String name,
            String email,
            String role,
            int points,
            String avatarUrl,
            double yearlyGoalKg,
            boolean hasPassword
    ) {}

    public record UpdateTrackingRequest(
            @DecimalMin(value = "100", message = "GOAL_OUT_OF_RANGE")
            @DecimalMax(value = "100000", message = "GOAL_OUT_OF_RANGE")
            double yearlyGoalKg
    ) {}

    public record UpdateAvatarRequest(String avatarUrl) {}

    public record UpdateProfileRequest(
            @NotBlank @Size(max = AuthDtos.MAX_NAME, message = "NAME_TOO_LONG") String name
    ) {}

    public record ChangePasswordRequest(
            String currentPassword,
            @NotBlank @Size(min = 6, message = "PASSWORD_TOO_SHORT") String newPassword
    ) {}
}
