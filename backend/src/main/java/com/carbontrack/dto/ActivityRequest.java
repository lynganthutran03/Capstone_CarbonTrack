package com.carbontrack.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;

public record ActivityRequest(
        @NotBlank String category,
        @NotBlank String subCategory,
        @Positive double amount,
        @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}", message = "INVALID_DATE") String date
) {}
