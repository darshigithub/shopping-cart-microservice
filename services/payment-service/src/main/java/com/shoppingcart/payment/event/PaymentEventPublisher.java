package com.shoppingcart.payment.event;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class PaymentEventPublisher {
    private final KafkaTemplate<String, Object> kafka;
    public PaymentEventPublisher(KafkaTemplate<String, Object> kafka) { this.kafka = kafka; }
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publish(PaymentEvent event) { kafka.send("payment-events", event.orderId().toString(), event); }
}
