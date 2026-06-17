package com.pdfsign.backend.dto.signature;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record SignatureRequest(
        @NotNull Long documentId,
        Long signerId,
        @Email String signerEmail,
        @NotBlank String signerName,
        @PositiveOrZero float x,
        @PositiveOrZero float y,
        @PositiveOrZero int pageNumber
) {
}

