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
            @DecimalMin(value = "100", message = "Yearly goal must be at least 100 kg")
            @DecimalMax(value = "100000", message = "Yearly goal must be at most 100,000 kg")
            double yearlyGoalKg
    ) {}

    public record UpdateAvatarRequest(String avatarUrl) {}

    public record UpdateProfileRequest(
            @NotBlank @Size(max = AuthDtos.MAX_NAME, message = "Tên tối đa 50 ký tự") String name
    ) {}

    public record ChangePasswordRequest(
            String currentPassword,
            @NotBlank @Size(min = 6, message = "Mật khẩu mới tối thiểu 6 ký tự") String newPassword
    ) {}
}
