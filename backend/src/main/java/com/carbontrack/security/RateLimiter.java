package com.carbontrack.security;

import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimiter {

    private static final int CLEANUP_EVERY = 1000;

    private record Window(Instant start, int count) {}

    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final Clock clock;
    private int calls;

    public RateLimiter() {
        this(Clock.systemUTC());
    }

    RateLimiter(Clock clock) {
        this.clock = clock;
    }

    public boolean tryAcquire(String key, int limit, Duration window) {
        return record(key, window) <= limit;
    }

    public int record(String key, Duration window) {
        Instant now = clock.instant();
        cleanupOccasionally(now, window);
        Window w = windows.compute(key, (k, old) ->
                old == null || !now.isBefore(old.start().plus(window))
                        ? new Window(now, 1)
                        : new Window(old.start(), old.count() + 1));
        return w.count();
    }

    public boolean isOver(String key, int limit, Duration window) {
        Window w = windows.get(key);
        return w != null && clock.instant().isBefore(w.start().plus(window)) && w.count() >= limit;
    }

    public Duration retryAfter(String key, Duration window) {
        Window w = windows.get(key);
        if (w == null) return Duration.ZERO;
        Duration left = Duration.between(clock.instant(), w.start().plus(window));
        return left.isNegative() ? Duration.ZERO : left;
    }

    public void reset(String key) {
        windows.remove(key);
    }

    private synchronized void cleanupOccasionally(Instant now, Duration window) {
        if (++calls % CLEANUP_EVERY != 0) return;
        windows.entrySet().removeIf(e -> !now.isBefore(e.getValue().start().plus(window.multipliedBy(4))));
    }
}
