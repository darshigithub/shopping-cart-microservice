package com.shoppingcart.notification;

import static org.junit.jupiter.api.Assertions.assertNotNull;

import com.shoppingcart.notification.config.KafkaConsumerConfig;
import org.junit.jupiter.api.Test;
import org.springframework.kafka.config.ConcurrentKafkaListenerContainerFactory;
import org.springframework.kafka.core.ConsumerFactory;

class NotificationServiceApplicationTests {

    @Test
    void applicationEntryPointExists() {
        assertNotNull(NotificationServiceApplication.class);
    }

    @Test
    void kafkaListenerFactoryIsConfiguredExplicitly() {
        KafkaConsumerConfig config = new KafkaConsumerConfig();
        ConsumerFactory<String, String> consumerFactory =
                config.consumerFactory("localhost:9092", "notification-service", "earliest");
        ConcurrentKafkaListenerContainerFactory<String, String> listenerFactory =
                config.kafkaListenerContainerFactory(consumerFactory);

        assertNotNull(consumerFactory);
        assertNotNull(listenerFactory);
    }
}
