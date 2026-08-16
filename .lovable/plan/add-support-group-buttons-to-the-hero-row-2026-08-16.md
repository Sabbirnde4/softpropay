# Add support group buttons to the hero row

Add two more buttons to the homepage hero CTA row so visitors can join your support groups and share their problem there.

## What changes

The hero row becomes five buttons (wrapping neatly on mobile):

```text
[ Browse All Products → ]  [ Order via WhatsApp ]  [ Telegram ]
[ WhatsApp Support Group ]  [ Telegram Group ]
```

- WhatsApp Support Group → https://wa.me/message/PCPEK3EWMABDK1
- Telegram Group → https://t.me/+5vwtKziDPchkZDc1

Both open in a new tab, use the existing WhatsApp/Telegram brand icons, and are styled as lighter ghost/outline variants so the primary "Browse All Products" CTA stays dominant.

## Technical notes

- Add `whatsappGroupUrl` and `telegramGroupUrl` to `src/config/siteConfig.ts` so the links stay in one place and can be reused later (support page, footer).
- Update the hero CTA block in `src/routes/index.tsx` (the flex-wrap row) with two additional anchor + `Button` pairs using `WhatsAppIcon` / `TelegramIcon` from `@/components/shared/BrandIcons`.
- Keep 44px+ touch targets and existing `size="xl"` sizing for consistency; no logic or data changes.
