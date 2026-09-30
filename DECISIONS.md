# Architecture Decision Log

## 2026-09-23 - Preserve the source and build a sibling migration tree

**Decision:** All new artifacts live under `shopping-cart-microservice`; `shopping-cart-monolitic` remains unchanged.

**Reason:** The project is a migration POC and needs a stable before/after comparison.

**Alternatives:** Convert the existing WAR in place; create a different repository immediately.

**Impact:** Migration code and documentation are isolated. Existing user-owned changes and source credentials are not copied or normalized by this work.

## 2026-09-23 - Retain six business bounded contexts

**Decision:** Use User/Auth, Catalog, Inventory, Cart, Order, and Notification. Do not create Servlet-shaped, Admin, or Payment services.

**Reason:** Code inspection shows those capabilities and coupling seams. Admin is authorization over Catalog/Inventory/Order. Existing payment is only a demo checkout form.

**Alternatives:** Product-plus-stock service; service per Servlet; dedicated Admin/Payment services.

**Impact:** Each service is cohesive. Cross-domain operations require explicit REST/event contracts rather than shared Java/database access.

## 2026-09-23 - Move back-in-stock subscription ownership to Inventory

**Decision:** Inventory Service owns requested/out-of-stock subscription state and emits `StockReplenished`; Notification Service delivers messages.

**Reason:** The monolith's `user_demand` lifecycle is driven by stock shortage and replenishment, while message delivery is a separate concern.

**Alternatives:** Keep demand in Catalog; store it in Notification; omit the existing feature.

**Impact:** Catalog remains stock-free. Inventory records subscribers by user/email and product ID without querying user/catalog tables. Event payloads include only delivery/business data needed by Notification.

## 2026-09-23 - Use Spring Boot 4.1.1 and Spring Cloud 2025.1.3 on Java 21

**Decision:** Backend projects target Java 21, Spring Boot 4.1.1, and the Spring Cloud 2025.1.3 BOM for Gateway. Spring-managed Hibernate and related dependency versions are used.

**Reason:** These are stable, officially compatible releases on the inspection date, and Spring Boot 4.1.1 supports Java 21.

**Alternatives:** Spring Boot 3.5.x with Cloud 2025.0.x; pre-release Boot 4.2.

**Impact:** The code uses current Jakarta/Spring APIs. No unrelated Hibernate version is forced. Pre-release dependencies are excluded.

## 2026-09-23 - Use one MySQL container with database-per-service ownership

**Decision:** MySQL 8.4 LTS hosts `user_db`, `catalog_db`, `inventory_db`, `cart_db`, and `order_db`, with service-specific users/permissions.

**Reason:** It demonstrates independent data ownership while keeping local infrastructure simple.

**Alternatives:** Shared application schema; one physical MySQL container per service.

**Impact:** No cross-database joins/foreign keys or direct table access are allowed. IDs are contract values across boundaries.

## 2026-09-23 - Orchestrate initial checkout with REST

**Decision:** Order Service synchronously reads Cart and Catalog, reserves Inventory, creates the order, confirms stock, clears the cart, and then emits `OrderConfirmed`.

**Reason:** Each step needs an immediate outcome for the customer, and the requested POC explicitly prioritizes an understandable working flow over a full Saga.

**Alternatives:** Fully asynchronous choreography; shared database transaction; Kafka request/reply.

**Impact:** Order Service is the workflow coordinator. Reservations are released on pre-confirmation failure. A future Kafka Saga is documented but not required for initial completion.

## 2026-09-23 - Store immutable order item snapshots

**Decision:** Order items persist product ID, product name, unit price, quantity, and line total at checkout.

**Reason:** The monolith joins current Product data for history, causing historical names/images to disappear or change. Old prices must never be recalculated from Catalog.

**Alternatives:** Store only product ID and quantity; query Catalog for every history read.

**Impact:** Order history survives catalog edits/deletion. Catalog is used only while creating the snapshot.

## 2026-09-23 - Use Kafka only for post-commit business facts

**Decision:** Kafka carries user registration, order lifecycle, and stock replenishment events. Login, reads, cart mutations, checkout commands, and reservations remain REST.

