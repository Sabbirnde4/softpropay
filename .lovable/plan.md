# One-click price editing in Admin → Products

## What you will get
- In the products list, the price is shown as clickable text (with a small pencil hint).
- Click the price → it turns into a number box with the current price selected.
- Click anywhere outside the box (or press Enter) → it saves automatically. Press Esc to cancel.
- While saving, a small spinner shows; on success a short "Price updated" toast appears; on failure the old price comes back with an error message.
- Invalid values (empty, negative, not a number) are not saved and the old price is restored.
- The storefront shows the new price right away.

## How the price is saved
The storefront price comes from the cheapest package when a product has packages. So:
- Product has packages → the new price is saved to its cheapest package, and the product's card price is updated to match.
- Product has no packages → the product's starting price is updated directly.
This keeps the admin list, product cards and product pages showing the same price.

## Technical details
- New `src/components/admin/InlinePriceEdit.tsx`: display/edit toggle, `type="number"` input, autofocus + select, save on blur/Enter, Esc cancels, skips save when value unchanged.
- In `src/routes/_authenticated/admin/products.tsx` replace the price cell (line ~555) with the component; save handler updates `product_packages` (cheapest by price) then `products.starting_price`, or `products.starting_price` only; then invalidates admin and storefront product queries.
- Existing admin RLS policies already allow these updates; no database changes.
- Small test for the "which record gets the new price" rule.
