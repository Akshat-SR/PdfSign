package com.pdfsign.backend.service;

import com.pdfsign.backend.config.AppProperties;
import com.pdfsign.backend.dto.signature.FinalizeSignatureRequest;
import com.pdfsign.backend.dto.signature.PublicSigningLinkRequest;
import com.pdfsign.backend.dto.signature.PublicSigningLinkResponse;
import com.pdfsign.backend.dto.signature.SignatureRequest;
import com.pdfsign.backend.dto.signature.SignatureResponse;
import com.pdfsign.backend.exception.BadRequestException;
import com.pdfsign.backend.exception.ResourceNotFoundException;
import com.pdfsign.backend.model.AuditAction;
import com.pdfsign.backend.model.Document;
import com.pdfsign.backend.model.DocumentStatus;
import com.pdfsign.backend.model.PublicSigningToken;
import com.pdfsign.backend.model.Signature;
import com.pdfsign.backend.model.SignatureStatus;
import com.pdfsign.backend.model.User;
import com.pdfsign.backend.repository.PublicSigningTokenRepository;
import com.pdfsign.backend.repository.SignatureRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.file.Path;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SignatureService {

    private final SignatureRepository signatureRepository;
    private final PublicSigningTokenRepository publicSigningTokenRepository;
    private final DocumentService documentService;
    private final UserService userService;
    private final StorageService storageService;
    private final PdfSigningService pdfSigningService;
    private final AuditLogService auditLogService;
    private final MailService mailService;
    private final AppProperties appProperties;

    @Transactional
    public SignatureResponse createSignature(SignatureRequest request, String ownerEmail) {
        Document document = documentService.getOwnedDocument(request.documentId(), ownerEmail);

        Signature signature = new Signature();
        signature.setDocument(document);
        signature.setSignerName(request.signerName());
        signature.setSignerEmail(resolveSignerEmail(request));
        signature.setX(request.x());
        signature.setY(request.y());
        signature.setPageNumber(request.pageNumber());

        if (request.signerId() != null) {
            User signer = userService.getById(request.signerId());
            signature.setSigner(signer);
        }

        Signature saved = signatureRepository.save(signature);
        if (document.getStatus() == DocumentStatus.DRAFT) {
            document.setStatus(DocumentStatus.PENDING_SIGNATURE);
            documentService.save(document);
        }
        auditLogService.log(document, document.getOwner(), AuditAction.SIGNATURE_PLACEHOLDER_CREATED, null,
                "Created signature placeholder for " + saved.getSignerEmail());
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<SignatureResponse> getByDocument(Long docId, String ownerEmail) {
        Document document = documentService.getOwnedDocument(docId, ownerEmail);
        return signatureRepository.findByDocumentOrderByCreatedAtAsc(document).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public SignatureResponse finalizeSignature(FinalizeSignatureRequest request, String signerEmail) {
        Signature signature = signatureRepository.findById(request.signatureId())
                .orElseThrow(() -> new ResourceNotFoundException("Signature not found"));

        Document document = documentService.getOwnedDocument(signature.getDocument().getId(), signature.getDocument().getOwner().getEmail());
        User actingUser = userService.getByEmail(signerEmail);
        boolean ownerSigning = document.getOwner().getEmail().equalsIgnoreCase(signerEmail);
        boolean assignedSigning = signature.getSignerEmail().equalsIgnoreCase(signerEmail);

        if (!ownerSigning && !assignedSigning) {
            throw new BadRequestException("You are not allowed to sign this placeholder");
        }
        if (signature.getStatus() == SignatureStatus.SIGNED) {
            throw new BadRequestException("Signature is already finalized");
        }

        applyFinalization(signature, request.signatureText(), request.signatureImageBase64());
        updateDocumentStatus(document);
        auditLogService.log(document, actingUser, AuditAction.SIGNATURE_FINALIZED, null,
                "Signature finalized by " + actingUser.getEmail());
        return toResponse(signature);
    }

    @Transactional
    public PublicSigningLinkResponse createPublicSigningLink(PublicSigningLinkRequest request, String ownerEmail) {
        Document document = documentService.getOwnedDocument(request.documentId(), ownerEmail);
        Signature signature = signatureRepository.findById(request.signatureId())
                .orElseThrow(() -> new ResourceNotFoundException("Signature not found"));

        if (!signature.getDocument().getId().equals(document.getId())) {
            throw new BadRequestException("Signature does not belong to this document");
        }

        PublicSigningToken token = new PublicSigningToken();
        token.setToken(UUID.randomUUID().toString().replace("-", ""));
        token.setDocument(document);
        token.setSignature(signature);
        token.setRecipientEmail(request.recipientEmail().toLowerCase());
        token.setExpiresAt(Instant.now().plus(appProperties.publicSigning().tokenExpiryHours(), ChronoUnit.HOURS));
        PublicSigningToken saved = publicSigningTokenRepository.save(token);

        String signingUrl = appProperties.publicSigning().baseUrl() + "/public/sign/" + saved.getToken();
        boolean emailSent = mailService.sendSigningLink(saved.getRecipientEmail(), document.getTitle(), signingUrl);
        auditLogService.log(document, document.getOwner(), AuditAction.SIGNATURE_LINK_SHARED, null,
                "Shared signing link with " + saved.getRecipientEmail());

        return new PublicSigningLinkResponse(
                saved.getToken(),
                signingUrl,
                saved.getRecipientEmail(),
                saved.getExpiresAt(),
                emailSent
        );
    }

    @Transactional
    public Signature applyPublicSignature(Signature signature, String signerName, String signatureText, String signatureImageBase64) {
        signature.setSignerName(signerName);
        applyFinalization(signature, signatureText, signatureImageBase64);
        updateDocumentStatus(signature.getDocument());
        auditLogService.log(signature.getDocument(), null, AuditAction.PUBLIC_SIGNATURE_COMPLETED, null,
                "Public signer completed signature for " + signature.getSignerEmail());
        return signature;
    }

    @Transactional(readOnly = true)
    public PublicSigningToken getValidToken(String tokenValue) {
        PublicSigningToken token = publicSigningTokenRepository.findByToken(tokenValue)
                .orElseThrow(() -> new ResourceNotFoundException("Signing link not found"));
        if (token.isUsed()) {
            throw new BadRequestException("Signing link has already been used");
        }
        if (token.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Signing link has expired");
        }
        return token;
    }

    @Transactional
    public void markTokenUsed(PublicSigningToken token) {
        token.setUsed(true);
        publicSigningTokenRepository.save(token);
    }

    private void applyFinalization(Signature signature, String signatureText, String signatureImageBase64) {
        Document document = signature.getDocument();
        Path sourcePath = document.getSignedStoragePath() != null
                ? storageService.resolveSignedPath(document.getSignedStoragePath())
                : Path.of(document.getStoragePath());
        Path targetPath;
        if (document.getSignedStoragePath() == null) {
            targetPath = storageService.copyToSigned(sourcePath);
            document.setSignedStoragePath(targetPath.toString());
            document.setSignedFilename(targetPath.getFileName().toString());
        } else {
            targetPath = storageService.resolveSignedPath(document.getSignedStoragePath());
        }

        signature.setSignatureText(signatureText);
        signature.setSignatureImageBase64(signatureImageBase64);
        pdfSigningService.applySignature(sourcePath, targetPath, signature, buildSignatureLabel(signatureText, signature.getSignerName()));
        signature.setSignedDocumentPath(targetPath.toString());
        signature.setStatus(SignatureStatus.SIGNED);
        signature.setSignedAt(Instant.now());
        signatureRepository.save(signature);
        documentService.save(document);
    }

    private void updateDocumentStatus(Document document) {
        long total = signatureRepository.findByDocumentOrderByCreatedAtAsc(document).size();
        long signed = signatureRepository.countByDocumentAndStatus(document, SignatureStatus.SIGNED);
        if (signed == 0) {
            document.setStatus(DocumentStatus.PENDING_SIGNATURE);
        } else if (signed < total) {
            document.setStatus(DocumentStatus.PARTIALLY_SIGNED);
        } else {
            document.setStatus(DocumentStatus.SIGNED);
        }
        documentService.save(document);
    }

    private String resolveSignerEmail(SignatureRequest request) {
        if (request.signerId() != null) {
            return userService.getById(request.signerId()).getEmail();
        }
        if (request.signerEmail() == null || request.signerEmail().isBlank()) {
            throw new BadRequestException("Provide signerEmail when signerId is not supplied");
        }
        return request.signerEmail().toLowerCase();
    }

    private String buildSignatureLabel(String signatureText, String signerName) {
        String text = (signatureText == null || signatureText.isBlank()) ? signerName : signatureText;
        return "Signed by " + text;
    }

    public SignatureResponse toResponse(Signature signature) {
        return new SignatureResponse(
                signature.getId(),
                signature.getDocument().getId(),
                signature.getSigner() != null ? signature.getSigner().getId() : null,
                signature.getSignerName(),
                signature.getSignerEmail(),
                signature.getX(),
                signature.getY(),
                signature.getPageNumber(),
                signature.getStatus(),
                signature.getDocument().getSignedFilename() != null
                        ? storageService.buildPublicFileUrl("signed", signature.getDocument().getSignedFilename())
                        : null,
                signature.getRejectionReason(),
                signature.getSignedAt(),
                signature.getCreatedAt()
        );
    }
}

