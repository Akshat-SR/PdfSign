package com.pdfsign.backend.repository;

import com.pdfsign.backend.model.PublicSigningToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PublicSigningTokenRepository extends JpaRepository<PublicSigningToken, Long> {
    Optional<PublicSigningToken> findByToken(String token);
}

