# Two products per row on phones

## What changes
- On phones, every product list shows **two cards side by side**: the homepage All products section, the Products page, category pages and related products. Tablets and computers stay as they are.
- Each phone card is compact and shows:
  - the product image, square and fully visible, with the sale or discount badge
  - the brand and a Verified tick
  - the product name, up to 2 lines
  - the price in large text, with the old price crossed out
  - "Instant delivery", when the product has it
  - one **"View"** button, plus small WhatsApp and Telegram icon buttons
- The short description and the star rating are hidden on phones only, to keep cards tidy. They still show on bigger screens and on the product page.
- About 4–6 products fit on one phone screen, instead of one.
- The loading placeholders use the same two-per-row shape, so the page doesn't jump when products arrive.
- The search box and the "Search" button stay on one line on phones. The product count moves under the title so it no longer squeezes the heading.
- Tap targets stay at least 40px.
- The page doesn't scroll sideways, even on narrow 320px phones.

## Checks
- Phone screenshots at 320, 375 and 414 px wide.
- Search still filters correctly in the two-per-row layout.
- Tapping a card, View, WhatsApp and Telegram all still work.

## Technical details
- In `src/styles.css`, the `product-grid` utility becomes `repeat(2, minmax(0,1fr))` with a 0.75rem gap below 640px. The existing ≥640px auto-fill rule stays.
- `ProductCard.tsx` uses mobile-first classes:
  - image `aspect-square` with `object-contain` and small padding below sm; `aspect-[16/9]` from sm up
  - body padding `p-3 sm:p-5`, title `text-sm sm:text-lg`, price `text-lg sm:text-2xl`
  - description and rating get `hidden sm:block` / `hidden sm:flex`
  - action row is a full-width "View" button plus WhatsApp/Telegram icon-only buttons below sm, which keep their aria-labels; from sm up the buttons stay as now
- `ProductCardSkeleton.tsx` gets the same changes.
- In the homepage All products header (`src/routes/index.tsx`), the count is stacked under the title on phones.
- Update AGENTS.md: replace the one-card-per-row assumption with two compact cards per row on phones.
