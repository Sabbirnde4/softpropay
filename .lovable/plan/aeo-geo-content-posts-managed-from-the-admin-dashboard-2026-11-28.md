# AEO/GEO content posts managed from the Admin Dashboard

Best format for AEO (answer engines) and GEO (AI search like ChatGPT, Perplexity, Gemini): an article that opens with a short direct answer, then a full guide, then a Q&A section, with linked products and clear "last updated" dates. AI tools quote short, factual, well-structured answers most often.

## Admin Dashboard: new "Posts" section
- List of all posts with title, status (Draft / Published), last updated, and a one-click Publish switch.
- Create / Edit post with tabs:
  - Basics: title, web address (auto-made from title), the main question the post answers, short direct answer (2–3 sentences, shown at the top).
  - Content: full article using the existing description editor (headings, bold, lists, preview).
  - Q&A: add/remove/reorder question + answer pairs.
  - SEO & links: short search summary (with length counter), cover image upload, related products picker, author name, topic tag.
- Delete with confirmation. Only admins can see or change posts.

## Public website
- New "Guides" page listing published posts (newest first, filter by topic).
- Each post page: title, "Updated on" date, highlighted direct-answer box, article, Q&A section, related product cards, and WhatsApp/Telegram order buttons.
- Link "Guides" from the menu and footer.
- Drafts are never shown publicly.

## AI and search discovery
- Each post gets proper Article + FAQ structured data linked to the SoftProPay store identity.
- Published posts are added automatically to the sitemap, `llms.txt`, and the AI search index feed.
- Per-post page title, description and share image.

## Technical details
- Migration: `posts` table (slug unique, title, question, direct_answer, body, faqs jsonb, meta_description, cover_url, topic, author, related_product_ids uuid[], status draft|published, published_at, timestamps + updated_at trigger). RLS: public SELECT only `status='published'`; admin ALL via `has_role`. Grants accordingly.
- Admin route `src/routes/_authenticated/admin/posts.tsx` + nav link; reuse `DescriptionEditor`, `RichDescription`, existing image upload.
- Public routes `src/routes/guides.index.tsx`, `src/routes/guides.$slug.tsx` with loader + React Query, `notFound()` for missing/draft.
- `getArticleGraph` added to `src/lib/schema.ts` (Article + FAQPage + BreadcrumbList); update sitemap, `llms[.]txt.ts`, `ai-search-index[.]json.ts`.
- Pure helpers (slugify, meta length, published filter) with tests.

## Optional ideas
- Scheduled publishing date.
- Bengali + English versions of the same post.
