# Kafka Monitoring and Gmail Notifications

This project uses Kafka for facts that should be handled after the business transaction completes. The browser never calls Kafka directly.

## Event flow

```text
User Service -------- UserRegistered ----------------> user-events -----+
Inventory Service --- StockReplenished -------------> inventory-events -+--> Notification Service --> Gmail SMTP
Order Service ------- Confirmed/Cancelled/Shipped --> order-events -----+
```

Producers serialize dedicated JSON event payloads. Notification Service runs the `notification-service` consumer group, extracts recipient addresses, suppresses duplicate event IDs in memory, and sends mail when SMTP is enabled. If SMTP is disabled, it writes a structured fallback notification to its container log.

## Open the free Kafka dashboard

Docker Compose includes [Kafbat UI](https://github.com/kafbat/kafka-ui), a free open-source Kafka dashboard, pinned to `v1.5.0` and configured read-only.

1. Start the stack with `docker compose up -d --build`.
2. Open `http://localhost:8087`.
3. Select the `shopping-cart-local` cluster.
4. Open **Topics** to inspect:
   - `user-events`
   - `inventory-events`
   - `order-events`
5. Select a topic and open **Messages** to inspect event JSON, partition, offset, key, and timestamp.
6. Open **Consumers** and select `notification-service` to inspect assigned partitions and consumer lag.

The UI binds only to `127.0.0.1` and is read-only because event payloads can contain customer email addresses and order information. Change `KAFKA_UI_HOST_PORT` in `.env` if port `8087` is occupied.

## Configure Gmail

Use a dedicated Google App Password, not the normal Google account password. Google requires 2-Step Verification before an App Password can be created.

```dotenv
SMTP_ENABLED=true
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_PASSWORD=your-16-character-google-app-password
SMTP_FROM=your-complete-gmail-or-workspace-address
```

For this local Gmail configuration, Compose uses `SMTP_FROM` as both the SMTP authentication identity and message sender. Do not commit `.env`.

Restart Notification Service after changing SMTP values:

```powershell
docker compose up -d --no-deps --force-recreate notification-service
docker compose ps notification-service
```

## Send an end-to-end test email

The test script publishes one uniquely identified event to `user-events`, waits for Notification Service, checks the topic offset increase, and reports the redacted Gmail outcome:

```powershell
.\scripts\test-kafka-notification.ps1
```

To send to a different address:

```powershell
.\scripts\test-kafka-notification.ps1 -Recipient "recipient@example.com"
```

Expected result:

```text
KafkaPublish   : PASS
OffsetIncrease : 1
GmailDelivery  : SENT
Recipient      : <redacted>
```

Then open Kafbat UI and inspect **Topics > user-events > Messages**. The newest record is the same event consumed by Notification Service.

## Generate events through normal application actions

- Register a customer: publishes `UserRegistered` to `user-events` and sends a welcome email.
- Restock a subscribed out-of-stock product: publishes `StockReplenished` to `inventory-events` and sends availability email.
- Checkout, cancel, ship, or deliver an order: publishes the applicable lifecycle event to `order-events` and sends an order update email.

## Troubleshooting

- `535 5.7.8 BadCredentials`: use the complete Gmail/Workspace email address and a current 16-character App Password. A normal account password will not work.
- No App Password option: enable Google 2-Step Verification; organization policy or Advanced Protection may prohibit App Passwords.
- `FALLBACK`: `SMTP_ENABLED` is false or no mail sender is available.
- `FAILED`: run `docker compose logs notification-service`; do not paste unredacted logs publicly because recipient addresses are logged.
- Topic visible but consumer lag grows: confirm Notification Service is healthy and that the `notification-service` consumer appears under **Consumers**.
- Dashboard unavailable: run `docker compose ps kafka-ui` and check whether `KAFKA_UI_HOST_PORT` is already occupied.
