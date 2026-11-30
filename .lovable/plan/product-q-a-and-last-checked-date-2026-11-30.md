# Product Q&A and "Last checked" date

## What's there today
Every product page already shows a "Frequently asked questions" box, but the same 5 answers are written into every page and aren't drawn from your store. Some of them make promises your store details don't support: "delivered within 5–10 minutes", "100% original, sourced through authorized channels", "free replacement within the warranty period" and "card payments available on request". AI tools can quote these word for word, so they're a risk.

## What changes
1. **Product-specific Q&A.** The fixed box is replaced with 3 to 6 questions built from each product's own details. Only questions with a real answer are shown:
   - "How much is {product} in Bangladesh?": the cheapest package price, plus each package's length and price.
   - "How is {product} delivered, and how fast?": the product's delivery time and delivery method.
   - "How do I pay?": your active payment methods (bKash, Nagad, Rocket and others as set in Admin).
   - "Is it a shared or personal account?": shown only when every package has a label, such as ChatGPT Plus.
   - "What devices does it work on?", "What do I need before ordering?", "How do I activate it?": shown only when those details exist.
   - "What is the refund or replacement policy?": shown only when you've written one.
   - "How do I order?": checkout, Send Money, then send proof on WhatsApp or Telegram.
2. **The same Q&A is shared with AI tools.** It goes into the page's structured data, so AI tools and Google can read it.
3. **"Last checked" date.** A small line near the price says "Prices last checked: {date}". The date is when you last changed the product or one of its packages. Changing a price in Admin updates the date automatically.
4. **AI feeds.** The AI index and llms.txt also carry each product's "last checked" date.

## Not included
- No invented wording. A question with no matching store detail is left out rather than guessed.
- Products with no package skip the price question.

## Technical details
- New pure helper `getProductFaqs(product, paymentMethods)` in `src/lib/productFaqs.ts`, reusing `getProductAnswerFacts` for price facts. It returns `{question, answer}[]` and drops empty answers.
- `ProductFAQ` takes `faqs` as a prop. The page loader also fetches active `payment_methods`, which anyone can already read.
- `src/lib/schema.ts`: the product graph gets a `FAQPage` node (`${url}#faq`) linked to the webpage, built only from the same faqs, so what visitors see and what AI tools read always match.
- Last checked = the latest of `products.updated_at` and the packages' `created_at`. Migration: add `product_packages.updated_at` with an update trigger. A trigger that updates the parent `products.updated_at` when a package changes keeps one date per product. Map `updatedAt` in `productsApi.ts` and `ProductDirectAnswer`, and add `dateModified` to the Product JSON-LD.
- Tests in `src/test/productFaqs.test.ts`: one test per rule (missing facts are omitted, the account-type question appears only when every package is labelled, price uses the cheapest package, and the FAQ data matches what's shown).
- AGENTS.md rule: product FAQs come only from catalog fields, never fixed copy.
