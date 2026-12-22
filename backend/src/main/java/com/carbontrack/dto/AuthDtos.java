package com.carbontrack.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public static final int MAX_NAME = 50;

    public record RegisterRequest(
            @NotBlank @Size(max = MAX_NAME, message = "Tên tối đa 50 ký tự") String name,
            @Email @NotBlank String email,
            @NotBlank @Size(min = 6, message = "Mật khẩu tối thiểu 6 ký tự") String password
    ) {}

    public record LoginRequest(
            @Email @NotBlank String email,
            @NotBlank String password
    ) {}

    public record ForgotPasswordRequest(@Email @NotBlank String email) {}

    public record ResetPasswordRequest(
            @NotBlank String token,
            @NotBlank @Size(min = 6, message = "Mật khẩu tối thiểu 6 ký tự") String password
    ) {}

    public record GoogleLoginRequest(@NotBlank String accessToken) {}

    public record AuthResponse(
            String token,
            String id,
            String name,
            String email,
            String role,
            String avatarUrl
    ) {}
}
