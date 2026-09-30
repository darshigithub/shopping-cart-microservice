package com.shoppingcart.payment.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "payments", uniqueConstraints = @UniqueConstraint(name = "uk_payment_order", columnNames = "order_id"))
public class Payment {
    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(nullable = false, unique = true, length = 48) private String paymentId;
    @Column(name = "order_id", nullable = false, length = 36) private UUID orderId;
    @Column(nullable = false, length = 120) private String userId;
    @Column(nullable = false, precision = 12, scale = 2) private BigDecimal amount;
    @Column(nullable = false, length = 3) private String currency;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 24) private PaymentMethod paymentMethod;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 24) private PaymentStatus status;
    @Column(length = 64) private String transactionReference;
    @Column(length = 240) private String failureReason;
    @Column(nullable = false, updatable = false) private Instant createdAt;
    @Column(nullable = false) private Instant updatedAt;
    protected Payment() { }
    public Payment(UUID orderId, String userId, BigDecimal amount, String currency, PaymentMethod method) {
        this.paymentId = "PAY-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16).toUpperCase();
        this.orderId = orderId; this.userId = userId; this.amount = amount; this.currency = currency; this.paymentMethod = method; this.status = PaymentStatus.INITIATED;
    }
    @PrePersist void created() { createdAt = Instant.now(); updatedAt = createdAt; }
    @PreUpdate void updated() { updatedAt = Instant.now(); }
    public void succeed(String reference) { status = PaymentStatus.SUCCESS; transactionReference = reference; failureReason = null; }
    public void fail(String reason) { status = PaymentStatus.FAILED; failureReason = reason; }
    public UUID getOrderId() { return orderId; } public String getUserId() { return userId; } public String getPaymentId() { return paymentId; }
    public BigDecimal getAmount() { return amount; } public String getCurrency() { return currency; } public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public PaymentStatus getStatus() { return status; } public String getTransactionReference() { return transactionReference; } public String getFailureReason() { return failureReason; }
    public Instant getCreatedAt() { return createdAt; }
}
