package com.carbontrack.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private static final String SECRET = "cw04E8wRlpPVAavwSqqtA1atRxNxPtHWz0Lm3yOlZKPfgifECAac1QDz+PVKAGzb";

    private JwtService jwt;

    @BeforeEach
    void setUp() {
        jwt = new JwtService();
        ReflectionTestUtils.setField(jwt, "secret", SECRET);
        ReflectionTestUtils.setField(jwt, "expirationMs", 60_000L);
        jwt.init();
    }

    @Test
    void roundTripsUserIdAndTokenVersion() {
        String token = jwt.generateToken("a@b.com", "USER", "u1", 3);
        JwtService.TokenClaims claims = jwt.parse(token);
        assertNotNull(claims);
        assertEquals("u1", claims.userId());
        assertEquals(3, claims.tokenVersion());
    }

    @Test
    void rejectsTamperedOrExpiredTokens() {
        String token = jwt.generateToken("a@b.com", "USER", "u1", 0);
        assertNull(jwt.parse(token.substring(0, token.length() - 2) + "xx"));
        assertNull(jwt.parse("not-a-token"));

        ReflectionTestUtils.setField(jwt, "expirationMs", -1_000L);
        assertNull(jwt.parse(jwt.generateToken("a@b.com", "USER", "u1", 0)));
    }
}
