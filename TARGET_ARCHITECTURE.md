# Target Architecture

## Context boundaries

The requested six business contexts fit the inspected monolith and are retained. They are domains, not Servlet wrappers.

| Component | Responsibility | Owned data |
|---|---|---|
| API Gateway | Route `/api/**`, central browser CORS, validate/forward JWT; no business logic | None |
| User Service | Registration, login, BCrypt password hashing, CUSTOMER/ADMIN roles, profile | `user_db` |
| Catalog Service | Product metadata, category values, descriptions, prices, image URLs, search/filter, product CRUD | `catalog_db` |
| Inventory Service | Available/reserved quantity, reservations, confirmation/release, restock, out-of-stock subscriptions | `inventory_db` |
| Cart Service | Per-user cart lines, quantity changes, totals using captured/current catalog responses, clear cart | `cart_db` |
| Order Service | Checkout orchestration, authoritative totals, immutable item snapshots, order history/status/cancellation/fulfillment | `order_db` |
| Notification Service | Consume domain events; SMTP delivery or structured log fallback | None for initial POC |
| React frontend | Customer and admin UI; calls only the gateway | Browser state only |

Back-in-stock demand is the only refined ownership point: the monolith stores it in `user_demand` and triggers email from Product code. In the target, Inventory owns subscription state because it detects replenishment; Notification owns delivery after `StockReplenished`.

## System view

```mermaid
flowchart TD
    Browser[React frontend] --> Gateway[API Gateway]

    Gateway --> User[User Service]
    Gateway --> Catalog[Catalog Service]
    Gateway --> Inventory[Inventory Service]
    Gateway --> Cart[Cart Service]
    Gateway --> Order[Order Service]

    Cart -->|REST: product/price validation| Catalog
    Cart -->|REST: availability display/check| Inventory
    Order -->|REST: cart snapshot/clear| Cart
    Order -->|REST: product snapshot validation| Catalog
    Order -->|REST: reserve/confirm/release| Inventory

    User -->|UserRegistered| Kafka[(Kafka)]
    Order -->|Order events| Kafka
    Inventory -->|StockReplenished| Kafka
    Kafka --> Notification[Notification Service]

    User --> UserDB[(user_db)]
    Catalog --> CatalogDB[(catalog_db)]
    Inventory --> InventoryDB[(inventory_db)]
    Cart --> CartDB[(cart_db)]
    Order --> OrderDB[(order_db)]
```

## Synchronous communication

REST is used when the caller needs the result before continuing:

- Gateway routes authentication, catalog, inventory, cart, order, and admin requests.
- Cart Service requests product data and availability only when needed; it never reads catalog/inventory tables.
- Order Service reads an authoritative cart snapshot and product details, reserves stock, persists the order, confirms the reservation, and clears the cart.
- User identity comes from validated JWT claims; services do not synchronously query User Service merely to authorize every request.

Internal service URLs are environment variables. Browser-facing Docker Compose publishes only the frontend and gateway; business service ports may be exposed to the host for local Swagger access when necessary but are not called directly by React.

## Checkout sequence

```mermaid
sequenceDiagram
    actor Customer
    participant UI as React
    participant G as API Gateway
    participant O as Order Service
    participant C as Cart Service
    participant P as Catalog Service
    participant I as Inventory Service
    participant K as Kafka
    participant N as Notification Service

    Customer->>UI: Confirm demo checkout
    UI->>G: POST /api/orders/checkout + JWT
    G->>O: Forward command and identity
    O->>C: GET user cart
    C-->>O: Cart lines
    O->>P: Resolve product names and prices
    P-->>O: Product snapshots
    O->>I: POST reservation for all lines
    alt stock unavailable
        I-->>O: 409 with unavailable products
        O-->>G: Meaningful checkout rejection
        G-->>UI: 409 response
    else stock reserved
        I-->>O: Reservation ID
        O->>O: Persist order and item snapshots
        O->>I: Confirm reservation
        O->>C: Clear cart
        O->>K: OrderConfirmed event
        K-->>N: Consume event
        N->>N: SMTP send or log fallback
        O-->>G: Created order
        G-->>UI: 201 response
    end
```

If order persistence fails before stock confirmation, Order Service releases the reservation. The POC cannot atomically compensate a failure after Inventory confirms stock, and it does not yet persist a recovery state for that narrow window. Durable recovery through an outbox/Saga is an explicit hardening item rather than hidden behavior.

## Events

| Topic | Producer | Event types | Primary consumer/reason |
|---|---|---|---|
| `user-events` | User Service | `UserRegistered` | Notification sends registration message |
| `order-events` | Order Service | `OrderConfirmed`, `OrderCancelled`, `OrderShipped`, `OrderDelivered` | Notification sends lifecycle messages |
| `inventory-events` | Inventory Service | `StockReplenished` | Notification informs subscribed customers |

Every event has `eventId`, `eventType`, `occurredAt`, aggregate ID, and the minimum notification/business payload. Events use dedicated DTOs, never entities. The initial POC uses at-least-once delivery semantics, so Notification consumers deduplicate by event ID in memory/logging or tolerate repeat delivery; persistent inbox/outbox is a future hardening step.

## Authentication and authorization

```mermaid
sequenceDiagram
    actor User
    participant UI as React
    participant G as Gateway
    participant U as User Service
    participant S as Business Service

    User->>UI: Submit email/password
    UI->>G: POST /api/auth/login
    G->>U: Route login
    U-->>UI: Signed JWT with user ID/email/roles
    UI->>G: Request + Authorization: Bearer JWT
    G->>G: Validate signature/expiry
    G->>S: Forward Authorization header
    S->>S: Validate JWT and authorize role/ownership
```

- Passwords are BCrypt hashes.
- JWT signing material comes from environment variables and is shared only with components that validate tokens.
- Services enforce resource ownership and `ROLE_ADMIN` on admin mutations; gateway checks are not the only authorization layer.
- Admin is a seeded User Service role, not a service.
- Logout is client token removal for the POC; refresh/revocation infrastructure is out of scope.

## Data ownership and migration shape

- User identifiers are stable IDs; email remains a unique login/contact value rather than a cross-database foreign key.
- Catalog stores product metadata and `imageUrl`, not inventory quantity or image blobs.
- Inventory keys records by external `productId` without a cross-database FK.
- Cart stores product IDs and quantities. API responses enrich lines through Catalog; stale/deleted products are reported explicitly.
- Order items store `productId`, `productName`, `unitPrice`, `quantity`, and line total snapshots. Historical reads never depend on Catalog.
- No cross-database foreign keys or SQL joins exist.

## Docker topology

```mermaid
flowchart LR
    Host -->|HTTP| Frontend[frontend container]
    Host -->|API/Swagger routing| Gateway[api-gateway container]
    Gateway --> Services[service containers]
    Services --> MySQL[(MySQL 8.4: five databases)]
    Services --> Kafka[(Kafka 4.3 KRaft)]
    Kafka --> Notification[notification-service]
```

Docker Compose will provide health checks, service-name DNS, separate database credentials, Kafka bootstrap configuration, and environment-driven secrets. The preferred final startup command is `docker compose up --build`.

## Deferred enhancements

- Kafka-driven Saga (`OrderCreated` -> inventory accepted/rejected -> order transition)
- Transactional outbox/inbox and persistent notification delivery history
- Real payment provider behind an optional Payment Service
- Refresh-token rotation and revocation
- Object storage/CDN for product media
- Distributed tracing and production observability stack
- Separate physical database servers
