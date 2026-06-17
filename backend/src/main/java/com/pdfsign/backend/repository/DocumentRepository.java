package com.pdfsign.backend.repository;

import com.pdfsign.backend.model.Document;
import com.pdfsign.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByOwnerOrderByCreatedAtDesc(User owner);
}

