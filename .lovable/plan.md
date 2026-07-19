# SEO Plan — DigitalProduct BD (dpbd.lovable.app)

Goal: rank for Bangladesh buyers searching for digital products (ChatGPT Plus, Claude Pro, Windows keys, Coursera, etc.), earn trust via rich results, and convert social traffic that lands on the site.

---

## 1. Technical foundation (do first)

**Sitemap** — `src/routes/sitemap[.]xml.ts` currently has `BASE_URL = ""` and hardcoded paths. Fix:
- Set `BASE_URL = "https://dpbd.lovable.app"`.
- Fetch live products from Supabase and emit one `<url>` per product slug with `lastmod` = `updated_at`.
- Fetch categories and emit `/products?category=<slug>`.
- Drop dead routes (`/how-to-order`, `/payment-guide`, `/track-order`) that are no longer in the nav; keep real pages only.
- Give each entry a `priority` (home 1.0, /products 0.9, product pages 0.8, legal 0.3).

**robots.txt** — add sitemap reference:
```
User-agent: *
Allow: /
Disallow: /admin
Disallow: /auth
Disallow: /reset-password
Disallow: /order
Disallow: /payment
Disallow: /order-success
Disallow: /orders/

Sitemap: https://dpbd.lovable.app/sitemap.xml
```

**Canonical URL discipline** — every leaf route gets its own `<link rel="canonical">` and self-referencing `og:url` pointing at `https://dpbd.lovable.app<path>`. Never on `__root.tsx`.

**Search Console + Bing Webmaster** — verify the domain via META tag (`google-site-verification`), submit sitemap, monitor Coverage + Performance weekly.

---

## 2. Per-route metadata

Every shareable route needs a unique `head()` with `title`, `description`, `og:title`, `og:description`, `og:url`, and `canonical`. Current state is mostly generic; rewrite each with a Bangladesh-buyer angle and price signal.

| Route | Title (≤60 chars) | Description (≤160 chars) |
|---|---|---|
| `/` | Buy ChatGPT, Claude, Windows Keys in BD — DigitalProduct BD | Instant delivery of ChatGPT Plus, Claude Pro, Windows 11 & Coursera in Bangladesh. Pay with bKash, Nagad, Rocket. Trusted seller. |
| `/products` | All Digital Products — Cheapest in Bangladesh | Browse ChatGPT Plus, Claude Pro, Windows keys, Coursera Plus & more. Instant delivery, bKash/Nagad accepted. |
| `/products/$slug` | *Dynamic:* `{title} — Only ৳{price} in Bangladesh` | *Dynamic from product:* short description + "Instant delivery, bKash payment, 30-day replacement." |
| `/about` | About DigitalProduct BD — Trusted Digital Seller | 3+ years selling verified subscriptions across Bangladesh. Meet the team behind DigitalProduct BD. |
| `/contact` | Contact DigitalProduct BD — WhatsApp & Telegram | Reach us on WhatsApp +8801734222467 or Telegram @Sabbirnde. Daily 10 AM–11 PM. |
| `/faq` | FAQ — Digital Product Delivery in Bangladesh | Everything about payment, delivery times, replacements and refunds for digital subscriptions. |
| `/support` | Support — DigitalProduct BD | Get help with your order, payment or activation. WhatsApp support 7 days a week. |
| `/legal/*` | *Per-page* (Terms / Privacy / Refund / etc.) | Dedicated one-liner for each. |

Product-detail route must derive `og:image` from `product.logo`/hero image (absolute URL) — that's the share preview buyers see when links go into WhatsApp/Telegram/Facebook groups.

---

## 3. Structured data (JSON-LD)

Inject via `head().scripts` — this is what unlocks Google's rich snippets.

- **`__root.tsx`** — `Organization` schema (name, url, logo, `contactPoint` with WhatsApp, `sameAs` for Facebook/Telegram) + `WebSite` schema with `SearchAction`.
- **`/products/$slug`** — `Product` schema: `name`, `image`, `description`, `brand`, `aggregateRating` (from `product.rating`/`reviewCount`), `offers` array (one per package) with `priceCurrency: "BDT"`, `price`, `availability`, `priceValidUntil`, `seller`.
- **`/faq`** and inline FAQs on product pages — `FAQPage` schema built from the existing FAQ arrays.
- **`/products/$slug`** — `BreadcrumbList` (Home → Products → Category → Product).
- **`/about`** — `AboutPage` + reuse Organization.

Rich Product results (price, stars, in-stock) roughly double CTR from mobile SERP — highest-leverage item on the list.

---

## 4. Content & on-page SEO

