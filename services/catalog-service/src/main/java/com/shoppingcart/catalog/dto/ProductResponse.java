package com.shoppingcart.catalog.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record ProductResponse(
        Long id,
        String name,
        String category,
        String description,
        BigDecimal price,
        String imageUrl,
        Instant createdAt,
        Instant updatedAt) {
}
