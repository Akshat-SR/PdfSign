package com.pdfsign.backend.service;

import com.pdfsign.backend.dto.audit.AuditLogResponse;
import com.pdfsign.backend.exception.AccessDeniedException;
import com.pdfsign.backend.exception.ResourceNotFoundException;
import com.pdfsign.backend.model.AuditAction;
import com.pdfsign.backend.model.AuditLog;
import com.pdfsign.backend.model.Document;
import com.pdfsign.backend.model.User;
import com.pdfsign.backend.repository.AuditLogRepository;
import com.pdfsign.backend.repository.DocumentRepository;
import com.pdfsign.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final DocumentRepository documentRepository;
    private final UserRepository userRepository;

    @Transactional
    public void log(Document document, User actor, AuditAction action, String ipAddress, String details) {
        AuditLog log = new AuditLog();
        log.setDocument(document);
        log.setActor(actor);
        log.setAction(action);
        log.setIpAddress(ipAddress);
        log.setDetails(details);
        auditLogRepository.save(log);
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> getAuditHistory(Long documentId, String ownerEmail) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        User owner = userRepository.findByEmailIgnoreCase(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!document.getOwner().getId().equals(owner.getId())) {
            throw new AccessDeniedException("You are not allowed to view this audit history");
        }

        return auditLogRepository.findByDocumentOrderByCreatedAtAsc(document).stream()
                .map(log -> new AuditLogResponse(
                        log.getId(),
                        log.getAction(),
                        log.getActor() != null ? log.getActor().getName() : "Public Signer",
                        log.getActor() != null ? log.getActor().getEmail() : null,
                        log.getIpAddress(),
                        log.getDetails(),
                        log.getCreatedAt()
                ))
                .toList();
    }
}
