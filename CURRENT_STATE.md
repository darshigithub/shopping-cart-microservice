# Current Monolith State

## Inspection scope

The findings below come from the local `shopping-cart-monolitic` Maven project: `pom.xml`, Java sources under `src/com/shashi`, runtime properties, Servlet annotations, all JSPs under `WebContent`, and `databases/mysql_query.sql`. Existing repository documentation was cross-checked against implementation. The monolith was not changed.

## Packaging and dependencies

- Maven coordinates: `shopping-cart:shopping-cart:0.0.1-SNAPSHOT`
- Packaging: WAR; Java source directory is `src`, web root is `WebContent`
- Compiler source/target: Java 8
- Presentation/runtime: Servlet API 3.1, annotated Servlets, JSP scriptlets, Bootstrap, jQuery, Font Awesome, and Tomcat-style WAR deployment
- Persistence: direct JDBC through a static `DBUtil` connection and MySQL Connector/J 8.0.33
- Mail: Jakarta Mail API 2.1.1 and implementation 2.0.1; Gmail SMTP is hardcoded by the utility apart from repository properties
- Other declared dependencies: JAX-WS API 2.3.1 and Commons Codec 1.15
- Automated tests: none in the source project

`web.xml` only names the application and declares `index.jsp` as the welcome page. Servlet routes come from `@WebServlet` annotations.

## Important packages

| Package | Relevant contents |
|---|---|
| `com.shashi.beans` | `UserBean`, `ProductBean`, `CartBean`, `DemandBean`, `OrderBean`, `OrderDetails`, `TransactionBean` |
| `com.shashi.service` | Interfaces for user, product, cart, demand, order, and transaction behavior |
| `com.shashi.service.impl` | Business logic and SQL combined in JDBC implementations |
| `com.shashi.srv` | HTTP Servlets for auth, product administration, cart changes, checkout, images, shipment, and contact messages |
| `com.shashi.utility` | `DBUtil`, timestamp ID generation, SMTP utilities, and HTML mail templates |
| `com.shashi.constants` | User table/column string constants |

There is no separate DAO/repository layer. Several JSPs instantiate service implementations directly, so presentation, business, and persistence concerns are mixed.

## Servlet inventory

| Route / class | Actual behavior | Target domain |
|---|---|---|
| `/LoginSrv` / `LoginSrv` | Customer credential lookup; hardcoded admin credential branch; creates session attributes | User/Auth |
| `/LogoutSrv` / `LogoutSrv` | Nulls session attributes without invalidating the session | User/Auth / frontend token removal |
| `/RegisterSrv` / `RegisterSrv` | Validates matching passwords, inserts user, triggers registration mail | User/Auth, then Notification event |
| `/AddProductSrv` / `AddProductSrv` | Admin multipart product creation including image blob and initial quantity | Catalog plus Inventory initialization |
| `/UpdateProductSrv` / `UpdateProductSrv` | Updates product metadata, price, and quantity; stock increase sends demand mail | Catalog and Inventory; Notification reacts to event |
| `/RemoveProductSrv` / `RemoveProductSrv` | Deletes product, then attempts cart cleanup | Catalog; dependent services validate stale references independently |
| `/ShowImage` / `ShowImage` | Streams product blob or a fallback file | Catalog image URL/static asset delivery |
| `/AddtoCart` / `AddtoCart` | Adds/decrements a product, caps at current stock, records shortage demand | Cart plus Inventory availability/subscription |
| `/UpdateToCart` / `UpdateToCart` | Sets cart quantity, caps at stock, records shortage demand | Cart plus Inventory availability/subscription |
| `/OrderServlet` / `OrderServlet` | Accepts only the displayed amount and invokes demo checkout | Order orchestration |
| `/ShipmentServlet` / `ShipmentServlet` | Changes one order line to shipped and sends mail | Order, then Notification event |
| `/fansMessage` / `FansMessage` | Sends footer contact feedback to a fixed mailbox | Notification/contact adapter; non-critical acceptance flow |

