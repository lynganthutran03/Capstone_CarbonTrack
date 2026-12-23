package com.carbontrack.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "challenges")
public class Challenge implements HasId {

    @Id
    private String id;

    private String title;
    private String description;
    private int points;

    private String matchType;
    private String matchValue;
    private int target;

    private boolean active;

    private Double minAmount;

    public Challenge(String id, String title, String description, int points,
                     String matchType, String matchValue, int target, boolean active) {
        this(id, title, description, points, matchType, matchValue, target, active, null);
    }
}
