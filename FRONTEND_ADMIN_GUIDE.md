# Frontend and Admin Guide

The React frontend is both the customer storefront and the administrator workspace. It talks only to `/api/**`; Vite or nginx forwards those calls to API Gateway.

## Source structure

```text
frontend/src/
|-- api/                  HTTP client
|-- components/
|   |-- admin/            Product form and inventory rows
|   |-- catalog/          Product cards
|   |-- common/           Badges, headings, fields, loading and toast UI
|   `-- layout/           Header and footer
|-- pages/                Admin, auth, cart, catalog and order screens
|-- utils/                Session and display formatting helpers
|-- App.jsx               State and workflow orchestration
|-- main.jsx              React entry point
`-- styles.css            Shared responsive design system
```

Pages contain screen composition, components contain reusable interface elements, `api/client.js` owns response/error handling, and `App.jsx` coordinates cross-page state and business API calls.

## Customer experience

- Browse a responsive catalog with search, category filters, live inventory badges, and image fallbacks.
- Register or sign in. The JWT session is stored in browser local storage and sent only as a bearer token on protected API calls.
- Add available products, change quantities within current availability, remove cart lines, and place a cash-on-delivery order.
- Review order items, totals, timestamps, and lifecycle status under **Orders**.
- A `PLACED` order can be cancelled. The current POC cancellation does not restore confirmed inventory; see `PROGRESS.md` before treating this as production behavior.

## Sign in as an administrator

Seed users are created when `SEED_USERS_ENABLED=true`. Use the values configured in `.env`:

```text
SEED_ADMIN_EMAIL
SEED_ADMIN_PASSWORD
```

After login, an account with the `ADMIN` role is sent to the administrator workspace. The Admin navigation item is never shown to a customer, and every write operation is also enforced by backend method security.

## Add a product

1. Open **Admin > Products**.
2. Complete **Add a product**:
   - **Product name**: storefront title, up to 160 characters.
   - **Category**: category/filter label, up to 80 characters.
   - **Price (INR)**: positive decimal value.
   - **Description**: required product description, up to 2,000 characters.
   - **Image URL**: required absolute image URL. A styled initial is shown if the image cannot load.
   - **Initial stock**: optional non-negative starting quantity.
3. Select **Create product**.

Creation is a two-step domain operation: Catalog creates the metadata, then Inventory receives the optional initial stock. The new listing appears immediately after both calls succeed.

## Edit or delete a product

- Select **Edit** in a product row, update the catalog fields, then select **Save changes**.
- Select **Delete** and confirm the browser prompt to permanently remove the catalog product.

Deleting catalog metadata does not erase historical order-line snapshots. Avoid deleting a product that is still used by active carts or operational workflows.

## Restock inventory

In **Admin > Products**, enter a positive quantity beside the product and select **Add stock**. Restocking adds to the current available quantity; it does not replace it. The badge changes immediately, and products with fewer than five units appear in the Overview attention list.

## Fulfil orders

Open **Admin > Orders**:

1. For a `PLACED` order, select **Mark shipped**.
2. For a `SHIPPED` order, select **Mark delivered**.
3. Terminal `DELIVERED` and `CANCELLED` orders have no further UI action.

Each accepted transition is persisted by Order Service and emits a Kafka lifecycle event for Notification Service.

## Run the frontend with hot reload

Start the backend stack first, then run:

```powershell
Set-Location frontend
npm ci
$env:VITE_DEV_GATEWAY_URL = "http://localhost:8080"
npm run dev
```

Open `http://localhost:5173`. Change the Gateway URL to `http://localhost:8090` when `API_GATEWAY_HOST_PORT=8090` is used.

## Build the frontend

```powershell
Set-Location frontend
npm ci
npm test
npm run build
```

The optimized output is written to `frontend/dist`. The Docker image builds the same assets and serves them from nginx.

## Troubleshooting

- **Sign-in works but Admin is missing**: confirm the account has the `ADMIN` role and sign out/in again to replace the stored token.
- **API requests fail in Vite**: verify `VITE_DEV_GATEWAY_URL` uses the exposed Gateway host port and that Gateway is healthy.
- **Product is created but has no stock**: restock it from **Admin > Products**. Catalog metadata and Inventory quantities are intentionally owned by separate services.
- **Image is not displayed**: confirm the URL is directly accessible by the browser. The initial-based fallback is intentional.
- **Buttons are disabled**: a request may be running, the product may be out of stock, or the order may already be in a terminal state.