Rewrite copy on top pages around real Bangla-buyer intent (both English + Banglish spellings — "chatgpt plus bangladesh", "claude pro bd price", "windows 11 key bangladesh", "coursera plus bd"):

- **Product detail** — one H1 with product name + "in Bangladesh"; H2 sections for Features / How delivery works / Payment methods / FAQ / Reviews. Body copy 300+ words per product, unique per product, no duplicate template text across products.
- **Home hero** — H1 must contain the primary keyword ("Buy digital subscriptions in Bangladesh — bKash, Nagad accepted") instead of a purely branded line.
- **Category anchors** — `/products?category=ai-tools`, `?category=courses`, `?category=software` should render an intro paragraph + H1 tied to the filter so they can rank as category landing pages.
- **Alt text** on every product image = `"{title} — {brand} in Bangladesh"`.
- **Internal linking** — Related Products already links laterally; add breadcrumb links up to category on every product page.

---

## 5. Programmatic SEO (biggest scalable win)

Ship long-tail landing pages from data you already have:

- `/{brand}` → all products of one brand.
- `/{category}` → clean category route (not just search param) so each category has its own indexable URL, `head()`, and hero.
- `/buy/{product-slug}-in-bangladesh` → keyword-loaded aliases that redirect to the canonical product page (or a duplicate with slightly different intent copy).
- `/compare/{a}-vs-{b}` (later) → head-to-head pages once ≥6 products exist.

Each new page must be added to the sitemap generator automatically (loop over Supabase rows, don't hardcode).

---

## 6. Local + trust signals

- Add "Bangladesh" and "BDT ৳" to titles, prices, and structured data.
- Add `LocalBusiness` schema variant on `/contact` with `areaServed: "BD"`, `paymentAccepted: "bKash, Nagad, Rocket"`.
- Real customer reviews section on each product page → wired to `aggregateRating` in JSON-LD (the schema must match what's on the page or Google demotes it).
- Trust badges (bKash/Nagad logos, "30-day replacement", verified seller) — already visible in footer; also inline them above the fold on product pages.

---

## 7. Performance (Core Web Vitals)

Google uses CWV as a ranking signal on mobile. Current build has route-level prefetching + logo preload — extend:

- Convert product `logo` uploads to WebP/AVIF on upload (Supabase image transform) and serve via `<img srcset>` with `sizes` attribute.
- Add `width` + `height` to every `<img>` (prevent CLS).
- Preconnect to Supabase storage host in `<head>`.
- Lazy-load below-the-fold images (`loading="lazy"`), keep the LCP hero eager + `fetchpriority="high"`.
- Move analytics scripts to `defer` + fire on `requestIdleCallback`.

---

## 8. Off-page (what to do outside the code)

- **Google Business Profile** if the user has a physical/registered presence.
- **Backlinks from BD tech communities** — guest post on Techtunes/BDTuts, answer relevant Quora threads, active presence in TechHub BD Facebook group.
- **YouTube shorts** demoing "how to buy ChatGPT Plus in Bangladesh" → link back to product page in description (embed drives referral + brand searches).
- **Social profiles** filled out with website link (Facebook, Instagram, Telegram, YouTube) — feeds `sameAs` in Organization schema.

---

## 9. Monitoring

- Weekly: Search Console impressions/CTR/position per page, fix any pages with impressions but zero clicks (title/desc problem).
- Weekly: run the built-in SEO scanner in Lovable, close every finding.
- Monthly: Semrush keyword tracker on top 20 target keywords, adjust content on losers.
- Set up GA4 conversion events for `whatsapp_click`, `add_to_cart`, `begin_checkout`, `purchase` and correlate to organic-landing pages.

---

## Technical implementation order

1. Fix `sitemap[.]xml.ts` (dynamic + real base URL) + `robots.txt`.
2. Rewrite `head()` on `/`, `/products`, `/about`, `/contact`, `/faq`, `/support`, `/legal/$page` with route-specific title/description/canonical.
3. Wire product-detail `head()` to loader data (title, description, og:image from product hero, canonical).
4. Ship JSON-LD: Organization + WebSite on root, Product + BreadcrumbList + FAQPage on product pages.
5. Verify Search Console via META tag (through the Google Search Console connector) + submit sitemap.
6. Content pass on product descriptions (unique 300+ words each, Bangla-buyer keywords).
7. Add `/category/$slug` real routes + regenerate sitemap.
8. CWV pass: image dimensions, WebP, preconnect, lazy loading.
9. Run the SEO scanner, close findings, request a rescan.

Say the word and I'll start with steps 1–4 (sitemap, robots, per-route metadata, structured data) — that's ~80% of the ranking impact and can ship in one pass.
