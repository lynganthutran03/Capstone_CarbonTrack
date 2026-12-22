package com.carbontrack.error;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void returnsCodeMessageAndParams() {
        var res = handler.handleApi(ApiError.DATE_TOO_OLD.ex("days", 30));
        var body = res.getBody();

        assertEquals(HttpStatus.BAD_REQUEST, res.getStatusCode());
        assertNotNull(body);
        assertEquals("DATE_TOO_OLD", body.code());
        assertEquals("You can only log activities from the last 30 days", body.message());
        assertEquals(Map.of("days", 30), body.params());
        assertEquals("Bad Request", body.error());
    }

    @Test
    void plainStatusExceptionsKeepTheirReason() {
        var res = handler.handleStatus(new ResponseStatusException(HttpStatus.NOT_FOUND, "Gone"));
        var body = res.getBody();

        assertEquals(404, body.status());
        assertNull(body.code());
        assertEquals("Gone", body.message());
    }

    @Test
    void apiExceptionIsAResponseStatusException() {
        ResponseStatusException e = ApiError.WRONG_CREDENTIALS.ex();
        assertEquals(HttpStatus.UNAUTHORIZED, e.getStatusCode());
    }
}
