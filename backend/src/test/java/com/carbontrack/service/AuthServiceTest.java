package com.carbontrack.service;

import com.carbontrack.dto.AuthDtos.LoginRequest;
import com.carbontrack.model.User;
import com.carbontrack.repository.UserRepository;
import com.carbontrack.security.JwtService;
import com.carbontrack.security.RateLimiter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.*;

class AuthServiceTest {

    private AuthService auth;

    @BeforeEach
    void setUp() {
        User user = new User();
        user.setId("u1");
        user.setEmail("a@b.com");
        user.setPassword("hash");
        user.setRole("USER");

        UserRepository users = mock(UserRepository.class);
        when(users.findAllByEmailIgnoreCase("a@b.com")).thenReturn(List.of(user));

        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(encoder.matches("right", "hash")).thenReturn(true);

        JwtService jwt = mock(JwtService.class);
        when(jwt.generateToken(anyString(), anyString(), anyString(), anyInt())).thenReturn("token");

        auth = new AuthService(users, encoder, jwt, mock(GoogleAuthService.class), new RateLimiter());
    }

    private HttpStatus statusOf(String password) {
        var e = assertThrows(ResponseStatusException.class, () -> auth.login(new LoginRequest("a@b.com", password)));
        return HttpStatus.valueOf(e.getStatusCode().value());
    }

    @Test
    void locksAccountAfterRepeatedFailures() {
        for (int i = 0; i < AuthService.MAX_FAILED_LOGINS; i++) {
            assertEquals(HttpStatus.UNAUTHORIZED, statusOf("wrong"));
        }
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, statusOf("right"));
    }

    @Test
    void successfulLoginClearsFailures() {
        for (int i = 0; i < AuthService.MAX_FAILED_LOGINS - 1; i++) statusOf("wrong");
        assertEquals("token", auth.login(new LoginRequest("A@B.com ", "right")).token());
        for (int i = 0; i < AuthService.MAX_FAILED_LOGINS - 1; i++) {
            assertEquals(HttpStatus.UNAUTHORIZED, statusOf("wrong"));
        }
    }
}
