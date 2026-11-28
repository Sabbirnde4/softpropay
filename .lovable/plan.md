# AI post writer in Admin → Posts

## What you get
- A new **"Write with AI"** button in Admin → Posts.
- You pick one of three post types, or let it choose:
  - **Product guide**, for example "Is ChatGPT Plus worth it in Bangladesh?"
  - **Price comparison**, for example "AI subscriptions price list in BD"
  - **How to buy and pay**, for example "How to buy Canva Pro with bKash"
- You can also pick products and a category, or let the AI choose from the products that have no guide yet.
- The AI reads your live product list: names, packages, BDT prices, Shared/Personal labels, delivery time, features and policies. It writes a full post in the shape AI tools quote best:
  - the customer's question
  - a 2–3 sentence direct answer
  - the full article
  - 4–6 questions and answers
  - an SEO description and a topic
  - links to the related products
- **The post publishes right away**, as you chose. It shows up straight away on the Guides pages, the sitemap, llms.txt and the AI index. ChatGPT, Gemini, Google AI Overviews, Claude, Bing/Copilot and Perplexity can find it there.
- Every AI post is marked "AI-written" in the admin list. You can edit it or switch it back to a draft at any time.

## Safety rules for the AI
- It may state only facts taken from your product list and store details: prices, packages, payment methods, WhatsApp/Telegram.
- It may not invent prices, warranties, durations or "Shared/Personal" claims. A detail that is missing is left out.
- It does not write about the excluded risky items (Stealth Writer, Turnitin, proxies, VPN unblocking).
- If the AI's answer breaks a rule (for example a price that is not in the catalog, or no direct answer), the post is not published. You see the reason instead.
- The AI won't write a second post on the same question.

## Technical details
- New admin-only server function `generateAiPost` in `src/lib/aiPosts.functions.ts`. It checks for the admin role, and the AI call stays on the server.
- It runs through the AI Gateway SDK on `openai/gpt-6-astra` (Responses), with strict JSON-schema output.
- Catalog facts are built on the server in `src/lib/aiPosts.ts`, reusing `subscriptionPricing` and `getProductAnswerFacts`.
- Validation:
  - Every ৳ amount in the output must match a catalog package price.
  - The slug must be unique.
  - `related_product_ids` must be real products.
  - The output must have a direct answer and complete Q&A pairs.
- Insert into `posts` with `status='published'` and `published_at=now()`.
- Migration: add `posts.source text default 'manual'`, set to 'ai' for AI posts, to show the badge.
- Errors: credit (402) and rate-limit (429) errors show a clear toast. Inference is not retried automatically.
- Tests: the price validator and the fact builder, in `src/lib/aiPosts.test.ts`.
- AGENTS.md rule: AI posts take facts only from the catalog and are validated before publishing.

## Optional ideas
- Write 5 posts at once for products that have no guide yet.
- A weekly automatic refresh when prices change.
