package com.pdfsign.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public record AppProperties(
        Jwt jwt,
        Storage storage,
        PublicSigning publicSigning,
        Mail mail
) {
    public record Jwt(String secret, long expirationMillis) {
    }

    public record Storage(String uploadDir, String signedDir, String baseUrl) {
    }

    public record PublicSigning(String baseUrl, long tokenExpiryHours) {
    }

    public record Mail(String fromAddress, boolean enabled) {
    }
}

