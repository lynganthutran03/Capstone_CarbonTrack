package com.carbontrack.service;

import com.carbontrack.error.ApiError;
import com.carbontrack.dto.CommunityDtos.UploadSignature;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

@Service
public class UploadService {

    public enum Kind {
        POST("carbontrack/community", "c_limit,h_1200,w_1200"),
        AVATAR("carbontrack/avatars", "c_fill,g_face,h_256,w_256");

        final String folder;
        final String transformation;

        Kind(String folder, String transformation) {
            this.folder = folder;
            this.transformation = transformation;
        }
    }

    public static final String ALLOWED_FORMATS = "jpg,png,webp";
    public static final long MAX_BYTES = 5L * 1024 * 1024;

    private final String cloudName;
    private final String apiKey;
    private final String apiSecret;

    public UploadService(@Value("${cloudinary.cloud-name:}") String cloudName,
                         @Value("${cloudinary.api-key:}") String apiKey,
                         @Value("${cloudinary.api-secret:}") String apiSecret) {
        this.cloudName = cloudName;
        this.apiKey = apiKey;
        this.apiSecret = apiSecret;
    }

    public UploadSignature sign(Kind kind) {
        if (cloudName.isBlank() || apiKey.isBlank() || apiSecret.isBlank()) {
            throw ApiError.UPLOAD_NOT_CONFIGURED.ex();
        }
        long timestamp = System.currentTimeMillis() / 1000;
        String toSign = "allowed_formats=" + ALLOWED_FORMATS
                + "&folder=" + kind.folder
                + "&timestamp=" + timestamp
                + "&transformation=" + kind.transformation;
        return new UploadSignature(cloudName, apiKey, timestamp, sha1Hex(toSign + apiSecret),
                kind.folder, ALLOWED_FORMATS, kind.transformation, MAX_BYTES);
    }

    public boolean isOwnImage(String url, Kind kind) {
        return url != null
                && !cloudName.isBlank()
                && url.startsWith("https://res.cloudinary.com/" + cloudName + "/image/upload/")
                && url.contains("/" + kind.folder + "/");
    }

    private static String sha1Hex(String s) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-1").digest(s.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
