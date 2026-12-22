package com.carbontrack.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.Map;

@Service
public class JwtService {

    private static final Logger log = LoggerFactory.getLogger(JwtService.class);

    public record TokenClaims(String userId, int tokenVersion) {}

    @Value("${app.jwt.secret}")
    private String secret;

    @Value("${app.jwt.expiration-ms}")
    private long expirationMs;

    private SecretKey key;

    @PostConstruct
    void init() {
        String normalized = secret.trim().replaceAll("\\s", "")
                .replace('-', '+').replace('_', '/');
        key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(normalized));
        log.info("JWT secret loaded: length={}, urlSafeChars={}",
                normalized.length(), !normalized.equals(secret));
    }

    public String generateToken(String email, String role, String userId, int tokenVersion) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);
        return Jwts.builder()
                .subject(email)
                .claims(Map.of("role", role, "userId", userId, "tv", tokenVersion))
                .issuedAt(now)
                .expiration(expiry)
                .signWith(key)
                .compact();
    }

    public TokenClaims parse(String token) {
        try {
            Claims claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
            String userId = claims.get("userId", String.class);
            if (userId == null) return null;
            Number tv = claims.get("tv", Number.class);
            return new TokenClaims(userId, tv == null ? 0 : tv.intValue());
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }
}
