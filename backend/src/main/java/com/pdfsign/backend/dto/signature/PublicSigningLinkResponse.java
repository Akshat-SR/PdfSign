package com.pdfsign.backend.dto.signature;

import java.time.Instant;

public record PublicSigningLinkResponse(
        String token,
        String signingUrl,
        String recipientEmail,
        Instant expiresAt,
        boolean emailSent
) {
}