## JSP screens and workflows

| JSP | Relevant behavior | Migration screen/capability |
|---|---|---|
| `index.jsp` | Public product list, search, category filter, image display | Product listing/search |
| `login.jsp` | Customer/admin type selection and login form | Login |
| `register.jsp` | Customer registration form | Registration |
| `userHome.jsp` | Authenticated catalog with add/remove cart actions | Product listing |
| `cartDetails.jsp` | Reads cart/products, calculates line and cart totals, changes quantities | Cart |
| `payment.jsp` | Demo card-like form; Java receives only `amount` | Checkout |
| `orderDetails.jsp` | Customer order history from cross-table join | Orders |
| `userProfile.jsp` | Read-only customer details | User profile |
| `adminViewProduct.jsp` | Product browse/filter and update/remove actions | Admin product management |
| `addProduct.jsp`, `removeProduct.jsp`, `updateProductById.jsp`, `updateProduct.jsp` | Product administration forms | Admin product management and inventory update |
| `adminStock.jsp` | Current quantity and aggregate sold quantity | Admin inventory management |
| `unshippedItems.jsp`, `shippedItems.jsp` | Admin order lines, user/address lookup, shipment action | Admin order management |
| `adminHome.jsp` | Navigation to product administration pages | Admin navigation |
| `header.jsp` | Role-specific navigation, category links, and cart quantity | React layout/navigation |

The required product details screen does not exist as a dedicated JSP; product cards show the available name, description, price, image, and stock information. The React migration will add a route using the same data.

## Database schema

The single schema is named `shopping-cart`. It contains:

| Table | Important columns and keys | Current responsibility |
|---|---|---|
| `user` | `email` PK, name, mobile, address, pincode, plaintext password | Identity and customer profile |
| `product` | `pid` PK, name/type/info/price, quantity, image `LONGBLOB` | Catalog and inventory combined |
| `usercart` | username FK, product FK, quantity; no PK/unique constraint | Cart |
| `user_demand` | `(username, prodid)` composite PK, quantity | Back-in-stock demand |
| `orders` | `(orderid, prodid)` composite PK, quantity, line amount, shipped flag | Order lines and shipment state |
| `transactions` | `transid` PK/FK to order ID, username FK, time, client-supplied total | Order header/demo transaction |

The seed script contains 22 electronics products across `camera`, `cooler`, `fan`, `laptop`, `mobile`, `speaker`, `tablet`, and `tv`, plus one customer, one admin row, a sample cart, demand, transaction, and order. The visible navigation exposes only mobile, TV, laptop, camera, speaker, and tablet categories.

## Verified business workflows

### Registration and authentication

Registration checks duplicate email, inserts a six-column user row, and attempts an email. Customer login compares email and plaintext password in SQL. Admin login does not read the user table; the credential is hardcoded in `LoginSrv`. Successful login stores username, plaintext password, role type, and for customers the user bean in the HTTP session.

### Catalog and product administration

All product reads come from `ProductServiceImpl`: list all, case-insensitive substring type filter, case-insensitive search across type/name/description, details, image, price, and quantity. Admins can create, edit, or delete products. A product update preserves the existing image. Categories are free-form `ptype` strings, not a separate table.

### Inventory and back-in-stock demand

Stock is `product.pquantity`; there is no reserved quantity. Cart code checks the current value and caps a requested cart quantity. Any shortage is recorded in `user_demand`. Increasing quantity through the admin product update reads every demand row for that product, synchronously sends availability email, and deletes the demand row regardless of delivery outcome handling.

### Cart

A cart is the set of `usercart` rows for an email. The application supports add/increment, decrement/remove, direct quantity update, item count, and total quantity. JSP code calculates money totals from the current catalog price. Adding to cart does not reduce stock, which is behavior to preserve.

### Demo checkout and order

