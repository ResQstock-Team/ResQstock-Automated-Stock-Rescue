package com.inventory.engine.controller;

import com.inventory.engine.dto.AuthRequest;
import com.inventory.engine.dto.RegisterRequest;
import com.inventory.engine.entity.User;
import com.inventory.engine.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private boolean isHashed(String stored) {
        return stored != null && stored.startsWith("$2");
    }

    private boolean passwordMatches(String raw, String stored) {
        if (stored == null) return false;
        // Seeded demo users still have plaintext passwords until their first login.
        return isHashed(stored) ? passwordEncoder.matches(raw, stored) : stored.equals(raw);
    }

    @PostMapping("/login")
    public ResponseEntity<User> login(@Valid @RequestBody AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .filter(u -> passwordMatches(request.getPassword(), u.getPassword()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        // Upgrade legacy plaintext passwords to BCrypt on first successful login.
        if (!isHashed(user.getPassword())) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
            userRepository.save(user);
        }

        user.setPassword(null);
        return ResponseEntity.ok(user);
    }

    @GetMapping("/users")
    public ResponseEntity<Iterable<User>> listUsers() {
        Iterable<User> users = userRepository.findAll();
        users.forEach(u -> u.setPassword(null));
        return ResponseEntity.ok(users);
    }

    @PostMapping("/register")
    public ResponseEntity<User> register(@Valid @RequestBody RegisterRequest request) {
        userRepository.findByEmail(request.getEmail()).ifPresent(u -> {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email already registered: " + request.getEmail());
        });

        if ("ROLE_NGO".equals(request.getRole())
                && (request.getOrganizationName() == null || request.getOrganizationName().isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Organization Name is required for NGO accounts");
        }

        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setOrganizationName("ROLE_NGO".equals(request.getRole()) ? request.getOrganizationName() : null);

        User saved = userRepository.save(user);
        saved.setPassword(null);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }
}