package com.pdfsign.backend.dto.signature;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record PublicSigningLinkRequest(
        @NotNull Long documentId,
        @NotNull Long signatureId,
        @Email @NotBlank String recipientEmail
) {
}

