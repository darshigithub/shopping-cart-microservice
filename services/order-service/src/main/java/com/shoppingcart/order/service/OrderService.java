package com.shoppingcart.order.service;

import com.shoppingcart.order.dto.OrderDtos.*;
import com.shoppingcart.order.entity.*;
import com.shoppingcart.order.event.OrderEvent;
import com.shoppingcart.order.repository.CustomerOrderRepository;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

@Service
public class OrderService {
    private final CustomerOrderRepository orders;
    private final RestClient cart;
    private final RestClient catalog;
    private final RestClient inventory;
    private final RestClient payment;
    private final ApplicationEventPublisher events;

    public OrderService(CustomerOrderRepository orders, @Value("${app.cart-url}") String cartUrl,
            @Value("${app.catalog-url}") String catalogUrl, @Value("${app.inventory-url}") String inventoryUrl, @Value("${app.payment-url}") String paymentUrl,
            ApplicationEventPublisher events) {
        this.orders = orders;
        cart = RestClient.builder().baseUrl(cartUrl).build();
        catalog = RestClient.builder().baseUrl(catalogUrl).build();
        inventory = RestClient.builder().baseUrl(inventoryUrl).build();
        payment = RestClient.builder().baseUrl(paymentUrl).build();
        this.events = events;
    }

    @Transactional
    public Response checkout(String owner, String email, String authorization, String paymentMethod) {
        Cart cartSnapshot = cart.get().uri("/api/carts/me").header("Authorization", authorization).retrieve()
                .body(Cart.class);
        if (cartSnapshot == null || cartSnapshot.items() == null || cartSnapshot.items().isEmpty())
            throw new IllegalStateException("Cart is empty");
        List<ReservationLine> lines = cartSnapshot.items().stream()
                .map(item -> new ReservationLine(item.productId(), item.quantity())).toList();
        Reservation reservation = inventory.post().uri("/api/inventory/reservations")
                .header("Authorization", authorization).body(Map.of("lines", lines)).retrieve().body(Reservation.class);
        if (reservation == null)
            throw new IllegalStateException("Inventory did not create a reservation");
        try {
            List<OrderItem> items = cartSnapshot.items().stream().map(item -> {
                Product product = catalog.get().uri("/api/products/{id}", item.productId()).retrieve()
                        .body(Product.class);
                if (product == null)
                    throw new IllegalStateException("Catalog product is unavailable");
                return new OrderItem(product.id(), product.name(), product.price(), item.quantity());
            }).toList();
            BigDecimal total = items.stream().map(OrderItem::getLineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
            CustomerOrder order = orders.saveAndFlush(new CustomerOrder(owner, email, total, paymentMethod, items));
            PaymentResult paymentResult = payment.post().uri("/api/payments").header("Authorization", authorization)
                    .body(new PaymentRequest(order.getId(), owner, total, "INR", paymentMethod)).retrieve().body(PaymentResult.class);
            if (paymentResult == null) throw new IllegalStateException("Payment service did not return a result");
            if (!"SUCCESS".equals(paymentResult.status())) {
                order.paymentFailed(paymentResult.paymentId());
                inventory.post().uri("/api/inventory/reservations/{id}/release", reservation.reservationId())
                        .header("Authorization", authorization).retrieve().toBodilessEntity();
                events.publishEvent(event("ORDER_PAYMENT_FAILED", order));
                return response(order);
            }
            order.paymentSucceeded(paymentResult.paymentId(), paymentResult.transactionReference());
            inventory.post().uri("/api/inventory/reservations/{id}/confirm", reservation.reservationId())
                    .header("Authorization", authorization).retrieve().toBodilessEntity();
            cart.delete().uri("/api/carts/me").header("Authorization", authorization).retrieve().toBodilessEntity();
            events.publishEvent(event("ORDER_CONFIRMED", order));
            return response(order);
        } catch (RuntimeException exception) {
            try {
                inventory.post().uri("/api/inventory/reservations/{id}/release", reservation.reservationId())
                        .header("Authorization", authorization).retrieve().toBodilessEntity();
            } catch (RuntimeException ignored) {
            }
            throw exception;
        }
    }

    @Transactional(readOnly = true)
    public List<Response> mine(String owner) {
        return orders.findByOwnerIdOrderByCreatedAtDesc(owner).stream().map(this::response).toList();
    }

    @Transactional(readOnly = true)
    public List<Response> all() { return orders.findAll().stream().map(this::response).toList(); }

    @Transactional
    public Response cancel(String owner, UUID id) {
        CustomerOrder order = find(id);
        if (!order.getOwnerId().equals(owner)) throw new SecurityException("Order does not belong to the current user");
        if (order.getStatus() != OrderStatus.PLACED && order.getStatus() != OrderStatus.CONFIRMED) throw new IllegalStateException("Only confirmed orders can be cancelled");
        order.status(OrderStatus.CANCELLED);
        events.publishEvent(event("ORDER_CANCELLED", order));
        return response(order);
    }

    @Transactional
    public Response ship(UUID id) { CustomerOrder order = find(id); if (order.getStatus() != OrderStatus.PLACED && order.getStatus() != OrderStatus.CONFIRMED) throw new IllegalStateException("Order must be confirmed before it can be shipped"); order.status(OrderStatus.SHIPPED); events.publishEvent(event("ORDER_SHIPPED", order)); return response(order); }

    @Transactional
    public Response deliver(UUID id) { CustomerOrder order = find(id); transition(order, OrderStatus.SHIPPED, OrderStatus.DELIVERED); events.publishEvent(event("ORDER_DELIVERED", order)); return response(order); }

    private CustomerOrder find(UUID id) { return orders.findById(id).orElseThrow(() -> new NoSuchElementException("Order not found")); }

    private void transition(CustomerOrder order, OrderStatus from, OrderStatus to) {
        if (order.getStatus() != from) throw new IllegalStateException("Order must be " + from + " before it can be " + to);
        order.status(to);
    }

    private Response response(CustomerOrder order) {
        return new Response(order.getId(), order.getStatus().name(), order.getTotal(), order.getPaymentMethod(), order.getTransactionReference(), order.getCreatedAt(),
                order.getItems().stream().map(item -> new Item(item.getProductId(), item.getProductName(),
                        item.getUnitPrice(), item.getQuantity(), item.getLineTotal())).toList());
    }

    record Cart(List<CartItem> items) {
    }

    record CartItem(Long productId, String name, BigDecimal unitPrice, int quantity) {
    }

    record Product(Long id, String name, BigDecimal price) {
    }

    record ReservationLine(Long productId, int quantity) {
    }

    record Reservation(UUID reservationId) {
    }

    record PaymentRequest(UUID orderId, String userId, BigDecimal amount, String currency, String paymentMethod) { }
    record PaymentResult(String paymentId, UUID orderId, String userId, BigDecimal amount, String currency, String paymentMethod, String status, String transactionReference) { }
    private OrderEvent event(String type, CustomerOrder order) { return OrderEvent.create(type, order.getId(), order.getEmail(), order.getTotal(), order.getPaymentMethod(), order.getTransactionReference()); }
}
