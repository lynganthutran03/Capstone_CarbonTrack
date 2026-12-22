package com.carbontrack.model;

import java.time.Instant;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "activities")
public class Activity implements HasId {

    @Id
    private String id;

    @Indexed
    private String userId;
    private String date;
    private String activity;
    private String detail;
    private Double amount;
    private double co2;
    private String category;
    private String status;
    private Instant createdAt;
    private Instant updatedAt;
}
