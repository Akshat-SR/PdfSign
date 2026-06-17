package com.pdfsign.backend.dto.signature;

import java.time.Instant;

public record PublicSigningSessionResponse(
        String token,
        Long documentId,
        Long signatureId,
        String documentTitle,
        String documentPreviewUrl,
        String recipientEmail,
        String signerName,
        float signatureX,
        float signatureY,
        int signaturePageNumber,
        Instant expiresAt
) {
}

