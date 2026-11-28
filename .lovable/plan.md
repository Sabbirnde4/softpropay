# Shop by Category in the Hero section

## What you will get
- Inside the top (hero) section, right under the main buttons, a "Shop by category" row with four tappable tiles:
  - AI Subscriptions (12 products)
  - Learning (3 products)
  - Software Licenses (23 products)
  - Streaming (5 products)
- Each tile shows an icon, the category name and its product count, and opens the products page already filtered to that category.
- Layout: 2×2 on phones, 4 in one row on tablets and computers; styled to match the dark hero.
- The old "Shop by category" block lower on the homepage is removed so it isn't shown twice.
- Categories come from your existing category list, so renaming, hiding or adding a category in the Admin Dashboard updates the hero automatically.

## Technical details
- `src/routes/index.tsx`: render the categories (already loaded for first paint) inside the hero section after the CTA buttons; count from the loaded catalog when available, otherwise hide the count.
- Remove the lower `Shop by category` section; keep `CATEGORY_ICONS` mapping (add icons for 🤖 📚 💻 🎬 if missing).
- Links use `<Link to="/products" search={{ category: slug }}>`.
