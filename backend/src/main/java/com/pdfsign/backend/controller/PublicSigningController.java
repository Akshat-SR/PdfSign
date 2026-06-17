package com.pdfsign.backend.controller;

import com.pdfsign.backend.dto.signature.FinalizePublicSignatureRequest;
import com.pdfsign.backend.dto.signature.PublicSigningSessionResponse;
import com.pdfsign.backend.dto.signature.SignatureResponse;
import com.pdfsign.backend.service.PublicSigningService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/signing")
@RequiredArgsConstructor
public class PublicSigningController {

    private final PublicSigningService publicSigningService;

    @GetMapping("/{token}")
    public PublicSigningSessionResponse getSession(@PathVariable String token) {
        return publicSigningService.getSession(token);
    }

    @PostMapping("/{token}/sign")
    public SignatureResponse signViaPublicLink(@PathVariable String token,
                                               @Valid @RequestBody FinalizePublicSignatureRequest request) {
        return publicSigningService.signViaPublicLink(token, request);
    }
}

