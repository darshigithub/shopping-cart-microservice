package com.shoppingcart.payment.dto;
import com.shoppingcart.payment.entity.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
public final class PaymentDtos {
    private PaymentDtos() { }
    public record CreateRequest(@NotNull UUID orderId, @NotBlank String userId, @NotNull @DecimalMin(value = "0.01") BigDecimal amount, @NotBlank @Pattern(regexp = "[A-Za-z]{3}") String currency, @NotNull PaymentMethod paymentMethod) { }
    public record Response(String paymentId, UUID orderId, String userId, BigDecimal amount, String currency, PaymentMethod paymentMethod, PaymentStatus status, String transactionReference, String failureReason, Instant createdAt) { }
}
