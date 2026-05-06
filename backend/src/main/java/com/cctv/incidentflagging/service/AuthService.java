package com.cctv.incidentflagging.service;

import com.cctv.incidentflagging.dto.AuthRequest;
import com.cctv.incidentflagging.dto.AuthResponse;
import com.cctv.incidentflagging.dto.RegisterRequest;
import com.cctv.incidentflagging.exception.DuplicateResourceException;
import com.cctv.incidentflagging.exception.InvalidCredentialsException;
import com.cctv.incidentflagging.model.AppUser;
import com.cctv.incidentflagging.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ApiMapper apiMapper;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, ApiMapper apiMapper) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.apiMapper = apiMapper;
    }

    public AuthResponse login(AuthRequest request) {
        AppUser user = userRepository.findByEmailIgnoreCase(request.email().trim().toLowerCase())
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        return new AuthResponse("Login successful", apiMapper.toUserDto(user));
    }

    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("Email is already registered");
        }

        AppUser user = new AppUser();
        user.setName(request.name());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(request.role());

        AppUser savedUser = userRepository.save(user);
        return new AuthResponse("Registration successful", apiMapper.toUserDto(savedUser));
    }
}
