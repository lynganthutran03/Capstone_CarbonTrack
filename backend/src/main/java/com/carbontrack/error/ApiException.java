package com.carbontrack.error;

import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

public class ApiException extends ResponseStatusException {

    private final ApiError error;
    private final Map<String, Object> params;

    public ApiException(ApiError error, Map<String, Object> params) {
        super(error.status(), error.format(params));
        this.error = error;
        this.params = Map.copyOf(params);
    }

    public ApiError error() {
        return error;
    }

    public Map<String, Object> params() {
        return params;
    }
}
