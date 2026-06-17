package com.pdfsign.backend.controller;

import com.pdfsign.backend.dto.signature.FinalizeSignatureRequest;
import com.pdfsign.backend.dto.signature.PublicSigningLinkRequest;
import com.pdfsign.backend.dto.signature.PublicSigningLinkResponse;
import com.pdfsign.backend.dto.signature.SignatureRequest;
import com.pdfsign.backend.dto.signature.SignatureResponse;
import com.pdfsign.backend.service.SignatureService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/signatures")
@RequiredArgsConstructor
public class SignatureController {

    private final SignatureService signatureService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SignatureResponse saveSignature(@Valid @RequestBody SignatureRequest request, Authentication authentication) {
        return signatureService.createSignature(request, authentication.getName());
    }

    @GetMapping("/{docId}")
    public List<SignatureResponse> getByDocument(@PathVariable Long docId, Authentication authentication) {
        return signatureService.getByDocument(docId, authentication.getName());
    }

    @PostMapping("/finalize")
    public SignatureResponse finalizeSignature(@Valid @RequestBody FinalizeSignatureRequest request,
                                               Authentication authentication) {
        return signatureService.finalizeSignature(request, authentication.getName());
    }

    @PostMapping("/share")
    public PublicSigningLinkResponse createPublicSigningLink(@Valid @RequestBody PublicSigningLinkRequest request,
                                                             Authentication authentication) {
        return signatureService.createPublicSigningLink(request, authentication.getName());
    }
}

