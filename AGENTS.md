<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Product direct answers use the product's existing fields and the cheapest valid package through `getProductAnswerFacts`; omit missing details so summaries do not invent commercial claims.
- Build public JSON-LD through the browser-safe schema helpers with stable canonical entity IDs and escaped serialization; link page, product, offer, and publisher nodes rather than duplicating store identities or inventing commercial terms.
- The subscription pricing guide derives BDT package totals from the active catalog through `subscriptionPricing`; exclude explicit one-time offers and never treat synthetic package delivery times as subscription durations.
- Pricing-guide AI runs through a same-origin public server function using AI Gateway and fresh anon-scoped catalog reads; build facts and allowlisted source/handoff URLs in `guideAssistant` so browser input cannot supply store facts, payment instructions, or destinations.
- Product details keep a constrained single-column layout, contain rather than crop product imagery, and render optional detail/policy sections only when catalog content exists to avoid empty visual framing.
- Storefront cards and loading placeholders share the `product-grid` utility: two compact cards per row on phones (owner choice), width-aware auto-fill from sm up; related products sit outside the constrained detail column.
- Admin inline price edits target the cheapest package (via `inlinePrice`) and resync products.starting_price, because the storefront price comes from the cheapest package.
- AEO/GEO guides live in `posts` (public read = published only); public pages, sitemap, llms.txt and the AI index read published posts through `src/lib/posts.ts` and `getArticleGraph`, so drafts never leak and Q&A markup only renders for complete pairs.
- Package "Shared"/"Personal" labels come only from `product_packages.account_type` set by the owner; null means not stated and shows no label, so the store never guesses access type.
- AI-written guide posts (`generateAiPost`) take facts only from the active catalog, exclude policy-risky products, and are validated (catalog prices, real product links, unique question/slug) before auto-publishing with `posts.source='ai'`.
- AI autopilot posts run from `/api/public/cron/ai-post` (cron-auth verified), one post per run under a lease in `ai_post_autopilot`, pausing on credit/permission errors until an admin resumes; generation lives in `aiPosts.server.ts` shared with the admin button.

- Product FAQs are built by `getProductFaqs` from real catalog packages and active payment names; share the same pairs with the product graph so visible answers and machine-readable facts agree.
- Product and package write triggers maintain the catalog change timestamp; expose it as update provenance rather than inventing a human verification date.
