# One-click "Stock out" toggle in Admin → Products

## What you will get
- A new "In stock" column in the products list with an on/off switch for each product.
- Switch ON = product is available. Switch OFF = product is marked Stock out.
- It saves instantly when clicked — no Edit button, no Save button.
- A short "Marked as stock out" / "Back in stock" message confirms it; if saving fails, the switch flips back and an error shows.
- A red "Stock out" label appears next to the product's status so stocked-out items are easy to spot.
- The website updates right away and shows the product as out of stock.

## How it behaves
- Turning OFF sets the product to Stock out.
- Turning ON sets it back to In stock (a product that was "Limited" becomes "In stock" after being switched off and on; "Limited" can still be set from the Edit form).
- Products set to "Limited" show the switch as ON.

## Technical details
- New `src/components/admin/StockToggle.tsx` using the existing `Switch`, optimistic state, spinner while saving, revert on error.
- In `src/routes/_authenticated/admin/products.tsx`: add the column header and cell (update `colSpan` 6 → 7), handler updates `products.availability` to `out_of_stock` / `in_stock`, then invalidates `admin-products` and `products` queries.
- Small helper `nextAvailability(checked)` in `src/lib/inlinePrice.ts` (renamed concept: admin quick edits) with a test.
- Existing admin policies allow this update; no database changes.
