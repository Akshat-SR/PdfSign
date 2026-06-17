package com.pdfsign.backend.controller;

import com.pdfsign.backend.dto.document.DocumentDetailsResponse;
import com.pdfsign.backend.dto.document.DocumentSummaryResponse;
import com.pdfsign.backend.service.DocumentService;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/docs")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService documentService;

    @PostMapping("/upload")
    @ResponseStatus(HttpStatus.CREATED)
    public DocumentDetailsResponse upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam("title") @NotBlank String title,
            Authentication authentication
    ) {
        return documentService.upload(file, title, authentication.getName());
    }

    @GetMapping
    public List<DocumentSummaryResponse> list(Authentication authentication) {
        return documentService.listForUser(authentication.getName());
    }

    @GetMapping("/{id}")
    public DocumentDetailsResponse getById(@PathVariable Long id, Authentication authentication) {
        return documentService.getById(id, authentication.getName());
    }
}

