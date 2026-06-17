package com.pdfsign.backend.service;

import com.pdfsign.backend.dto.signature.FinalizePublicSignatureRequest;
import com.pdfsign.backend.dto.signature.PublicSigningSessionResponse;
import com.pdfsign.backend.dto.signature.SignatureResponse;
import com.pdfsign.backend.model.PublicSigningToken;
import com.pdfsign.backend.model.Signature;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PublicSigningService {

    private final SignatureService signatureService;
    private final StorageService storageService;

    @Transactional(readOnly = true)
    public PublicSigningSessionResponse getSession(String tokenValue) {
        PublicSigningToken token = signatureService.getValidToken(tokenValue);
        var signature = token.getSignature();
        return new PublicSigningSessionResponse(
                token.getToken(),
                token.getDocument().getId(),
                signature.getId(),
                token.getDocument().getTitle(),
                storageService.buildPublicFileUrl("upload", token.getDocument().getStoredFilename()),
                token.getRecipientEmail(),
                signature.getSignerName(),
                signature.getX(),
                signature.getY(),
                signature.getPageNumber(),
                token.getExpiresAt()
        );
    }

    @Transactional
    public SignatureResponse signViaPublicLink(String tokenValue, FinalizePublicSignatureRequest request) {
        PublicSigningToken token = signatureService.getValidToken(tokenValue);
        if (!token.getSignature().getId().equals(request.signatureId())) {
            throw new com.pdfsign.backend.exception.BadRequestException("Signature does not match this signing link");
        }
        Signature signature = token.getSignature();
        signatureService.applyPublicSignature(signature, request.signerName(), request.signatureText(), request.signatureImageBase64());
        signatureService.markTokenUsed(token);
        return signatureService.toResponse(signature);
    }
}
