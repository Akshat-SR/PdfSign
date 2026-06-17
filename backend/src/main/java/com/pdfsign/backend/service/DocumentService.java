package com.pdfsign.backend.service;

import com.pdfsign.backend.dto.document.DocumentDetailsResponse;
import com.pdfsign.backend.dto.document.DocumentSummaryResponse;
import com.pdfsign.backend.exception.AccessDeniedException;
import com.pdfsign.backend.exception.ResourceNotFoundException;
import com.pdfsign.backend.model.AuditAction;
import com.pdfsign.backend.model.Document;
import com.pdfsign.backend.model.DocumentStatus;
import com.pdfsign.backend.model.User;
import com.pdfsign.backend.repository.DocumentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final UserService userService;
    private final StorageService storageService;
    private final AuditLogService auditLogService;

    @Transactional
    public DocumentDetailsResponse upload(MultipartFile file, String title, String ownerEmail) {
        User owner = userService.getByEmail(ownerEmail);
        StorageService.StoredFile stored = storageService.storeOriginal(file);

        Document document = new Document();
        document.setTitle(title);
        document.setOriginalFilename(file.getOriginalFilename());
        document.setStoredFilename(stored.filename());
        document.setStoragePath(stored.absolutePath());
        document.setFileSize(stored.size());
        document.setStatus(DocumentStatus.DRAFT);
        document.setOwner(owner);

        Document saved = documentRepository.save(document);
        auditLogService.log(saved, owner, AuditAction.DOCUMENT_UPLOAD, null, "Uploaded document " + saved.getTitle());
        return toDetailsResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<DocumentSummaryResponse> listForUser(String ownerEmail) {
        User owner = userService.getByEmail(ownerEmail);
        return documentRepository.findByOwnerOrderByCreatedAtDesc(owner).stream()
                .map(this::toSummaryResponse)
                .toList();
    }

    @Transactional
    public DocumentDetailsResponse getById(Long id, String ownerEmail) {
        Document document = getOwnedDocument(id, ownerEmail);
        auditLogService.log(document, document.getOwner(), AuditAction.DOCUMENT_VIEW, null, "Viewed document details");
        return toDetailsResponse(document);
    }

    @Transactional(readOnly = true)
    public Document getOwnedDocument(Long id, String ownerEmail) {
        Document document = documentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        if (!document.getOwner().getEmail().equalsIgnoreCase(ownerEmail)) {
            throw new AccessDeniedException("You do not have access to this document");
        }
        return document;
    }

    @Transactional
    public Document save(Document document) {
        return documentRepository.save(document);
    }

    public DocumentDetailsResponse toDetailsResponse(Document document) {
        return new DocumentDetailsResponse(
                document.getId(),
                document.getTitle(),
                document.getOriginalFilename(),
                document.getStoragePath(),
                document.getSignedStoragePath(),
                storageService.buildPublicFileUrl("upload", document.getStoredFilename()),
                document.getSignedFilename() != null ? storageService.buildPublicFileUrl("signed", document.getSignedFilename()) : null,
                document.getFileSize(),
                document.getStatus(),
                document.getOwner().getName(),
                document.getOwner().getEmail(),
                document.getCreatedAt(),
                document.getUpdatedAt()
        );
    }

    private DocumentSummaryResponse toSummaryResponse(Document document) {
        return new DocumentSummaryResponse(
                document.getId(),
                document.getTitle(),
                document.getOriginalFilename(),
                document.getStatus(),
                storageService.buildPublicFileUrl("upload", document.getStoredFilename()),
                document.getSignedFilename() != null ? storageService.buildPublicFileUrl("signed", document.getSignedFilename()) : null,
                document.getCreatedAt()
        );
    }
}

