package com.carbontrack.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public class ChallengeDtos {

    public record ChallengeView(
            String id,
            String title,
            String description,
            int points,
            int target,
            boolean joined,
            int progress,
            String status,
            String matchType,
            String matchValue,
            Double minAmount,
            String minUnit
    ) {}

    public record AdminChallengeView(
            String id,
            String title,
            String description,
            int points,
            String matchType,
            String matchValue,
            int target,
            boolean active,
            int participants,
            int completed,
            Double minAmount,
            String minUnit,
            boolean customMin
    ) {}

    public record Participant(
            String userId,
            String name,
            String avatarUrl,
            String joinedDate,
            int progress,
            int target,
            String status
    ) {}

    public record CreateChallengeRequest(
            @NotBlank String title,
            @NotBlank String description,
            @Min(1) int points,
            @NotBlank String matchType,
            @NotBlank String matchValue,
            @Min(1) int target,
            @DecimalMin(value = "0", inclusive = false) Double minAmount
    ) {}
}
