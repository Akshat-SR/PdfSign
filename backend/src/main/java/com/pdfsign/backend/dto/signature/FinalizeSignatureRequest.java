package com.pdfsign.backend.dto.signature;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record FinalizeSignatureRequest(
        @NotNull Long signatureId,
        @NotBlank String signatureText,
        String signatureImageBase64
) {
}

