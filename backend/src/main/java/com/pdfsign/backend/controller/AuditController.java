package com.pdfsign.backend.controller;

import com.pdfsign.backend.dto.audit.AuditLogResponse;
import com.pdfsign.backend.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/audit")
@RequiredArgsConstructor
public class AuditController {

    private final AuditLogService auditLogService;

    @GetMapping("/{docId}")
    public List<AuditLogResponse> getAuditHistory(@PathVariable Long docId, Authentication authentication) {
        return auditLogService.getAuditHistory(docId, authentication.getName());
    }
}

