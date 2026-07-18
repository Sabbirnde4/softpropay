# Admin Dashboard Plan — DigitalStore BD

## 1. Enable backend (Lovable Cloud)
Provisions database, auth, and server functions. All admin data lives here going forward.

## 2. Database schema (migration)
```text
profiles              → id (uuid, FK auth.users), full_name, phone, created_at
app_role (enum)       → 'admin' | 'user'
user_roles            → user_id, role (unique per pair)
has_role() function   → security-definer role check (avoids RLS recursion)
categories            → id, slug, name, description, icon, sort_order
products              → id, slug, title, brand, category_id, short_description,
                        description, logo_url, starting_price, original_price,
                        availability, is_featured, is_verified, badge, rating,
                        review_count, features[], requirements[], created_at
product_packages      → id, product_id, name, duration, price, original_price
orders                → id, order_reference, customer_name, phone, email,
                        preferred_contact, delivery_method, total_amount,
                        status ('pending'|'paid'|'delivered'|'cancelled'),
                        payment_method, txn_id, note, created_at
order_items           → id, order_id, product_id, package_id, title, quantity,
                        unit_price, snapshot(jsonb)
coupons               → code, discount_type, discount_value, active,
                        expires_at, min_order
payment_methods       → id, name, type, number, account_type, holder,
                        instructions[], active, color
site_settings         → single row (contact info, banners, socials)
```
- RLS enabled everywhere
- Public SELECT on products/categories/packages/payment_methods
- Admin-only write/read on orders, coupons, settings via `has_role(auth.uid(),'admin')`
- Orders: customers can create; only admins can view/update

## 3. Auth
- `/auth` — email + password sign-in/sign-up page
- `_authenticated/` layout gates admin area
- `_authenticated/admin/` layout additionally checks `has_role(uid,'admin')` via server fn; non-admins get "Access denied"
- On first sign-up: no admin role granted. First admin is bootstrapped via a one-time server function `promoteFirstAdmin()` (safe: only works when zero admins exist)

## 4. Admin routes
```text
/admin                    → Dashboard overview (KPIs + charts + recent orders)
/admin/products           → Table: list, search, filter by category
/admin/products/new       → Create product + packages
/admin/products/$id/edit  → Edit product + packages
/admin/orders             → Orders table with status filters
/admin/orders/$id         → Order detail + status update + delivery note
/admin/customers          → Customer list (aggregated from orders + profiles)
/admin/coupons            → CRUD for coupon codes
/admin/payment-methods    → CRUD for bKash/Nagad/Rocket etc
/admin/settings           → Site settings (contact, socials, banners)
```

## 5. Admin UI shell
- Collapsible shadcn `Sidebar` with sections: Dashboard, Products, Orders, Customers, Coupons, Payments, Settings
- Top bar: search, admin email, sign-out
- Dashboard cards: Total revenue, Orders today, Pending orders, Products in stock
- Recharts: Revenue last 30 days (line), Orders by status (bar), Top 5 products
- Recent orders table with quick status toggles

## 6. Wire storefront to DB
- Replace `src/data/products.ts` mock reads with a public server fn `listPublicProducts()` using the publishable-key server client + `TO anon` SELECT policies
- Same for categories, payment methods, site settings
- Order-submission flow writes to `orders` + `order_items`
- Seed migration inserts the current mock products so the store keeps working immediately

## 7. Server functions (`src/lib/*.functions.ts`)
- `admin/products.functions.ts` — list/create/update/delete (admin only)
- `admin/orders.functions.ts` — list/update-status (admin only)
- `admin/coupons.functions.ts`, `admin/payments.functions.ts`, `admin/settings.functions.ts`
- `admin/dashboard.functions.ts` — KPI aggregates
- `public/catalog.functions.ts` — read-only for storefront
- `orders.functions.ts` — create order (public, validated)
- `auth.functions.ts` — `promoteFirstAdmin`, `isCurrentUserAdmin`

## 8. What ships this turn
1. Enable Lovable Cloud
2. Migration: full schema + RLS + grants + seed of existing products/categories/payment methods
3. Auth page + `_authenticated` + `_authenticated/admin` layouts with role check
4. Admin shell (sidebar + topbar)
5. Dashboard overview with real KPIs
6. Products management (list + create/edit/delete + packages)
7. Orders management (list + detail + status update)
8. Coupons, payment methods, settings CRUD
9. Storefront read migration to DB (products, categories, payment methods)
10. Order-submit flow persists to DB and shows a real order reference

## Notes
- First user to sign up should click a one-time "Make me admin" button on `/auth` that calls `promoteFirstAdmin` — visible only while zero admins exist. After that it disappears.
- No admin creds are hardcoded.
- Existing mock-data files stay for one release as fallback types but are no longer read at runtime.

Confirm and I'll build it end-to-end.