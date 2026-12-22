package com.carbontrack.service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import com.carbontrack.dto.AuthDtos;
import com.carbontrack.dto.AuthDtos.AuthResponse;
import com.carbontrack.dto.AuthDtos.LoginRequest;
import com.carbontrack.dto.AuthDtos.RegisterRequest;
import com.carbontrack.model.User;
import com.carbontrack.repository.UserRepository;
import com.carbontrack.security.JwtService;
import com.carbontrack.security.RateLimiter;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final GoogleAuthService googleAuthService;
    private final RateLimiter rateLimiter;

    static final int MAX_FAILED_LOGINS = 5;
    static final Duration LOCKOUT_WINDOW = Duration.ofMinutes(15);

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       GoogleAuthService googleAuthService,
                       RateLimiter rateLimiter) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.googleAuthService = googleAuthService;
        this.rateLimiter = rateLimiter;
    }

    public AuthResponse register(RegisterRequest req) {
        String email = normalize(req.email());
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email đã được đăng ký");
        }

        User user = new User();
        user.setName(req.name().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(req.password()));
        user.setRole("USER");
        user.setCreatedAt(Instant.now());

        User saved = userRepository.save(user);
        return buildResponse(saved);
    }

    public AuthResponse login(LoginRequest req) {
        String attemptsKey = "login:" + normalize(req.email());
        if (rateLimiter.isOver(attemptsKey, MAX_FAILED_LOGINS, LOCKOUT_WINDOW)) {
            long minutes = Math.max(1, (rateLimiter.retryAfter(attemptsKey, LOCKOUT_WINDOW).toSeconds() + 59) / 60);
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many failed attempts. Try again in " + minutes + " minutes.");
        }

        User user = findByEmail(req.email()).orElse(null);
        if (user == null || user.getPassword() == null
                || !passwordEncoder.matches(req.password(), user.getPassword())) {
            rateLimiter.record(attemptsKey, LOCKOUT_WINDOW);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email hoặc mật khẩu không đúng");
        }

        rateLimiter.reset(attemptsKey);
        return buildResponse(user);
    }

    public AuthResponse loginWithGoogle(String accessToken) {
        GoogleAuthService.GoogleUser g = googleAuthService.verify(accessToken);

        User user = findByEmail(g.email()).orElseGet(() -> {
            User u = new User();
            String name = g.name() != null && !g.name().isBlank() ? g.name().trim() : g.email();
            u.setName(name.length() > AuthDtos.MAX_NAME ? name.substring(0, AuthDtos.MAX_NAME) : name);
            u.setEmail(g.email());
            u.setRole("USER");
            u.setAvatarUrl(g.picture());
            u.setCreatedAt(Instant.now());
            return u;
        });

        if (user.getGoogleId() == null) {
            user.setGoogleId(g.sub());
            if (user.getAvatarUrl() == null) {
                user.setAvatarUrl(g.picture());
            }
            user = userRepository.save(user);
        }
        return buildResponse(user);
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private Optional<User> findByEmail(String email) {
        List<User> matches = userRepository.findAllByEmailIgnoreCase(normalize(email));
        if (matches.size() > 1) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Có nhiều tài khoản trùng email này, vui lòng liên hệ admin");
        }
        return matches.stream().findFirst();
    }

    private AuthResponse buildResponse(User user) {
        String token = jwtService.generateToken(user.getEmail(), user.getRole(), user.getId(), user.getTokenVersion());
        return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole(),
                user.getAvatarUrl());
    }
}
