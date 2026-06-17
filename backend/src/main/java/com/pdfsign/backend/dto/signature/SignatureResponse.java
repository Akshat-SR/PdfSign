package com.pdfsign.backend.dto.signature;

import com.pdfsign.backend.model.SignatureStatus;

import java.time.Instant;

public record SignatureResponse(
        Long id,
        Long documentId,
        Long signerId,
        String signerName,
        String signerEmail,
        float x,
        float y,
        int pageNumber,
        SignatureStatus status,
        String signedPreviewUrl,
        String rejectionReason,
        Instant signedAt,
        Instant createdAt
) {
}

