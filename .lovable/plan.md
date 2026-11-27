# Show the full catalog on the homepage

## User experience
- Keep the homepage as the visitor’s entry page.
- Add an “All products” section directly below the introduction, showing every active product with the existing product cards.
- Keep category browsing and support content; remove the duplicate curated product rows so products are not repeated.
- Show loading, retry, and empty states while the catalog is unavailable or has no active products.

## Technical details
- Use the existing lightweight all-products fetch and product-card components.
- Load the full catalog separately from the first-screen content to preserve homepage first paint.
- Keep the existing mobile-first product grid behavior.