package com.pdfsign.backend.dto.audit;

import com.pdfsign.backend.model.AuditAction;

import java.time.Instant;

public record AuditLogResponse(
        Long id,
        AuditAction action,
        String actorName,
        String actorEmail,
        String ipAddress,
        String details,
        Instant createdAt
) {
}

