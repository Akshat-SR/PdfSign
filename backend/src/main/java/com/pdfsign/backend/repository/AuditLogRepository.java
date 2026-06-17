package com.pdfsign.backend.repository;

import com.pdfsign.backend.model.AuditLog;
import com.pdfsign.backend.model.Document;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findByDocumentOrderByCreatedAtAsc(Document document);
}

