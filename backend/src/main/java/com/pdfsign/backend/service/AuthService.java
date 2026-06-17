package com.pdfsign.backend.service;

import com.pdfsign.backend.dto.auth.AuthResponse;
import com.pdfsign.backend.dto.auth.LoginRequest;
import com.pdfsign.backend.dto.auth.RegisterRequest;
import com.pdfsign.backend.exception.BadRequestException;
import com.pdfsign.backend.model.AuditAction;
import com.pdfsign.backend.model.User;
import com.pdfsign.backend.repository.UserRepository;
import com.pdfsign.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final AuditLogService auditLogService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new BadRequestException("Email is already in use");
        }

        User user = new User();
        user.setName(request.name());
        user.setEmail(request.email().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        User savedUser = userRepository.save(user);

        auditLogService.log(null, savedUser, AuditAction.REGISTER, null, "New user registered");
        return buildAuthResponse(savedUser);
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );

        User user = userRepository.findByEmailIgnoreCase(request.email())
                .orElseThrow(() -> new BadRequestException("Invalid credentials"));
        auditLogService.log(null, user, AuditAction.LOGIN, null, "User logged in");
        return buildAuthResponse(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        String token = jwtService.generateToken(
                new org.springframework.security.core.userdetails.User(
                        user.getEmail(),
                        user.getPasswordHash(),
                        java.util.List.of()
                )
        );
        return new AuthResponse(token, user.getId(), user.getName(), user.getEmail(), user.getRole());
    }
}

