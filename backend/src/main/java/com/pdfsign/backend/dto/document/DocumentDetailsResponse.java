package com.pdfsign.backend.dto.document;

import com.pdfsign.backend.model.DocumentStatus;

import java.time.Instant;

public record DocumentDetailsResponse(
        Long id,
        String title,
        String originalFilename,
        String storagePath,
        String signedStoragePath,
        String previewUrl,
        String signedPreviewUrl,
        long fileSize,
        DocumentStatus status,
        String ownerName,
        String ownerEmail,
        Instant createdAt,
        Instant updatedAt
) {
}

