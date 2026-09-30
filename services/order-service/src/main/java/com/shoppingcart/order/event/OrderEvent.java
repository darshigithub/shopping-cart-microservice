package com.shoppingcart.order.event;

import java.time.Instant;
import java.math.BigDecimal;
import java.util.UUID;

public record OrderEvent(UUID eventId, String eventType, Instant occurredAt, UUID orderId, String email, BigDecimal totalAmount, String paymentMethod, String transactionReference) {
    public static OrderEvent create(String type, UUID orderId, String email, BigDecimal totalAmount, String paymentMethod, String transactionReference) {
        return new OrderEvent(UUID.randomUUID(), type, Instant.now(), orderId, email, totalAmount, paymentMethod, transactionReference);
    }
}
