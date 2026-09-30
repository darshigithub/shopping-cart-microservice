package com.shoppingcart.order.event;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class OrderEventPublisher {
    private static final Logger LOGGER = LoggerFactory.getLogger(OrderEventPublisher.class);
    private final KafkaTemplate<String, Object> kafka;

    public OrderEventPublisher(KafkaTemplate<String, Object> kafka) {
        this.kafka = kafka;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publish(OrderEvent event) {
        kafka.send("order-events", event.orderId().toString(), event).whenComplete((result, exception) -> {
            if (exception == null) LOGGER.info("Published {} orderId={}", event.eventType(), event.orderId());
            else LOGGER.error("Failed to publish {} orderId={}", event.eventType(), event.orderId(), exception);
        });
    }
}
