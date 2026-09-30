package com.shoppingcart.payment.event;
import com.shoppingcart.payment.entity.Payment;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
public record PaymentEvent(UUID eventId, String eventType, Instant occurredAt, String paymentId, UUID orderId, String userId, BigDecimal amount, String currency, String status, String transactionReference) {
    public static PaymentEvent from(Payment payment) {
        String type = payment.getStatus().name().equals("SUCCESS") ? "PaymentSucceeded" : "PaymentFailed";
        return new PaymentEvent(UUID.randomUUID(), type, Instant.now(), payment.getPaymentId(), payment.getOrderId(), payment.getUserId(), payment.getAmount(), payment.getCurrency(), payment.getStatus().name(), payment.getTransactionReference());
    }
}
