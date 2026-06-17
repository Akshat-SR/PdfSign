package com.pdfsign.backend.service;

import com.pdfsign.backend.config.AppProperties;
import com.pdfsign.backend.exception.BadRequestException;
import com.pdfsign.backend.exception.ResourceNotFoundException;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class StorageService {

    private final AppProperties appProperties;

    @PostConstruct
    void init() throws IOException {
        Files.createDirectories(getUploadDirectory());
        Files.createDirectories(getSignedDirectory());
    }

    public StoredFile storeOriginal(MultipartFile file) {
        validatePdf(file);
        return store(file, getUploadDirectory());
    }

    public Path copyToSigned(Path sourcePath) {
        try {
            String filename = UUID.randomUUID() + "-signed.pdf";
            Path target = getSignedDirectory().resolve(filename);
            Files.copy(sourcePath, target, StandardCopyOption.REPLACE_EXISTING);
            return target;
        } catch (IOException ex) {
            throw new BadRequestException("Could not create signed document copy");
        }
    }

    public Resource loadAsResource(String type, String filename) {
        Path directory = switch (type) {
            case "upload" -> getUploadDirectory();
            case "signed" -> getSignedDirectory();
            default -> throw new ResourceNotFoundException("Unknown file type");
        };
        Path filePath = directory.resolve(filename).normalize();
        if (!Files.exists(filePath)) {
            throw new ResourceNotFoundException("File not found");
        }
        return new FileSystemResource(filePath);
    }

    public Path resolveSignedPath(String absolutePath) {
        return Paths.get(absolutePath);
    }

    public String buildPublicFileUrl(String type, String filename) {
        return appProperties.storage().baseUrl() + "/files/" + type + "/" + filename;
    }

    public String filenameFromPath(String path) {
        return Paths.get(path).getFileName().toString();
    }

    private StoredFile store(MultipartFile file, Path directory) {
        try {
            String sanitized = file.getOriginalFilename() == null ? "document.pdf" : file.getOriginalFilename().replaceAll("[^a-zA-Z0-9._-]", "_");
            String filename = UUID.randomUUID() + "-" + sanitized;
            Path target = directory.resolve(filename);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return new StoredFile(filename, target.toAbsolutePath().toString(), file.getSize());
        } catch (IOException ex) {
            throw new BadRequestException("Failed to store PDF");
        }
    }

    private void validatePdf(MultipartFile file) {
        String originalFilename = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase();
        if (file.isEmpty() || !originalFilename.endsWith(".pdf")) {
            throw new BadRequestException("Only PDF uploads are supported");
        }
    }

    private Path getUploadDirectory() {
        return Paths.get(appProperties.storage().uploadDir()).toAbsolutePath().normalize();
    }

    private Path getSignedDirectory() {
        return Paths.get(appProperties.storage().signedDir()).toAbsolutePath().normalize();
    }

    public record StoredFile(String filename, String absolutePath, long size) {
    }
}

