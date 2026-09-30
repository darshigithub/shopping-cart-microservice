package com.shoppingcart.order.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

public final class OrderDtos {
    private OrderDtos() {
    }

    public record CheckoutRequest(@NotBlank @Size(max = 40) String paymentMethod) {
    }

    public record Item(Long productId, String productName, BigDecimal unitPrice, int quantity, BigDecimal lineTotal) {
    }

    public record Response(UUID id, String status, BigDecimal total, String paymentMethod, String transactionReference, Instant createdAt, List<Item> items) {
    }
}
