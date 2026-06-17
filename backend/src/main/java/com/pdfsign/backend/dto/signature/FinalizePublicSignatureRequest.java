package com.pdfsign.backend.dto.signature;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record FinalizePublicSignatureRequest(
        @NotNull Long signatureId,
        @NotBlank String signerName,
        String signatureText,
        String signatureImageBase64
) {
}

