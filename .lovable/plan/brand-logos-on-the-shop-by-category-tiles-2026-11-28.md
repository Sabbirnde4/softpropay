# Brand logos on the "Shop by category" tiles

## What you will get
Each category tile in the top section shows a small row of the brand logos customers recognise, instead of one generic icon:

| Tile | Logos |
| --- | --- |
| AI Subscriptions | ChatGPT, Claude |
| Learning | Udemy, Coursera |
| Software Licenses | Microsoft, ExpressVPN |
| Streaming | Netflix, YouTube, Prime Video |

- Logos sit in small round white badges, slightly overlapping, in their real brand colours, above the category name and product count.
- Crisp on every screen size, they load instantly and don't slow down the homepage.
- A category without a logo set (for example a new one you add later) keeps the current icon.

## Technical details
- Add the `simple-icons` package and import only the needed icons (openai, claude, udemy, coursera, expressvpn, netflix, youtube, primevideo) as inline SVG paths; Microsoft (not in simple-icons) drawn as the four-square mark in inline SVG.
- New `src/components/shared/CategoryBrandLogos.tsx`: map category slug → logos (`ai-subscriptions`, `learning`, `software-licenses`, `streaming`), renders overlapping badges with `aria-hidden` (the tile name stays the accessible label).
- `src/routes/index.tsx`: hero tiles render `CategoryBrandLogos`, falling back to the existing `CATEGORY_ICONS` icon.
- Logos are used only to point to categories the store sells, without implying partnership.
