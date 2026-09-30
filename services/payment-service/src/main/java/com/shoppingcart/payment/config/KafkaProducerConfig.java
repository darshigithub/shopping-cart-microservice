package com.shoppingcart.payment.config;

import java.util.*;
import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.common.serialization.StringSerializer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.kafka.core.*;
import org.springframework.kafka.support.serializer.JacksonJsonSerializer;

@Configuration
public class KafkaProducerConfig {
    @Bean ProducerFactory<String, Object> producerFactory(@Value("${spring.kafka.bootstrap-servers}") String servers) { Map<String, Object> config = new HashMap<>(); config.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, servers); config.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class); config.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, JacksonJsonSerializer.class); config.put(JacksonJsonSerializer.ADD_TYPE_INFO_HEADERS, false); return new DefaultKafkaProducerFactory<>(config); }
    @Bean KafkaTemplate<String, Object> kafkaTemplate(ProducerFactory<String, Object> factory) { return new KafkaTemplate<>(factory); }
}
