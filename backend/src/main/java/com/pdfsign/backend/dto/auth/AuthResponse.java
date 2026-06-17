package com.pdfsign.backend.dto.auth;

import com.pdfsign.backend.model.Role;

public record AuthResponse(
        String token,
        Long userId,
        String name,
        String email,
        Role role
) {
}

