package com.shoppingcart.user.service;

import java.util.Objects;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

@Component
public class UserAuthorization {

    public void requireSelfOrAdmin(Long userId, Authentication authentication) {
        boolean admin = authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN"));
        boolean owner = authentication.getPrincipal() instanceof Jwt jwt
                && Objects.equals(jwt.getSubject(), userId.toString());
        if (!admin && !owner) {
            throw new AccessDeniedException("Users may access only their own profile");
        }
    }
}
