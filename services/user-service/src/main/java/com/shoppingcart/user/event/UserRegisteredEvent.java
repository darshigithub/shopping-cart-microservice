package com.shoppingcart.user.event;

import java.time.Instant;
import java.util.UUID;

public record UserRegisteredEvent(
        UUID eventId,
        String eventType,
        Instant occurredAt,
        Long userId,
        String email,
        String name) {

    public static UserRegisteredEvent create(Long userId, String email, String name) {
        return new UserRegisteredEvent(
                UUID.randomUUID(),
                "USER_REGISTERED",
                Instant.now(),
                userId,
                email,
                name);
    }
}