**Reason:** Notification reactions do not need to block the command response; core command/query results do.

**Alternatives:** Kafka for every interaction; no messaging.

**Impact:** The POC demonstrates event-driven communication without obscuring synchronous workflows. Event contracts are dedicated DTOs.

## 2026-09-23 - Validate JWT at Gateway and business services

**Decision:** User Service issues signed JWTs. Gateway validates expiry/signature and forwards the Authorization header; each protected service validates the token and enforces role/ownership.

**Reason:** Gateway-only authorization would make direct/internal access fragile, while a full OAuth authorization server is unnecessary for this POC.

**Alternatives:** Trust identity headers from Gateway; session cookies; deploy Keycloak/OAuth infrastructure.

**Impact:** A common environment-provided signing secret/public verification setup is required, but no shared user database or Java entity library is introduced.

## 2026-09-23 - Convert product image blobs to Catalog image URLs

**Decision:** Catalog stores image URLs and seed images are served as application/static assets for the POC.

**Reason:** The target explicitly permits URLs; this avoids copying enormous SQL blobs and keeps Catalog APIs/container seeds understandable.

**Alternatives:** Preserve `LONGBLOB`; add object storage immediately.

**Impact:** Existing product visuals can be reused as seed assets where available. Object storage is a future extension.

## 2026-09-23 - Preserve demo checkout without a Payment Service

**Decision:** Checkout records a simple payment method/status abstraction but calls no external provider and never accepts or stores card data.

**Reason:** The monolith does not process its displayed card fields, and a real payment integration is outside the POC.

**Alternatives:** Stripe/Razorpay; separate no-op Payment Service.

**Impact:** The migrated checkout is behaviorally honest and can later integrate a payment port/service without inflating the first architecture.

## 2026-09-23 - Keep independently buildable services under a thin reactor

**Decision:** Each Java deployable owns a standalone Maven build and Dockerfile. The root Maven POM is only an aggregator, and no shared domain/entity library is introduced. Local infrastructure uses one Compose network, MySQL 8.4.11, and a single-node Kafka 4.3.1 KRaft broker.

**Reason:** Independent builds preserve service boundaries, while a thin reactor still gives developers one Java 21 verification command. KRaft avoids adding ZooKeeper to a POC.

**Alternatives:** A tightly coupled multi-module parent with shared model code; separate repositories immediately; ZooKeeper-based Kafka.

**Impact:** Dependency versions are explicit per service and cross-service contracts must be duplicated deliberately or generated later from APIs. Docker build caches remain service-local, and the infrastructure stays understandable.

## 2026-09-23 - Configure Kafka clients explicitly in producing and consuming services

**Decision:** User, Inventory, and Order define their `ProducerFactory`/`KafkaTemplate` beans, while Notification enables Kafka and defines its String consumer factory and listener-container factory explicitly.

**Reason:** With the selected Spring Boot 4 dependency composition, the raw `spring-kafka` dependency did not create the required producer template or activate listener containers automatically. Health endpoints could still report healthy while no consumer threads existed.

**Alternatives:** Depend on implicit auto-configuration; replace the dependency set with a different starter; remove Kafka from the POC.

**Impact:** Kafka bootstrap servers, serializers, group ID, and offset-reset behavior are visible and testable. Docker acceptance verifies actual publication, partition assignment, and Notification fallback delivery rather than relying on process health alone.

## 2026-09-24 - Monitor local Kafka with read-only Kafbat UI

**Decision:** Add the free open-source Kafbat UI v1.5.0 image to Compose, bind it only to localhost, and configure the application cluster as read-only.

**Reason:** Developers need to see domain-event payloads, partitions, offsets, consumer assignments, and lag without learning Kafka CLI commands or risking accidental topic mutation.

**Alternatives:** Kafka CLI only; AKHQ; Redpanda Console; a paid hosted monitoring service.

**Impact:** `http://localhost:8087` exposes operational Kafka data only on the developer machine. Event payloads can contain email/order information, so the dashboard must not be publicly exposed without authentication and authorization.
