package com.carbontrack.error;

import org.springframework.http.HttpStatus;

import java.util.LinkedHashMap;
import java.util.Map;

public enum ApiError {
    INVALID_REQUEST(HttpStatus.BAD_REQUEST, "The request is invalid"),
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "Invalid value for {field}"),
    NAME_TOO_LONG(HttpStatus.BAD_REQUEST, "Name must be at most {max} characters"),
    PASSWORD_TOO_SHORT(HttpStatus.BAD_REQUEST, "Password must be at least {min} characters"),
    GOAL_OUT_OF_RANGE(HttpStatus.BAD_REQUEST, "Yearly goal must be between 100 and 100,000 kg"),
    RATE_LIMITED(HttpStatus.TOO_MANY_REQUESTS, "Too many requests. Please try again in {seconds} seconds"),

    WRONG_CREDENTIALS(HttpStatus.UNAUTHORIZED, "Incorrect email or password"),
    TOO_MANY_LOGIN_ATTEMPTS(HttpStatus.TOO_MANY_REQUESTS, "Too many failed attempts. Try again in {minutes} minutes"),
    EMAIL_TAKEN(HttpStatus.CONFLICT, "This email is already registered"),
    DUPLICATE_EMAIL_ACCOUNTS(HttpStatus.CONFLICT, "Several accounts share this email. Please contact an admin"),
    SESSION_INVALID(HttpStatus.UNAUTHORIZED, "Your session is no longer valid. Please sign in again"),
    GOOGLE_NOT_CONFIGURED(HttpStatus.SERVICE_UNAVAILABLE, "Google sign-in is not configured"),
    GOOGLE_TOKEN_INVALID(HttpStatus.UNAUTHORIZED, "Google sign-in failed. Please try again"),
    RESET_LINK_INVALID(HttpStatus.BAD_REQUEST, "This reset link is invalid or has expired. Please request a new one"),
    WRONG_CURRENT_PASSWORD(HttpStatus.BAD_REQUEST, "Current password is incorrect"),
    INVALID_AVATAR_URL(HttpStatus.BAD_REQUEST, "Invalid avatar image"),
    UPLOAD_NOT_CONFIGURED(HttpStatus.SERVICE_UNAVAILABLE, "Image upload is not configured"),

    USER_NOT_FOUND(HttpStatus.NOT_FOUND, "User not found"),
    INVALID_ROLE(HttpStatus.BAD_REQUEST, "Invalid role"),
    CANNOT_CHANGE_OWN_ROLE(HttpStatus.BAD_REQUEST, "You can't change your own role"),
    CANNOT_DELETE_SELF(HttpStatus.BAD_REQUEST, "You can't delete your own account"),

    ACTIVITY_NOT_FOUND(HttpStatus.NOT_FOUND, "Activity not found"),
    NOT_YOUR_ACTIVITY(HttpStatus.FORBIDDEN, "This activity belongs to another user"),
    UNKNOWN_SUBCATEGORY(HttpStatus.BAD_REQUEST, "Unknown activity type: {value}"),
    CATEGORY_MISMATCH(HttpStatus.BAD_REQUEST, "{subCategory} does not belong to {category}"),
    CATEGORY_LOCKED(HttpStatus.BAD_REQUEST, "Category can't be changed. Delete the activity and log a new one"),
    INVALID_DATE(HttpStatus.BAD_REQUEST, "Invalid date"),
    DATE_IN_FUTURE(HttpStatus.BAD_REQUEST, "Date can't be in the future"),
    DATE_TOO_OLD(HttpStatus.BAD_REQUEST, "You can only log activities from the last {days} days"),

    CHALLENGE_NOT_FOUND(HttpStatus.NOT_FOUND, "Challenge not found"),
    INVALID_MATCH_TYPE(HttpStatus.BAD_REQUEST, "Match type must be SUBCATEGORY or CATEGORY"),
    UNKNOWN_MATCH_VALUE(HttpStatus.BAD_REQUEST, "Unknown match value: {value}"),
    RECOMMENDATION_NOT_FOUND(HttpStatus.NOT_FOUND, "Recommendation not found"),
    RECOMMENDATION_NOT_TRACKABLE(HttpStatus.BAD_REQUEST, "This recommendation can't be tracked as a challenge"),

    POST_NOT_FOUND(HttpStatus.NOT_FOUND, "Post not found"),
    POST_EMPTY(HttpStatus.BAD_REQUEST, "Post can't be empty"),
    POST_TOO_LONG(HttpStatus.BAD_REQUEST, "Post is too long (max {max} characters)"),
    TOO_MANY_IMAGES(HttpStatus.BAD_REQUEST, "Maximum {max} images per post"),
    INVALID_IMAGE_URL(HttpStatus.BAD_REQUEST, "Invalid image"),
    CANNOT_DELETE_POST(HttpStatus.FORBIDDEN, "You can only delete your own posts"),
    CANNOT_SHARE_OWN_POST(HttpStatus.BAD_REQUEST, "You can't share your own post"),
    COMMENT_NOT_FOUND(HttpStatus.NOT_FOUND, "Comment not found"),
    COMMENT_EMPTY(HttpStatus.BAD_REQUEST, "Comment can't be empty"),
    COMMENT_WRONG_POST(HttpStatus.BAD_REQUEST, "Comment does not belong to this post"),
    CANNOT_DELETE_COMMENT(HttpStatus.FORBIDDEN, "You can't delete this comment"),
    CANNOT_MUTE_SELF(HttpStatus.BAD_REQUEST, "You can't hide yourself");

    private final HttpStatus status;
    private final String template;

    ApiError(HttpStatus status, String template) {
        this.status = status;
        this.template = template;
    }

    public HttpStatus status() {
        return status;
    }

    public ApiException ex(Object... keyValues) {
        Map<String, Object> params = new LinkedHashMap<>();
        for (int i = 0; i + 1 < keyValues.length; i += 2) {
            params.put(String.valueOf(keyValues[i]), keyValues[i + 1]);
        }
        return new ApiException(this, params);
    }

    public String format(Map<String, Object> params) {
        String out = template;
        for (var e : params.entrySet()) {
            out = out.replace("{" + e.getKey() + "}", String.valueOf(e.getValue()));
        }
        return out;
    }
}
