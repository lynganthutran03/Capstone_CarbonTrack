package com.carbontrack.controller;

import com.carbontrack.dto.ActivityRequest;
import com.carbontrack.model.Activity;
import com.carbontrack.service.ActivityService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/activities")
public class ActivityController {

    private final ActivityService service;

    public ActivityController(ActivityService service) {
        this.service = service;
    }

    @GetMapping
    public List<Activity> getMine(@AuthenticationPrincipal String userId) {
        return service.getByUserId(userId);
    }

    @PostMapping
    public Activity log(@AuthenticationPrincipal String userId,
                        @Valid @RequestBody ActivityRequest request) {
        return service.log(userId, request);
    }

    @PutMapping("/{id}")
    public Activity update(@AuthenticationPrincipal String userId,
                           @PathVariable String id,
                           @Valid @RequestBody ActivityRequest request) {
        return service.update(userId, id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal String userId,
                                       @PathVariable String id) {
        service.delete(userId, id);
        return ResponseEntity.noContent().build();
    }
}
