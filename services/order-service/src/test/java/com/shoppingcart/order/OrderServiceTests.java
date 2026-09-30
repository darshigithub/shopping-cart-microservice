package com.shoppingcart.order;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.shoppingcart.order.entity.CustomerOrder;
import com.shoppingcart.order.event.OrderEvent;
import com.shoppingcart.order.repository.CustomerOrderRepository;
import com.shoppingcart.order.service.OrderService;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.math.BigDecimal;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicBoolean;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class OrderServiceTests {

    @Mock CustomerOrderRepository orders;
    @Mock ApplicationEventPublisher events;

    private HttpServer downstream;
    private OrderService service;
    private UUID reservationId;
    private UUID orderId;
    private final AtomicBoolean reservationConfirmed = new AtomicBoolean();
    private final AtomicBoolean cartCleared = new AtomicBoolean();

    @BeforeEach
    void setUp() throws IOException {
        reservationId = UUID.randomUUID();
        orderId = UUID.randomUUID();
        downstream = HttpServer.create(new InetSocketAddress(0), 0);
        downstream.createContext("/api/carts/me", this::handleCart);
        downstream.createContext("/api/products/7", exchange -> json(exchange, 200,
                "{\"id\":7,\"name\":\"Authoritative name\",\"price\":12.50}"));
        downstream.createContext("/api/inventory/reservations", this::handleInventory);
        downstream.createContext("/api/payments", exchange -> json(exchange, 201, "{\"paymentId\":\"PAY-TEST\",\"orderId\":\"" + orderId + "\",\"userId\":\"customer-1\",\"amount\":25.00,\"currency\":\"INR\",\"paymentMethod\":\"UPI\",\"status\":\"SUCCESS\",\"transactionReference\":\"TXN-TEST\"}"));
        downstream.start();
        String baseUrl = "http://127.0.0.1:" + downstream.getAddress().getPort();
        service = new OrderService(orders, baseUrl, baseUrl, baseUrl, baseUrl, events);
        when(orders.saveAndFlush(any(CustomerOrder.class))).thenAnswer(invocation -> {
            CustomerOrder order = invocation.getArgument(0);
            ReflectionTestUtils.setField(order, "id", orderId);
            return order;
        });
    }

    @AfterEach
    void tearDown() {
        downstream.stop(0);
    }

    @Test
    void checkoutUsesAuthoritativeCatalogSnapshotAndCompletesDownstreamCommands() {
        var response = service.checkout(
                "customer-1", "customer@example.test", "Bearer test-token", "UPI");

        assertEquals(orderId, response.id());
        assertEquals("CONFIRMED", response.status());
        assertEquals(new BigDecimal("25.00"), response.total());
        assertEquals("Authoritative name", response.items().getFirst().productName());
        assertEquals(new BigDecimal("12.50"), response.items().getFirst().unitPrice());
        assertTrue(reservationConfirmed.get());
        assertTrue(cartCleared.get());
        verify(orders).saveAndFlush(any(CustomerOrder.class));
        ArgumentCaptor<OrderEvent> event = ArgumentCaptor.forClass(OrderEvent.class);
        verify(events).publishEvent(event.capture());
        assertEquals("ORDER_CONFIRMED", event.getValue().eventType());
        assertEquals(orderId, event.getValue().orderId());
    }

    private void handleCart(HttpExchange exchange) throws IOException {
        if ("DELETE".equals(exchange.getRequestMethod())) {
            cartCleared.set(true);
            empty(exchange, 204);
            return;
        }
        json(exchange, 200,
                "{\"items\":[{\"productId\":7,\"name\":\"Stale name\",\"unitPrice\":1.00,\"quantity\":2}]}");
    }

    private void handleInventory(HttpExchange exchange) throws IOException {
        if (exchange.getRequestURI().getPath().endsWith("/confirm")) {
            reservationConfirmed.set(true);
            empty(exchange, 204);
            return;
        }
        json(exchange, 201, "{\"reservationId\":\"" + reservationId + "\"}");
    }

    private static void json(HttpExchange exchange, int status, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        exchange.sendResponseHeaders(status, bytes.length);
        exchange.getResponseBody().write(bytes);
        exchange.close();
    }

    private static void empty(HttpExchange exchange, int status) throws IOException {
        exchange.sendResponseHeaders(status, -1);
        exchange.close();
    }
}
