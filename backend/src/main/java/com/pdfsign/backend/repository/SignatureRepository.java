package com.pdfsign.backend.repository;

import com.pdfsign.backend.model.Document;
import com.pdfsign.backend.model.Signature;
import com.pdfsign.backend.model.SignatureStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SignatureRepository extends JpaRepository<Signature, Long> {
    List<Signature> findByDocumentOrderByCreatedAtAsc(Document document);
    long countByDocumentAndStatus(Document document, SignatureStatus status);
}

