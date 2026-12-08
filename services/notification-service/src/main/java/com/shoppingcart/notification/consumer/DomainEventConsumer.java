package com.shoppingcart.notification.consumer;

import java.util.*;
import org.slf4j.*;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.*;
import com.shoppingcart.notification.service.NotificationDelivery;
import com.shoppingcart.notification.service.NotificationTemplateService;

@Component
public class DomainEventConsumer {
    private static final Logger log = LoggerFactory.getLogger(DomainEventConsumer.class);
    private final ObjectMapper json = new ObjectMapper();
    private final NotificationDelivery delivery;
    private final NotificationTemplateService templates;
    private final Set<String> seen = Collections.synchronizedSet(new LinkedHashSet<>());

    public DomainEventConsumer(NotificationDelivery d, NotificationTemplateService templates) {
        delivery = d; this.templates = templates;
    }

    @KafkaListener(topics = "user-events")
    public void user(String payload) {
        try {
            JsonNode node = json.readTree(payload); String id = text(node, "eventId");
            if (id.isBlank() || !seen.add(id) || text(node, "email").isBlank()) return;
            templates.send(text(node, "email"), "Welcome to Shopping Cart", "welcome.html", Map.of(
                    "customerName", text(node, "name"), "email", text(node, "email"), "shopUrl", "http://localhost:3000"));
        } catch (Exception e) { log.error("Unable to consume user event", e); }
    }

    @KafkaListener(topics = "inventory-events")
    public void inventory(String payload) {
        process(payload, "Product back in stock", node -> "Product " + text(node, "productId") + " is back in stock.",
                node -> {
                    List<String> emails = new ArrayList<>();
                    node.path("recipientEmails").forEach(v -> emails.add(v.asText()));
                    return emails;
                });
    }

    @KafkaListener(topics = "order-events")
    public void order(String payload) {
        try {
            JsonNode node = json.readTree(payload); String id = text(node, "eventId"); if (id.isBlank() || !seen.add(id)) return;
            String type = text(node, "eventType"); String template = switch (type) { case "ORDER_CONFIRMED" -> "order-confirmed.html"; case "ORDER_PAYMENT_FAILED" -> "order-payment-failed.html"; case "ORDER_CANCELLED" -> "order-cancelled.html"; case "ORDER_SHIPPED" -> "order-shipped.html"; case "ORDER_DELIVERED" -> "order-delivered.html"; default -> null; };
            if (template != null && !text(node, "email").isBlank()) templates.send(text(node, "email"), subject(type), template, Map.of("orderId", text(node, "orderId"), "totalAmount", text(node, "totalAmount"), "paymentMethod", text(node, "paymentMethod"), "transactionReference", text(node, "transactionReference"), "frontendUrl", "http://localhost:3000", "customerName", "Customer"));
        } catch (Exception e) { log.error("Unable to consume order event", e); }
    }

    private String subject(String type) { return switch (type) { case "ORDER_CONFIRMED" -> "Order Confirmed | Shopping Cart"; case "ORDER_PAYMENT_FAILED" -> "Payment could not be completed | Shopping Cart"; default -> "Order update | Shopping Cart"; }; }

    private void process(String payload, String subject, java.util.function.Function<JsonNode, String> body,
            java.util.function.Function<JsonNode, List<String>> recipients) {
        try {
            JsonNode node = json.readTree(payload);
            String id = text(node, "eventId");
            if (id.isBlank() || !seen.add(id))
                return;
            if (seen.size() > 10000)
                seen.clear();
            for (String email : recipients.apply(node))
                if (!email.isBlank())
                    delivery.deliver(email, subject, body.apply(node));
        } catch (Exception e) {
            log.error("Unable to consume domain event payload={}", payload, e);
        }
    }

    private String text(JsonNode n, String key) {
        return n.path(key).asText("");
    }
}
