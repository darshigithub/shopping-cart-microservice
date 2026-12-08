# Frontend and Admin Guide

The React frontend is both the customer storefront and the administrator workspace. It communicates exclusively with `/api/**`; Vite or nginx forwards those calls to the API Gateway.

## Source structure

```text
frontend/src/
|-- api/                  HTTP client and gateway error handling
|-- components/
|   |-- admin/            Admin sidebar, overview KPI cards, product/inventory tables, and modals
|   |-- catalog/          Product card and detailed product preview modal
|   |-- common/           Design system primitives, SVG icons, badges, modals, and toasts
|   `-- layout/           Responsive storefront header and retail footer
|-- pages/                Admin workspace, auth, cart, catalog, and order history screens
|-- utils/                Session storage and currency/date formatting helpers
|-- App.jsx               Application orchestration, route coordination, and notifications
|-- main.jsx              React entry point
`-- styles.css            Contemporary small-business design system tokens and styling
```

Pages contain screen composition, components contain reusable interface elements, `api/client.js` owns response/error handling, and `App.jsx` coordinates cross-page state and business API calls.

## Customer experience

- **Catalog browsing**: Responsive product grid with instant search (clearable), category filter pills, stock availability badges, and image fallback initial cards.
- **Product details**: View high-resolution preview, full item description, live stock levels, and custom quantity selector before adding to cart.
- **Authentication**: Split registration and sign-in cards with password visibility toggle (`Show/Hide`), inline input validation, and clear error banners. Session JWT is stored in local storage and sent only as a bearer token.
- **Shopping cart**: Review units, increment or decrement within verified available stock limits, remove lines, and view transparent subtotal/total calculations.
- **Checkout**: Choose Cash on Delivery (COD), UPI, Card, or Net Banking mock authorization. Prevents duplicate submissions while payment is processed.
- **Orders & tracking**: Visual order progress stepper (Placed → Shipped → Delivered), item summaries, and accessible cancellation confirmation for `PLACED` or `CONFIRMED` orders.

## Sign in as an administrator

Seed users are created when `SEED_USERS_ENABLED=true`. Use the values configured in `.env`:

```text
SEED_ADMIN_EMAIL
SEED_ADMIN_PASSWORD
```

After sign-in, accounts with the `ADMIN` role can access the dedicated administrator workspace via the header link. Role-based navigation is strictly verified on the backend with method security on every write operation.

## Admin workspace features

### 1. Overview dashboard
- **KPI summary cards**: Total catalog products, low-stock items (< 5 units), out-of-stock items (0 units), and orders awaiting fulfillment or delivery.
- **Delivered revenue**: Total volume calculated from delivered customer orders.
- **Actionable attention lists**: Direct quick-actions to restock products or transition pending orders with convenient navigation links.

### 2. Product management (`Admin > Products`)
- Add product modal with live image URL preview, character counters (name ≤ 160, category ≤ 80, description ≤ 2000), decimal price validation, and optional initial stock.
- Two-step creation workflow: Catalog creates metadata, then Inventory receives initial stock. If inventory initialization fails, explicit feedback informs the admin that the product listing exists and can be restocked.
- Edit catalog details and delete listings with accessible confirmation dialogs.

### 3. Inventory control (`Admin > Inventory`)
- Dedicated stock management table with stock health filter tabs: All, Healthy (≥ 5), Low Stock (1–4), and Out of Stock (0).
- Restock quantity input (positive integer) that safely adds to current inventory without replacing it.

### 4. Order fulfillment (`Admin > Orders`)
- Order queue with status filter tabs (Awaiting Shipment, In Transit, Delivered, Cancelled) and Order ID search.
- Expandable line-item breakdown to inspect order details.
- Operational lifecycle transitions:
  - `PLACED` / `CONFIRMED` → **Mark Shipped**
  - `SHIPPED` → **Mark Delivered**
- Confirmation dialogs protect against accidental transitions, and successful updates emit Kafka notification events.

## Run the frontend with hot reload

Start the backend stack first, then run:

```powershell
Set-Location frontend
npm ci
$env:VITE_DEV_GATEWAY_URL = "http://localhost:8080"
npm run dev
```

Open `http://localhost:5173`. Change the Gateway URL to `http://localhost:8090` when `API_GATEWAY_HOST_PORT=8090` is used.

## Build and test the frontend

```powershell
Set-Location frontend
npm ci
npm test
npm run build
```

- `npm test` executes the native Node.js test runner covering formatting, admin metrics, cart validations, and API route safety.
- `npm run build` compiles production assets into `frontend/dist`.

## Troubleshooting

- **Sign-in works but Admin is missing**: confirm the account has the `ADMIN` role and sign out/in again to replace the stored token.
- **API requests fail in Vite**: verify `VITE_DEV_GATEWAY_URL` uses the exposed Gateway host port and that Gateway is healthy.
- **Product is created but has no stock**: restock it from **Admin > Inventory**. Catalog metadata and Inventory quantities are intentionally owned by separate services.
- **Image is not displayed**: confirm the URL is directly accessible by the browser. The initial-based fallback is intentional.
- **Buttons are disabled**: a request may be running, the product may be out of stock, or the order may already be in a terminal state.
