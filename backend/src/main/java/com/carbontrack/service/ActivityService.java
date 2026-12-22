package com.carbontrack.service;

import com.carbontrack.dto.ActivityRequest;
import com.carbontrack.model.Activity;
import com.carbontrack.repository.ActivityRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

@Service
public class ActivityService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final ActivityRepository repository;
    private final EmissionService emissionService;

    public ActivityService(ActivityRepository repository, EmissionService emissionService) {
        this.repository = repository;
        this.emissionService = emissionService;
    }

    public List<Activity> getByUserId(String userId) {
        List<Activity> list = new ArrayList<>(repository.findByUserId(userId));
        Collections.reverse(list);
        return list.stream()
                .sorted(Comparator.comparing((Activity a) -> LocalDate.parse(a.getDate(), DATE_FMT))
                        .thenComparing(Activity::getCreatedAt, Comparator.nullsFirst(Comparator.naturalOrder()))
                        .reversed())
                .toList();
    }

    public Activity log(String userId, ActivityRequest req) {
        Activity activity = emissionService.buildActivity(userId, req);
        return repository.save(activity);
    }

    public Activity update(String userId, String id, ActivityRequest req) {
        Activity activity = findOwned(userId, id);
        emissionService.applyUpdate(activity, req);
        return repository.save(activity);
    }

    public void delete(String userId, String id) {
        findOwned(userId, id);
        repository.deleteById(id);
    }

    private Activity findOwned(String userId, String id) {
        Activity activity = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Activity not found"));
        if (!userId.equals(activity.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your activity");
        }
        return activity;
    }
}
