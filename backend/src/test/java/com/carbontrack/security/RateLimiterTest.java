package com.carbontrack.security;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.*;

class RateLimiterTest {

    static class MutableClock extends Clock {
        Instant now = Instant.parse("2026-01-01T00:00:00Z");

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }

    private final MutableClock clock = new MutableClock();
    private final RateLimiter limiter = new RateLimiter(clock);
    private final Duration minute = Duration.ofMinutes(1);

    @Test
    void allowsUpToLimitThenBlocks() {
        for (int i = 0; i < 3; i++) assertTrue(limiter.tryAcquire("k", 3, minute));
        assertFalse(limiter.tryAcquire("k", 3, minute));
        assertTrue(limiter.tryAcquire("other", 3, minute));
    }

    @Test
    void resetsAfterWindow() {
        for (int i = 0; i < 4; i++) limiter.tryAcquire("k", 3, minute);
        clock.now = clock.now.plusSeconds(61);
        assertTrue(limiter.tryAcquire("k", 3, minute));
    }

    @Test
    void reportsRetryAfterAndLockout() {
        for (int i = 0; i < 5; i++) limiter.record("login:a", Duration.ofMinutes(15));
        assertTrue(limiter.isOver("login:a", 5, Duration.ofMinutes(15)));

        clock.now = clock.now.plusSeconds(60);
        assertEquals(Duration.ofMinutes(14), limiter.retryAfter("login:a", Duration.ofMinutes(15)));

        limiter.reset("login:a");
        assertFalse(limiter.isOver("login:a", 5, Duration.ofMinutes(15)));
    }
}
