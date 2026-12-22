package com.carbontrack.service;

import com.carbontrack.config.AppTime;
import com.carbontrack.dto.ActivityRequest;
import com.carbontrack.model.Activity;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Map;

@Service
public class EmissionService {

    private record Factor(String category, double co2PerUnit, String unit, double challengeMin) {}

    private static final Map<String, Factor> FACTORS = Map.ofEntries(
            Map.entry("Motorbike",   new Factor("Transport", 0.10, "km", 2)),
            Map.entry("Car",         new Factor("Transport", 0.20, "km", 2)),
            Map.entry("Bus",         new Factor("Transport", 0.08, "km", 2)),
            Map.entry("Plane",       new Factor("Transport", 0.25, "km", 100)),
            Map.entry("Red Meat",    new Factor("Food", 27.0, "kg", 0.1)),
            Map.entry("White Meat",  new Factor("Food", 6.0, "kg", 0.1)),
            Map.entry("Vegetarian",  new Factor("Food", 2.0, "kg", 0.1)),
            Map.entry("Electricity", new Factor("Energy", 0.5, "kWh", 1)),
            Map.entry("Gas",         new Factor("Energy", 2.0, "m3", 0.5)),
            Map.entry("Water",       new Factor("Energy", 0.3, "m3", 0.1)),
            Map.entry("Clothing",    new Factor("Shopping", 10.0, "item", 1)),
            Map.entry("Electronics", new Factor("Shopping", 60.0, "item", 1)),
            Map.entry("Furniture",   new Factor("Shopping", 40.0, "item", 1))
    );

    public static boolean isSubCategory(String value) {
        return FACTORS.containsKey(value);
    }

    public static boolean isCategory(String value) {
        return FACTORS.values().stream().anyMatch(f -> f.category().equals(value));
    }

    public static Double challengeMin(String subCategory) {
        Factor f = FACTORS.get(subCategory);
        return f == null ? null : f.challengeMin();
    }

    public static String unitOf(String subCategory) {
        Factor f = FACTORS.get(subCategory);
        return f == null ? null : f.unit();
    }

    public static boolean countsForChallenge(Activity a) {
        Factor f = FACTORS.get(a.getActivity());
        if (f == null) return false;
        Double amount = a.getAmount() != null ? a.getAmount() : amountFromDetail(a.getDetail());
        return amount != null && amount >= f.challengeMin();
    }

    private static Double amountFromDetail(String detail) {
        if (detail == null || detail.isBlank()) return null;
        try {
            return Double.parseDouble(detail.trim().split("\\s+")[0]);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static final double HIGH_THRESHOLD = 5.0;

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    public static final int MAX_BACKDATE_DAYS = 30;

    public Activity buildActivity(String userId, ActivityRequest req) {
        Activity activity = new Activity();
        activity.setUserId(userId);
        activity.setDate(resolveDate(req.date()).format(DATE_FMT));
        fill(activity, req);
        activity.setCreatedAt(Instant.now());
        return activity;
    }

    public void applyUpdate(Activity activity, ActivityRequest req) {
        Factor factor = factorOf(req);
        if (!factor.category().equals(activity.getCategory())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Category can't be changed. Delete the activity and log a new one instead.");
        }
        if (req.date() != null) {
            LocalDate current = LocalDate.parse(activity.getDate(), DATE_FMT);
            LocalDate requested = parseIso(req.date());
            if (!requested.equals(current)) {
                activity.setDate(resolveDate(req.date()).format(DATE_FMT));
            }
        }
        fill(activity, req);
        activity.setUpdatedAt(Instant.now());
    }

    private void fill(Activity activity, ActivityRequest req) {
        Factor factor = factorOf(req);
        double co2 = Math.round(factor.co2PerUnit() * req.amount() * 100.0) / 100.0;
        activity.setActivity(req.subCategory());
        activity.setAmount(req.amount());
        activity.setDetail(trimNumber(req.amount()) + " " + factor.unit());
        activity.setCo2(co2);
        activity.setCategory(factor.category());
        activity.setStatus(co2 >= HIGH_THRESHOLD ? "High" : "Low");
    }

    private Factor factorOf(ActivityRequest req) {
        Factor factor = FACTORS.get(req.subCategory());
        if (factor == null) {
            throw bad("Unknown sub-category: " + req.subCategory());
        }
        if (req.category() != null && !factor.category().equals(req.category())) {
            throw bad(req.subCategory() + " does not belong to category " + req.category());
        }
        return factor;
    }

    private LocalDate resolveDate(String iso) {
        LocalDate today = AppTime.today();
        if (iso == null) return today;
        LocalDate date = parseIso(iso);
        if (date.isAfter(today)) {
            throw bad("Date can't be in the future");
        }
        if (date.isBefore(today.minusDays(MAX_BACKDATE_DAYS))) {
            throw bad("You can only log activities from the last " + MAX_BACKDATE_DAYS + " days");
        }
        return date;
    }

    private static LocalDate parseIso(String iso) {
        try {
            return LocalDate.parse(iso);
        } catch (DateTimeParseException e) {
            throw bad("Invalid date: " + iso);
        }
    }

    private static ResponseStatusException bad(String msg) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, msg);
    }

    private static String trimNumber(double value) {
        if (value == Math.floor(value)) {
            return String.valueOf((long) value);
        }
        return String.valueOf(value);
    }
}
