package com.shoppingcart.user.dto;

import java.time.Instant;
import java.util.Set;

public record UserResponse(
        Long id,
        String name,
        String email,
        String mobile,
        String address,
        String postalCode,
        Set<String> roles,
        Instant createdAt,
        Instant updatedAt) {
}
