package com.carbontrack.config;

import java.time.LocalDate;
import java.time.ZoneId;

public final class AppTime {

    public static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private AppTime() {}

    public static LocalDate today() {
        return LocalDate.now(ZONE);
    }
}
