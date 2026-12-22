package com.carbontrack.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "users")
public class User implements HasId {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    private String password;

    private String googleId;

    private String role;

    private int points;

    private int tokenVersion;

    private String avatarUrl;

    private Instant createdAt;

    private Instant lastActiveAt;

    private Double yearlyGoalKg;

    public static final double DEFAULT_YEARLY_GOAL_KG = 1800;

    public double effectiveYearlyGoalKg() {
        return yearlyGoalKg != null ? yearlyGoalKg : DEFAULT_YEARLY_GOAL_KG;
    }

    private List<String> mutedUserIds = new ArrayList<>();
}
