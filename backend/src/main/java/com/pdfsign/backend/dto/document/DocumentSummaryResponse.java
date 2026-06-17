package com.pdfsign.backend.dto.document;

import com.pdfsign.backend.model.DocumentStatus;

import java.time.Instant;

public record DocumentSummaryResponse(
        Long id,
        String title,
        String originalFilename,
        DocumentStatus status,
        String previewUrl,
        String signedPreviewUrl,
        Instant createdAt
) {
}

