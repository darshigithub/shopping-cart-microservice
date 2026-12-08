# Shopping Cart Microservices Migration POC

This directory is the isolated migration of the `shashirajraja/shopping-cart` Java Servlet/JSP/JDBC monolith into domain-oriented Java 21 Spring Boot services with React, MySQL, Kafka, and Docker Compose. The original application remains unchanged in `../shopping-cart-monolitic`.

## Current status

The Phase 0-10 migration POC is complete and runnable. JWT-secured customer/admin workflows, service-owned databases, synchronous checkout, Kafka notifications, a responsive React storefront and admin workspace, OpenAPI documents, container health gates, restart behavior, and seeded acceptance flows are verified. Production-hardening limitations are listed in [PROGRESS.md](PROGRESS.md).

Read these files before continuing implementation:

1. [MIGRATION_CONTEXT.md](MIGRATION_CONTEXT.md) - short handoff context and selected versions
2. [PROGRESS.md](PROGRESS.md) - exact completion state and next action
3. [DECISIONS.md](DECISIONS.md) - meaningful architecture decisions
4. [CURRENT_STATE.md](CURRENT_STATE.md) - verified monolith behavior and traceability
5. [TARGET_ARCHITECTURE.md](TARGET_ARCHITECTURE.md) - service/data/communication design
6. [MIGRATION_PLAN.md](MIGRATION_PLAN.md) - phased implementation and completion criteria

## Architecture

```text
Browser -> React/nginx -> API Gateway -> User / Catalog / Inventory / Cart / Order / Payment
                                              |                     |
                                           MySQL                 Kafka <---- Kafbat UI
                                                                    |
                                                             Notification ----> Gmail
```

Stateful services own separate logical databases in one MySQL 8.4.11 container:

- User Service -> `user_db`
- Catalog Service -> `catalog_db`
- Inventory Service -> `inventory_db`
- Cart Service -> `cart_db`
- Order Service -> `order_db`
- Payment Service -> `payment_db`

Notification Service is stateless. No service has credentials for another service's database.

## Prerequisites

Docker Engine/Desktop with Docker Compose is sufficient for the full foundation. Local development additionally uses:

- Java 21 LTS only
- Maven 3.9.x
- Node.js 24 LTS and npm

The Maven build enforces Java `[21,22)`, and every backend Docker build/runtime image uses Java 21.

## Configure environment

Copy `.env.example` to `.env` and replace all required placeholder passwords/secrets. Do not commit `.env`.

```powershell
Copy-Item .env.example .env
```

Required values are the MySQL root password, six service database passwords, and a development JWT secret. SMTP variables are optional; Notification Service uses the documented log fallback when SMTP is unavailable. For Gmail, configure the full address in `SMTP_FROM`, a Google App Password in `SMTP_PASSWORD`, and set `SMTP_ENABLED=true`. Host ports can be changed with `MYSQL_HOST_PORT`, `API_GATEWAY_HOST_PORT`, `FRONTEND_HOST_PORT`, `KAFKA_UI_HOST_PORT`, and `PAYMENT_HOST_PORT` if a local port is occupied.

## Run locally for frontend development

The recommended local-development workflow runs the infrastructure and Java services in Docker while Vite serves the frontend with hot reload.

1. Create `.env` as described above.
2. Start everything except the production frontend container:

```powershell
docker compose up -d --build mysql kafka kafka-init kafka-ui user-service catalog-service inventory-service cart-service payment-service order-service notification-service api-gateway
docker compose ps
```

3. In a second terminal, start the React development server:

```powershell
Set-Location frontend
npm ci
$env:VITE_DEV_GATEWAY_URL = "http://localhost:8080"
npm run dev
```

Open `http://localhost:5173`. Vite proxies browser `/api/**` calls to the Gateway, so the frontend never needs individual service URLs.

If port `8080` is unavailable, set `API_GATEWAY_HOST_PORT=8090` in `.env` before starting Compose and use this in the frontend terminal:

```powershell
$env:VITE_DEV_GATEWAY_URL = "http://localhost:8090"
npm run dev
```

Stop the local backend without deleting its data:

```powershell
docker compose down
```

## Run the complete application with Docker Compose

From `shopping-cart-microservice`:

```powershell
docker compose up --build
```

First startup is slower because it downloads images and creates independent Maven caches. Compose waits for MySQL and Kafka, creates the databases and topics, starts the services, then starts Gateway and frontend.

Run detached if preferred:

```powershell
docker compose up --build -d
docker compose ps
```

Stop the applications while retaining database/Kafka volumes:

```powershell
docker compose down
```

Remove local POC data as well:

```powershell
docker compose down -v
```

The `-v` form permanently deletes the Compose-managed MySQL and Kafka data volumes.

## Ports and URLs

| Component | Local URL/port |
|---|---|
| Frontend | `http://localhost:3000` |
| API Gateway | `http://localhost:8080` |
| User Service | `http://localhost:8081` |
| Catalog Service | `http://localhost:8082` |
| Inventory Service | `http://localhost:8083` |
| Cart Service | `http://localhost:8084` |
| Order Service | `http://localhost:8085` |
| Notification Service | `http://localhost:8086` |
| Kafka monitoring UI | `http://localhost:8087` |
| Payment Service | `http://localhost:8088` |
| MySQL host access | `127.0.0.1:3307` by default |
| Kafka | internal Compose network only at `kafka:9092` |

