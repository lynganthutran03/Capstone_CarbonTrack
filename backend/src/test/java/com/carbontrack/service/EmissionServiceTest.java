package com.carbontrack.service;

import com.carbontrack.config.AppTime;
import com.carbontrack.dto.ActivityRequest;
import com.carbontrack.model.Activity;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

import static org.junit.jupiter.api.Assertions.*;

class EmissionServiceTest {

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final EmissionService service = new EmissionService();

    private static ActivityRequest req(String category, String sub, double amount, String date) {
        return new ActivityRequest(category, sub, amount, date);
    }

    @Test
    void calculatesCo2AndStatus() {
        Activity car = service.buildActivity("u1", req("Transport", "Car", 10, null));
        assertEquals(2.0, car.getCo2());
        assertEquals("Low", car.getStatus());
        assertEquals("10 km", car.getDetail());
        assertEquals(10.0, car.getAmount());

        Activity beef = service.buildActivity("u1", req("Food", "Red Meat", 0.5, null));
        assertEquals(13.5, beef.getCo2());
        assertEquals("High", beef.getStatus());
        assertEquals("0.5 kg", beef.getDetail());
    }

    @Test
    void defaultsToTodayInVietnamAndSetsCreatedAt() {
        Activity a = service.buildActivity("u1", req("Transport", "Bus", 5, null));
        assertEquals(AppTime.today().format(FMT), a.getDate());
        assertNotNull(a.getCreatedAt());
        assertNull(a.getUpdatedAt());
    }

    @Test
    void derivesCategoryAndRejectsMismatch() {
        Activity a = service.buildActivity("u1", req("Transport", "Plane", 100, null));
        assertEquals("Transport", a.getCategory());

        var e = assertThrows(ResponseStatusException.class,
                () -> service.buildActivity("u1", req("Food", "Car", 10, null)));
        assertEquals(HttpStatus.BAD_REQUEST, e.getStatusCode());
    }

    @Test
    void rejectsUnknownSubCategory() {
        assertThrows(ResponseStatusException.class,
                () -> service.buildActivity("u1", req("Transport", "Rocket", 1, null)));
    }

    @Test
    void acceptsBackdateWithinLimit() {
        LocalDate oldest = AppTime.today().minusDays(EmissionService.MAX_BACKDATE_DAYS);
        Activity a = service.buildActivity("u1", req("Transport", "Bus", 5, oldest.toString()));
        assertEquals(oldest.format(FMT), a.getDate());
    }

    @Test
    void rejectsFutureAndTooOldDates() {
        String tomorrow = AppTime.today().plusDays(1).toString();
        String tooOld = AppTime.today().minusDays(EmissionService.MAX_BACKDATE_DAYS + 1L).toString();
        assertThrows(ResponseStatusException.class,
                () -> service.buildActivity("u1", req("Transport", "Bus", 5, tomorrow)));
        assertThrows(ResponseStatusException.class,
                () -> service.buildActivity("u1", req("Transport", "Bus", 5, tooOld)));
        assertThrows(ResponseStatusException.class,
                () -> service.buildActivity("u1", req("Transport", "Bus", 5, "2026-02-30")));
    }

    @Test
    void updateRecalculatesAndKeepsCreatedAt() {
        Activity a = service.buildActivity("u1", req("Transport", "Car", 10, null));
        var createdAt = a.getCreatedAt();

        service.applyUpdate(a, req("Transport", "Bus", 20, null));

        assertEquals("Bus", a.getActivity());
        assertEquals(1.6, a.getCo2());
        assertEquals(createdAt, a.getCreatedAt());
        assertNotNull(a.getUpdatedAt());
    }

    @Test
    void updateCannotChangeCategory() {
        Activity a = service.buildActivity("u1", req("Transport", "Car", 10, null));
        assertThrows(ResponseStatusException.class,
                () -> service.applyUpdate(a, req("Food", "Vegetarian", 1, null)));
    }

    @Test
    void updateKeepsOldDateOutsideWindowWhenUnchanged() {
        Activity a = service.buildActivity("u1", req("Transport", "Car", 10, null));
        LocalDate old = AppTime.today().minusDays(90);
        a.setDate(old.format(FMT));

        service.applyUpdate(a, req("Transport", "Car", 12, old.toString()));

        assertEquals(old.format(FMT), a.getDate());
        assertEquals("12 km", a.getDetail());
    }

    @Test
    void challengeMinimumUsesAmountOrLegacyDetail() {
        Activity tinyBus = service.buildActivity("u1", req("Transport", "Bus", 0.5, null));
        Activity bus = service.buildActivity("u1", req("Transport", "Bus", 2, null));
        assertFalse(EmissionService.countsForChallenge(tinyBus));
        assertTrue(EmissionService.countsForChallenge(bus));

        Activity legacy = new Activity();
        legacy.setActivity("Vegetarian");
        legacy.setDetail("0.05 kg");
        assertFalse(EmissionService.countsForChallenge(legacy));
        legacy.setDetail("0.3 kg");
        assertTrue(EmissionService.countsForChallenge(legacy));
    }

    @Test
    void knowsValidMatchValues() {
        assertTrue(EmissionService.isCategory("Energy"));
        assertFalse(EmissionService.isCategory("Car"));
        assertTrue(EmissionService.isSubCategory("Car"));
        assertFalse(EmissionService.isSubCategory("Energy"));
    }
}
