# Migration Plan

Each phase is complete only after its implementation compiles, relevant tests pass, and the result is recorded in `PROGRESS.md`.

## Phase 0 - Analyze monolith

**Objective:** Establish verified behavior and traceability before writing microservices.

**Main work:** Inspect Maven configuration, packages, Servlets, JSPs, JDBC implementations, schema/seed data, authentication, catalog, stock, cart, checkout, order, fulfillment, email, and admin flows. Select compatible target versions. Create the migration context files.

**Completion criteria:** Current behavior and defects are documented; every important old capability maps to a target domain; boundaries and meaningful decisions are recorded; original files are unchanged.

## Phase 1 - Bootstrap foundation

**Objective:** Create the Java 21/React workspace and infrastructure skeleton without adding business logic to the gateway.

**Main work:** Create Maven projects, React/Vite project, Dockerfiles, Compose services, MySQL initialization for five databases, Kafka KRaft, environment conventions, health endpoints, Gateway routes/CORS, base error response conventions, and build scripts where useful.

**Completion criteria:** Every project builds on Java 21/Node 24; base containers start; Gateway health/routing smoke tests pass; secrets are externalized; no service shares tables or source entities.

## Phase 2 - User/Auth service

**Objective:** Replace hardcoded/session/plaintext authentication.

**Main work:** User/profile/role entities and repository, registration/login/profile APIs, Bean Validation, BCrypt, JWT issuance/validation, CUSTOMER/ADMIN authorization, OpenAPI, seed users, global exception handling, tests, and `UserRegistered` producer contract.

**Completion criteria:** Registration and login tests pass; duplicate and invalid credentials return structured errors; JWT protects profiles/admin access; seeded customer/admin can authenticate; password values are hashes.

## Phase 3 - Catalog service

**Objective:** Extract product metadata and product administration independently of stock.

**Main work:** Product/category model, image URL strategy, list/details/search/filter/create/update/delete APIs, admin authorization, seed products, OpenAPI, validation/errors, repository/service/controller tests.

**Completion criteria:** Public browse/search/filter/detail and protected CRUD work through REST; Catalog has no stock column; tests and service build pass.

## Phase 4 - Inventory service

**Objective:** Own stock state and safe checkout reservations.

**Main work:** Inventory/reservation/subscription models, availability API, atomic reserve, confirm, release, restock, admin authorization, optimistic/pessimistic locking appropriate for the POC, expiration rules, `StockReplenished` event, seed quantities, tests.

**Completion criteria:** Concurrent/competing reservation cases cannot oversell; reservation lifecycle and restock work; inventory is independent of Catalog tables; critical tests pass.

## Phase 5 - Cart service

**Objective:** Migrate per-user cart behavior without reserving stock.

**Main work:** Cart/item persistence, authenticated ownership, add/update/remove/clear APIs, Catalog/Inventory client calls as required, total calculation, stale product/error handling, tests and OpenAPI.

**Completion criteria:** Cart quantities and totals are correct; adding does not reserve inventory; one logical row per cart/product is enforced; APIs and tests pass.

## Phase 6 - Order service

**Objective:** Implement understandable synchronous checkout and durable order snapshots.

**Main work:** Order/order-item/status persistence, REST clients for Cart/Catalog/Inventory, reserve-create-confirm-clear orchestration with release on failure, authoritative total, order history, cancellation, admin list/ship/deliver commands, tests and OpenAPI.

**Completion criteria:** Success and unavailable-stock paths are verified; old prices/names remain stable; customer ownership and admin status operations work; no cross-service table access exists.

## Phase 7 - Kafka and Notification service

**Objective:** Demonstrate genuine asynchronous reactions without replacing synchronous commands.

**Main work:** Kafka topic/configuration, explicit event DTOs, publish user/order/inventory events, Notification consumers, SMTP environment support, log fallback, consumer tests, and optional contact-message adapter.

**Completion criteria:** At minimum `OrderConfirmed` is produced and consumed end to end; shipment and replenishment notifications work; broker downtime and SMTP absence are visible rather than silently faked.

## Phase 8 - React frontend

**Objective:** Replace required JSP workflows with a functional browser UI through Gateway only.

**Main work:** Authentication/token state, login, registration, catalog list/detail/search/filter, cart, checkout, customer orders/profile, admin product/inventory/order screens, error/loading states, lightweight Bootstrap/CSS, frontend tests where valuable.

**Completion criteria:** Required customer/admin screens call only Gateway and complete their API workflows; no JSP or monolith runtime is required.

## Phase 9 - Docker Compose integration

**Objective:** Make the complete POC start consistently with one command.

**Main work:** Multi-stage images, service networking, environment variables, health checks, dependency readiness, database/bootstrap/seed behavior, Kafka startup, CORS, host port policy, `.env.example`, and integration fixes.

**Completion criteria:** A clean `docker compose up --build` starts MySQL, Kafka, all services, Gateway, and frontend; health checks settle; seeded flows are immediately usable; `docker compose down` is documented.

## Phase 10 - End-to-end verification

**Objective:** Prove migration completeness and hand off a reproducible POC.

**Main work:** Run automated tests, perform the specified customer and admin acceptance scenarios, inspect database ownership and events/logged notifications, verify Swagger URLs, test clean restart, finalize README/context/decisions/progress.

**Completion criteria:** Customer registration-to-order-history and admin product-to-delivery workflows pass; Kafka notifications are observed; tests are green; documentation matches the running system; known limitations are explicit.
