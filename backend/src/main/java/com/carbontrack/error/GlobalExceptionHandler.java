package com.carbontrack.error;

import jakarta.validation.ConstraintViolation;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Set<String> CONSTRAINT_PARAMS = Set.of("min", "max");

    public record ErrorBody(int status, String error, String code, String message, Map<String, Object> params) {}

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ErrorBody> handleApi(ApiException e) {
        return of(e);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorBody> handleStatus(ResponseStatusException e) {
        return body(e.getStatusCode(), null, e.getReason(), Map.of());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorBody> handleValidation(MethodArgumentNotValidException e) {
        FieldError fe = e.getBindingResult().getFieldError();
        if (fe == null) return of(ApiError.INVALID_REQUEST.ex());
        ApiError known = lookup(fe.getDefaultMessage());
        if (known == null) return of(ApiError.VALIDATION_FAILED.ex("field", fe.getField()));

        Map<String, Object> params = new LinkedHashMap<>();
        if (fe.contains(ConstraintViolation.class)) {
            ConstraintViolation<?> violation = fe.unwrap(ConstraintViolation.class);
            violation.getConstraintDescriptor().getAttributes().forEach((k, v) -> {
                if (CONSTRAINT_PARAMS.contains(k)) params.put(k, v);
            });
        }
        return of(new ApiException(known, params));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorBody> handleUnreadable(HttpMessageNotReadableException e) {
        return of(ApiError.INVALID_REQUEST.ex());
    }

    private static ApiError lookup(String code) {
        if (code == null) return null;
        try {
            return ApiError.valueOf(code);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    private static ResponseEntity<ErrorBody> of(ApiException e) {
        return body(e.getStatusCode(), e.error().name(), e.getReason(), e.params());
    }

    private static ResponseEntity<ErrorBody> body(HttpStatusCode status, String code, String message,
                                                  Map<String, Object> params) {
        HttpStatus resolved = HttpStatus.resolve(status.value());
        String reason = resolved != null ? resolved.getReasonPhrase() : String.valueOf(status.value());
        return ResponseEntity.status(status)
                .body(new ErrorBody(status.value(), reason, code, message != null ? message : reason, params));
    }
}
