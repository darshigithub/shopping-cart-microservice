package com.shoppingcart.order.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Entity
@Table(name = "customer_orders")
public class CustomerOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(name = "owner_id", nullable = false, length = 64)
    private String ownerId;
    @Column(nullable = false, length = 191)
    private String email;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private OrderStatus status;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal total;
    @Column(name = "payment_method", nullable = false, length = 40)
    private String paymentMethod;
    @Column(name = "payment_id", length = 48)
    private String paymentId;
    @Column(name = "transaction_reference", length = 64)
    private String transactionReference;
    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "order_id")
    private List<OrderItem> items = new ArrayList<>();

    protected CustomerOrder() {
    }

    public CustomerOrder(String owner, String email, BigDecimal total, String method, List<OrderItem> items) {
        ownerId = owner;
        this.email = email;
        this.total = total;
        paymentMethod = method;
        this.items = new ArrayList<>(items);
        status = OrderStatus.PAYMENT_PENDING;
        createdAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public String getOwnerId() {
        return ownerId;
    }

    public String getEmail() {
        return email;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public BigDecimal getTotal() {
        return total;
    }

    public List<OrderItem> getItems() {
        return List.copyOf(items);
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public String getPaymentMethod() { return paymentMethod; }
    public String getPaymentId() { return paymentId; }
    public String getTransactionReference() { return transactionReference; }
    public void paymentSucceeded(String id, String reference) { paymentId = id; transactionReference = reference; status = OrderStatus.CONFIRMED; }
    public void paymentFailed(String id) { paymentId = id; status = OrderStatus.PAYMENT_FAILED; }

    public void status(OrderStatus s) {
        status = s;
    }
}