`payment.jsp` displays card-like fields, but they have no backend names and are not processed. The browser-supplied total is sent to `OrderServlet`. `OrderServiceImpl.paymentSuccess` reads the cart and, for each line, reads the current price, inserts an order line, deletes the cart line, and decrements product quantity. It then inserts a transaction row and sends confirmation email.

This sequence has no database transaction, reservation, atomic stock predicate, or rollback. Partial orders and negative inventory are possible. New Order Service must calculate the authoritative total itself, store product name/unit-price snapshots, and use Inventory reservations.

### Order history, shipment, and delivery

Customer history joins `orders`, `transactions`, and current `product` data. A `shipped` integer distinguishes placed (`0`) from shipped (`1`). Admin lists all order lines and marks an individual line shipped. No delivered or cancelled state exists. Delivery and cancellation are required target enhancements. `ShipmentServlet` checks only that a role exists, not that it is ADMIN; target authorization must correct this.

### Email

Mail is synchronous and embedded in registration, checkout, shipment, restock, and footer feedback paths. SMTP configuration is stored in the source repository. The migration must never copy those values: it will use environment variables and a console/log fallback.

## Traceability: monolith to bounded context

| Old Servlet / service / JSP / table | Business capability | Target service |
|---|---|---|
| `LoginSrv`, `LogoutSrv`, `RegisterSrv`, `UserServiceImpl`, `login.jsp`, `register.jsp`, `user` | Identity, registration, login, profile, roles | User Service |
| `ProductServiceImpl` catalog methods, `ShowImage`, `index.jsp`, `userHome.jsp`, `adminViewProduct.jsp`, product metadata columns | Product browse/detail/search/filter, category, pricing, images, CRUD | Catalog Service |
| `ProductServiceImpl` quantity/sell methods, `adminStock.jsp`, `product.pquantity` | Available stock, decrement, restock | Inventory Service |
| `user_demand`, `DemandServiceImpl`, shortage branches in cart code | Back-in-stock subscription state | Inventory Service |
| `CartServiceImpl`, `AddtoCart`, `UpdateToCart`, `cartDetails.jsp`, `usercart` | Add/remove/update cart and calculate totals | Cart Service |
| `OrderServlet`, `OrderServiceImpl.paymentSuccess`, `payment.jsp` | Demo checkout orchestration | Order Service |
| `orders`, `transactions`, `OrderBean`, `TransactionBean` | Order header/lines, totals, product snapshots | Order Service |
| `orderDetails.jsp`, `getAllOrderDetails` | Customer order history | Order Service |
| `ShipmentServlet`, `unshippedItems.jsp`, `shippedItems.jsp`, shipped flag | Admin fulfillment/status | Order Service |
| `MailMessage.registrationSuccess` | Registration notification | User event -> Notification Service |
| Transaction/shipment mail helpers | Order confirmation/shipment notification | Order events -> Notification Service |
| Restock mail helper | Back-in-stock notification | Inventory event -> Notification Service |
| `FansMessage` | Contact message delivery | Notification Service REST adapter or documented POC follow-up |
| Admin JSP checks and hardcoded admin branch | Administrative access | ADMIN role enforced by existing domain services; no Admin Service |

## Relevant defects the migration must not reproduce

- Plaintext and hardcoded credentials, secrets committed in configuration, and passwords stored in sessions
- JSP scriptlets containing authorization, totals, and service calls
- One static JDBC connection with disabled connection close behavior
- One shared schema and direct cross-domain joins
- No checkout transaction/compensation and a non-atomic stock decrement
- Client-controlled checkout total and current-price/current-name order history
- Timestamp IDs with one-second collision risk
- Missing uniqueness on cart user/product rows
- Incomplete admin authorization on shipment and repeated ad hoc access checks
- String status/sentinel error handling, `printStackTrace`, and no consistent validation/error model
- Product delete behavior coupled directly to cart rows and blocked unpredictably by foreign keys
