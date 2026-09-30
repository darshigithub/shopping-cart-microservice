package com.shoppingcart.user.event;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class UserRegisteredEventPublisher {

    private static final Logger LOGGER = LoggerFactory.getLogger(UserRegisteredEventPublisher.class);
    private static final String TOPIC = "user-events";

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public UserRegisteredEventPublisher(KafkaTemplate<String, Object> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publish(UserRegisteredEvent event) {
        kafkaTemplate.send(TOPIC, event.userId().toString(), event)
                .whenComplete((result, exception) -> {
                    if (exception == null) {
                        LOGGER.info("Published {} eventId={} userId={}", event.eventType(), event.eventId(), event.userId());
                    } else {
                        LOGGER.error("Failed to publish {} eventId={}", event.eventType(), event.eventId(), exception);
                    }
                });
    }
}