Kafbat UI is a free open-source Kafka dashboard. It is bound to localhost and configured read-only for safe inspection of topics, messages, partitions, offsets, and the `notification-service` consumer group.

Swagger UI is available at `http://localhost:<service-port>/swagger-ui.html` for ports 8081 through 8086 and 8088. The generated OpenAPI document is at `/v3/api-docs` on each business service.

Gateway foundation health routes are:

```text
GET /api/_health/user
GET /api/_health/catalog
GET /api/_health/inventory
GET /api/_health/cart
GET /api/_health/order
GET /api/_health/notification
```

The frontend nginx container proxies `/api/**` to Gateway on the internal Compose network, so `http://localhost:3000/api/_health/catalog` exercises the intended browser-to-service path.

## Use the storefront and admin workspace

Open the frontend URL, normally `http://localhost:3000` for Docker or `http://localhost:5173` for Vite.

Customer operations:

1. Create an account or sign in with the configured seed customer.
2. Search/filter the catalog and add in-stock products to the cart.
3. Change quantities, place a cash-on-delivery order, and track it under **Orders**.

Admin operations:

1. Sign in with `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` from `.env`.
2. The application opens **Admin > Overview**, showing catalog, low-stock, open-order, and delivered-value metrics.
3. Use **Products** to create a product with initial stock, edit catalog information, add inventory, or delete a product.
4. Use **Orders** to move a `PLACED` order to `SHIPPED`, then to `DELIVERED`.

See [FRONTEND_ADMIN_GUIDE.md](FRONTEND_ADMIN_GUIDE.md) for field details, role behavior, and troubleshooting.

## Monitor Kafka and send Gmail notifications

Open `http://localhost:8087`, choose `shopping-cart-local`, then inspect **Topics** and **Consumers**. The three application topics are `user-events`, `inventory-events`, and `order-events`; Notification Service consumes all three as the `notification-service` group.

After Gmail is configured in `.env`, run the end-to-end smoke test:

```powershell
.\scripts\test-kafka-notification.ps1
```

The script publishes one event, verifies that the topic offset advances, and reports whether Gmail delivery succeeded without printing the address or password. See [KAFKA_NOTIFICATION_GUIDE.md](KAFKA_NOTIFICATION_GUIDE.md) for the complete event flow, dashboard instructions, Gmail App Password setup, normal application triggers, and troubleshooting.

## Local verification

Backend reactor build on Java 21:

```bash
mvn clean verify
```

Frontend verification:

```bash
cd frontend
npm ci
npm test
npm run build
```

Read-only verification of an already running stack (the script reads seed credentials from `.env` without printing them):

```powershell
.\scripts\verify-running-stack.ps1
```

When the Gateway host port is overridden for the current shell rather than `.env`, pass it explicitly:

```powershell
.\scripts\verify-running-stack.ps1 -GatewayPort 8090
```

Verification passed 21 Java tests across Gateway and the six services, the modular frontend production build, all application image builds, container health checks including Kafbat UI, five isolated database-grant checks, three Kafka topic/consumer checks, all six OpenAPI documents, customer/admin acceptance through Gateway, and a Kafka-to-Gmail delivery smoke test. The frontend test command currently has no test files and reports zero tests.

## Example users and workflow

When `SEED_USERS_ENABLED=true`, the demo ADMIN and CUSTOMER accounts use the values in `.env` (with documented local defaults in `.env.example`). Open `http://localhost:3000`, sign in as the customer to browse, manage the cart, check out, and view orders; sign in as the admin to manage products, restock inventory, and ship/deliver orders. These are local POC credentials and must be replaced outside an isolated development environment.

## Troubleshooting

- If port 8080, 8087, 3000, or 3307 is occupied, change `API_GATEWAY_HOST_PORT`, `KAFKA_UI_HOST_PORT`, `FRONTEND_HOST_PORT`, or `MYSQL_HOST_PORT` in `.env`.
- If a dependent service remains in `Created`, run `docker compose ps` and inspect the unhealthy prerequisite with `docker compose logs <service>`.
- If SMTP is omitted, mail health is intentionally excluded and Notification writes structured fallback messages to its container log. Gmail requires a complete account address and an App Password, not the normal account password.
- If MySQL credentials are changed after the volume was initialized, remove the POC volume with `docker compose down -v` and start again. This deletes local POC data.
- If Maven reports the wrong Java version, point `JAVA_HOME` to a Java 21 JDK; Java 17 and Java 25 are intentionally rejected.

## Migration principles

- Business-domain services, never one microservice per Servlet
- Database ownership per service and no cross-service table access
- REST for immediate results; Kafka for asynchronous business facts
- Inventory reservations during checkout, not while adding to cart
- Immutable order item name/price snapshots
- Admin as a role over domain services, not an Admin Service
- Demo payment behavior without an artificial Payment Service
- Externalized secrets and SMTP log fallback
- Simple, runnable, and explainable before adding production-scale infrastructure
