# Migration Context

## Source repository

- Upstream: `shashirajraja/shopping-cart`
- Local source: `../shopping-cart-monolitic`
- The source monolith is migration evidence and must not be edited by this project.

## Migration objective

Create a locally runnable proof of concept that demonstrates a Java Servlet/JSP/JDBC monolith migrating to domain-oriented Java microservices and a React frontend. The POC prioritizes behavior traceability, clear service ownership, synchronous REST where an immediate result is required, and Kafka for business facts that other services react to.

## Current architecture

One Java 8 Maven WAR uses annotated Servlets, JSP scriptlets, JDBC services, one shared MySQL schema, HTTP sessions, and synchronous SMTP helpers. Product, stock, cart, user, order, and demand data are coupled through six tables. See [CURRENT_STATE.md](CURRENT_STATE.md) for verified details.

## Target architecture

React calls a Spring Cloud Gateway. The gateway routes to independently deployable Spring Boot services for User/Auth, Catalog, Inventory, Cart, Order, and Notification. Each stateful service owns a separate MySQL database. Order Service orchestrates the initial checkout through REST; domain notifications use Kafka.

## Selected technology versions

Versions were checked on 2026-09-23. Patch versions are pinned when Phase 1 creates build files and container definitions.

| Technology | Selection | Notes |
|---|---:|---|
| Java | 21 LTS | Required for every backend build and runtime image |
| Spring Boot | 4.1.1 | Current stable; supports Java 21. The verified build resolves Spring-managed Hibernate ORM 7.4.5.Final. |
| Spring Cloud | 2025.1.3 | Stable release train compatible with Spring Boot 4.1.x; used for Gateway only |
| springdoc-openapi | 3.1.1 | Spring Boot 4 compatible OpenAPI/Swagger starter |
| Maven | 3.9.11 container / 3.9.8 verified locally | Java service builds use Maven Enforcer to require JDK 21 |
| React | 19.3.0 | Current stable React release |
| Vite | 8.3.0 | Locked with the frontend dependency graph in `package-lock.json` |
| Node.js | 24 LTS | Frontend build/runtime tooling |
| MySQL | 8.4.11 LTS | One container, separate logical databases |
| Apache Kafka | 4.3.1 | Current supported Kafka release; KRaft mode, no ZooKeeper |

Official compatibility references: [Spring Boot system requirements](https://docs.spring.io/spring-boot/system-requirements.html), [Spring Cloud release-train compatibility](https://spring.io/projects/spring-cloud/), [React versions](https://react.dev/versions), [Vite releases](https://vite.dev/releases), [Node.js releases](https://nodejs.org/en/about/previous-releases), and [Kafka downloads](https://kafka.apache.org/community/downloads/).

## Service list

- `api-gateway`: routing, CORS, and JWT validation/forwarding; no business logic
- `user-service`: registration, login, password hashing, profiles, and CUSTOMER/ADMIN roles
- `catalog-service`: products, category values, descriptions, prices, image URLs, search, and product administration
- `inventory-service`: available/reserved stock, reservations, confirmation/release, restock, and back-in-stock subscriptions
- `cart-service`: user carts, quantities, totals, and clearing
- `order-service`: checkout orchestration, immutable line snapshots, order history, cancellation, shipment, and delivery
- `notification-service`: consumes domain events and sends SMTP mail when configured, otherwise logs notifications
- `frontend`: modular responsive React storefront plus role-aware administration for catalog, inventory, and order fulfillment
- `kafka-ui`: localhost-only, read-only Kafbat UI for topic, message, offset, and consumer-lag inspection

## Database strategy

One MySQL 8.4 LTS container may host `user_db`, `catalog_db`, `inventory_db`, `cart_db`, and `order_db`. Only the owning service has credentials for its database. Notification Service is stateless for the POC. No service queries another service's tables.

## REST strategy

REST handles login/registration, catalog reads and administration, inventory queries/reservation commands, cart operations, checkout, order reads, and admin status commands. Order Service synchronously reads the cart, validates product snapshots, reserves inventory, creates the order, confirms the reservation, and clears the cart.

## Kafka strategy

Kafka carries facts that do not need an immediate response: `UserRegistered`, `OrderConfirmed`, `OrderCancelled`, `OrderShipped`, `OrderDelivered`, and `StockReplenished`. Notification Service consumes the applicable events. JPA entities are never event payloads.

## Important constraints

- Do not modify `../shopping-cart-monolitic`.
- Do not create one service per Servlet or a separate admin/payment service.
- Use Java 21 only for backend code.
- Keep data ownership separate and communicate only through REST/events.
- Preserve demo payment semantics; no mandatory external payment provider.
- Do not introduce a full Saga for the initial POC.
- Externalize database, JWT, Kafka, service URL, and SMTP configuration.
- Never copy credentials from the source monolith into the migration.

## Current migration phase

Phases 0-10 are complete. All domain services, Gateway, modular customer/admin React workflows, owned databases, Kafka events, Notification consumers, images, health gates, seed flows, and read-only Kafka monitoring are implemented. The admin workspace supports product create/edit/delete, initial stock and restocking, operational metrics, and order shipment/delivery. Twenty-one Java tests pass across the modules, the frontend production build passes, Kafbat UI is healthy, the configured Kafka-to-Gmail path has delivered a smoke-test email, and customer/admin acceptance has been observed through Gateway. See `PROGRESS.md` for the verified evidence and explicit production-hardening limitations.
