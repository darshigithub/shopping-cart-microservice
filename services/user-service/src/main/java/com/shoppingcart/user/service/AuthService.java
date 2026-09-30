package com.shoppingcart.user.service;

import com.shoppingcart.user.dto.AuthResponse;
import com.shoppingcart.user.dto.LoginRequest;
import com.shoppingcart.user.dto.RegisterRequest;
import com.shoppingcart.user.dto.UserResponse;
import com.shoppingcart.user.entity.Role;
import com.shoppingcart.user.entity.UserAccount;
import com.shoppingcart.user.event.UserRegisteredEvent;
import com.shoppingcart.user.exception.DuplicateResourceException;
import com.shoppingcart.user.exception.InvalidCredentialsException;
import com.shoppingcart.user.mapper.UserMapper;
import com.shoppingcart.user.repository.UserAccountRepository;
import java.util.Locale;
import java.util.Set;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final String INVALID_CREDENTIALS = "Invalid email or password";

    private final UserAccountRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;
    private final ApplicationEventPublisher eventPublisher;

    public AuthService(
            UserAccountRepository repository,
            PasswordEncoder passwordEncoder,
            TokenService tokenService,
            ApplicationEventPublisher eventPublisher) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.tokenService = tokenService;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (repository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Email is already registered");
        }

        UserAccount user = new UserAccount(
                request.name().trim(),
                email,
                passwordEncoder.encode(request.password()),
                request.mobile().trim(),
                request.address().trim(),
                request.postalCode().trim(),
                Set.of(Role.ROLE_CUSTOMER));
        try {
            UserAccount saved = repository.saveAndFlush(user);
            eventPublisher.publishEvent(UserRegisteredEvent.create(saved.getId(), saved.getEmail(), saved.getName()));
            return UserMapper.toResponse(saved);
        } catch (DataIntegrityViolationException exception) {
            throw new DuplicateResourceException("Email is already registered");
        }
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        UserAccount user = repository.findByEmailIgnoreCase(normalizeEmail(request.email()))
                .orElseThrow(() -> new InvalidCredentialsException(INVALID_CREDENTIALS));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new InvalidCredentialsException(INVALID_CREDENTIALS);
        }

        TokenService.TokenResult token = tokenService.issue(user);
        return new AuthResponse(
                token.value(),
                "Bearer",
                token.expiresInSeconds(),
                UserMapper.toResponse(user));
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
