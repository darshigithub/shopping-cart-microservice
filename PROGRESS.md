# Current Phase

Payment + Notification + Product Data Enhancement

# Completed

- [x] Phase 0 monolith analysis, traceability, target architecture, and migration decisions
- [x] Created a Java 21 Maven reactor with independently buildable Gateway and service projects
- [x] Bootstrapped User, Catalog, Inventory, Cart, Order, and Notification Spring Boot applications
- [x] Added layered package foundations and consistent starter error-response handling
- [x] Added OpenAPI/Swagger and Actuator health support to every business service
- [x] Added a Spring Cloud Gateway with domain routes, CORS, and routed service health probes
- [x] Created the React 19.3.0/Vite 8.3.0 frontend foundation and production nginx image
- [x] Created MySQL 8.4.11 initialization for five owned databases and least-privilege service users
- [x] Created Kafka 4.3.1 KRaft infrastructure and idempotent initialization for three domain-event topics
- [x] Added environment conventions, secret placeholders, Dockerfiles, health checks, and Compose dependencies
- [x] Enforced Java 21 in Maven and Java 21 in every backend build/runtime container
- [x] Verified all Java modules on JDK 21; 21 tests pass across Gateway and the six services
- [x] Verified frontend dependency installation, test command, and production build
- [x] Built all eight application container images
- [x] Started the complete isolated Compose foundation; MySQL, Kafka, six services, Gateway, and frontend became healthy
- [x] Verified five databases, three Kafka topics, all six OpenAPI documents, Gateway routing, and frontend-to-Gateway proxying
- [x] Kept all migration work inside `shopping-cart-microservice`; the source monolith was not edited
- [x] Phase 2 User/Auth: registration/login/profile APIs, BCrypt password hashes, CUSTOMER/ADMIN roles, seed users, structured errors, signed JWT issuance, service-side JWT authorization, and `UserRegistered` event publishing
- [x] Gateway JWT validation for protected `/api/**` routes while retaining public login/registration/catalog reads
- [x] Phase 3 Catalog: stock-free product metadata persistence, public list/search/filter/detail/category APIs, ADMIN-only CRUD, seed products, OpenAPI, and Catalog-side JWT validation
- [x] Phase 4 Inventory: independent stock persistence, atomic pessimistic-lock reservations, confirmation/release/expiry transitions, admin restock, back-in-stock subscriptions, `StockReplenished` Kafka publication, and local seed data
- [x] Cart persistence/API foundation: JWT owner isolation, cart line uniqueness, Catalog/Inventory REST enrichment, current totals, and checkout clear-cart endpoint
- [x] Order checkout foundation: authoritative Catalog snapshots, Inventory reserve/confirm/release orchestration, immutable order lines/totals, and authenticated customer order history
- [x] Order lifecycle endpoints: customer cancellation ownership checks plus ADMIN order listing, shipping, and delivery transitions
- [x] Notification foundation: Kafka consumers for user/inventory/order topics, in-memory event-ID deduplication, optional SMTP delivery, and structured log fallback
- [x] Order lifecycle Kafka events for confirmation, cancellation, shipment, and delivery, published after database commit with notification-safe payloads
- [x] Responsive React customer flow through Gateway: registration/login, token persistence, searchable/filterable stock-aware catalog, cart mutations, demo checkout, and order history
- [x] Role-aware React ADMIN workspace with overview metrics, product creation/editing/deletion, initial inventory and restocking, order listing, shipment, and delivery
- [x] Added dedicated frontend/admin documentation plus explicit Vite local-development and complete Docker run instructions
- [x] Refactored the frontend from one large file into `api`, `components`, `pages`, and `utils` modules while preserving the verified workflows
- [x] Added pinned Kafbat UI v1.5.0 in localhost-only read-only mode for topics, messages, offsets, and consumer-lag monitoring
- [x] Enabled and verified the configured Gmail SMTP path with a real `user-events` Kafka smoke test and redacted reusable test script
- [x] Added critical-path tests for Inventory reserve/confirm and insufficient stock, Cart totals, and Order checkout orchestration
- [x] Added explicit Kafka producer/consumer infrastructure required by the Spring Boot 4 service configuration
- [x] Corrected secured service exception handling so method-security denials return structured HTTP 403 responses
- [x] Rebuilt all eight images and verified `docker compose up -d --build` after a preserved-volume `docker compose down`
- [x] Verified every container health check, all six OpenAPI documents, Gateway routing, and the React/nginx entrypoint after restart
- [x] Completed seeded customer login/cart/checkout/history and ADMIN list/ship/deliver acceptance flows through Gateway
- [x] Verified checkout inventory accounting, persisted order history after restart, database-per-service grants, and Kafka Notification fallback delivery

# In Progress

- [x] Payment Service integration: separate payment database, safe metadata, mock processor, JWT-protected APIs, and payment-events
- [x] Checkout success/failure integration: confirm and clear cart only after successful payment; release inventory and retain cart on failure
- [x] Repeatable product and inventory seed expansion plus frontend payment-method selection
- [x] Payment-failure HTML email template and order-event routing
- [x] Verified SMTP welcome and order-confirmation notification delivery in the running Docker stack
- [x] Verified ADMIN fulfillment transition from CONFIRMED -> SHIPPED -> DELIVERED through the Gateway

# Pending

- [ ] End-to-end validation
- [ ] Complete payment-service and notification-template test coverage

- [x] Phase 2 - User/Auth Service, roles, JWT issuance/validation, and seed users
- [x] Phase 3 - Catalog Service business APIs and seed products
- [x] Phase 4 - Inventory Service reservations and stock management
- [x] Phase 5 - Cart Service business APIs and totals
- [x] Phase 6 - Order Service and synchronous checkout orchestration
- [x] Phase 7 - Kafka domain publishers/consumers and Notification behavior
- [x] Phase 8 - Functional customer/admin React screens
- [x] Phase 9 - Full business-flow Docker integration and seed data
- [x] Phase 10 - Automated and end-to-end acceptance verification

# Known Issues

- The source repository already had modified and untracked user-owned files before migration work began. They remain untouched.
- The source monolith contains plaintext database/SMTP configuration and a hardcoded admin credential. No secret value was copied into this migration directory.
- The monolith was traced statically rather than started because a matching legacy MySQL/Tomcat runtime was not configured; an existing WAR artifact was available as supporting evidence.
- Frontend `npm test` currently has no test files; the modular production Vite build and browser-facing Compose probes pass.
- Notification event-ID deduplication is in memory, and producers do not use a transactional outbox; these remain production-hardening items.
- Customer cancellation changes order state and emits an event but does not restore already-confirmed inventory.
- Checkout reliably releases a reservation before confirmation, but a failure after Inventory confirmation cannot be atomically compensated across services. A durable Saga/outbox and explicit recovery state remain deferred.
- Host port `8080` is unavailable on the verification machine, so acceptance used the supported `API_GATEWAY_HOST_PORT=8090` override; the container still listens on `8080` internally.

# Next Action

No required migration phase remains. The next optional increment is production hardening: durable checkout/cancellation compensation, outbox/inbox processing, and frontend automated tests.
