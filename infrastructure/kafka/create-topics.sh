#!/bin/sh
set -eu

bootstrap_servers="${KAFKA_BOOTSTRAP_SERVERS:-kafka:9092}"

for topic in user-events order-events inventory-events payment-events; do
  timeout 30s /opt/kafka/bin/kafka-topics.sh \
    --bootstrap-server "${bootstrap_servers}" \
    --create \
    --if-not-exists \
    --topic "${topic}" \
    --partitions 3 \
    --replication-factor 1 || echo "Kafka CLI timed out after submitting topic ${topic}; continuing."
done

exit 0
