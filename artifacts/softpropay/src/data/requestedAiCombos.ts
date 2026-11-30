const writingTools = ["ChatGPT Plus (Updated)", "Ryne AI", "QuillBot Premium", "Grammarly Premium"];

export const REQUESTED_AI_COMBOS = [
  {
    id: "aba01300-1111-4000-8000-000000000001", packageId: "aba01300-2222-4000-8000-000000000001",
    slug: "silver-ai-combo-monthly", title: "Silver AI Combo Package", price: 249,
    summary: "Four AI tools bundled for monthly writing support.",
    tools: [...writingTools], notes: [],
  },
  {
    id: "aba01300-1111-4000-8000-000000000002", packageId: "aba01300-2222-4000-8000-000000000002",
    slug: "ai-master-combo-monthly", title: "AI Master Combo Package", price: 349,
    summary: "Seven AI tools bundled for monthly creative work.",
    tools: [...writingTools, "Perplexity Pro (Deep Research)", "Paperpal", "Canva Pro"], notes: [],
  },
  {
    id: "aba01300-1111-4000-8000-000000000003", packageId: "aba01300-2222-4000-8000-000000000003",
    slug: "golden-ai-combo-monthly", title: "Golden AI Combo Package", price: 449,
    summary: "Research and writing bundle with one Turnitin check.",
    tools: ["Turnitin Instructor (AI & Similarity Check — 1 File)", ...writingTools, "Perplexity Pro (Deep Research)", "Paperpal", "Skillshare"],
    notes: ["Three additional bonus tools were mentioned in the offer. Their names and access terms must be confirmed with support before payment."],
  },
  {
    id: "aba01300-1111-4000-8000-000000000004", packageId: "aba01300-2222-4000-8000-000000000004",
    slug: "platinum-ai-combo-monthly", title: "Platinum AI Combo Package", price: 799,
    summary: "Premium writing bundle with daily StealthWriter usage included.",
    tools: ["Turnitin Instructor (AI & Similarity Check — 2 Files)", "StealthWriter (15 Humanizations Per Day)", ...writingTools,
      "Perplexity Pro (Deep Research)", "Paperpal Prime", "Jenni AI", "Grok Super", "Skillshare", "Canva Pro"],
    notes: ["Additional bonus tools were mentioned in the offer. Confirm their names and limits with support before payment."],
  },
] as const;

export const REQUESTED_STEALTHWRITER = {
  id: "fb8c3cb5-d4d9-4a35-8038-3b7b81d99198",
  slug: "Stealth-Writer",
  packageId: "aba01300-2222-4000-8000-000000000005",
  title: "Stealth Writer (Personal A/C)",
  price: 399,
  summary: "Improve writing readability with fifteen daily humanization requests.",
  description: "StealthWriter is a writing revision service for improving readability and tone.\n\n## Monthly service\n- Price: BDT 399\n- Validity: 1 Month\n- Daily limit: Up to 15 humanizations per day\n\nConfirm account access and activation arrangements with SoftProPay before payment. No guarantee is made about AI-detection results. Follow your institution's academic-integrity rules.",
} as const;

export function comboDescription(combo: typeof REQUESTED_AI_COMBOS[number]) {
  return `${combo.title} is a monthly digital-tool bundle offered by SoftProPay for BDT ${combo.price}.\n\n## Included tools\n${combo.tools.map((tool) => `- ${tool}`).join("\n")}\n\n## Subscription and access\n- Validity: 1 Month\n- For subscriptions up to one year, contact support to confirm pricing and terms. No annual price is listed.\n- Confirm whether each tool uses personal or shared access, device limits and delivery time before paying.\n${combo.notes.map((note) => `- ${note}\n`).join("")}\nThird-party tools remain subject to their providers' terms. Use research and writing services according to your institution's academic-integrity rules; no detection-bypass guarantee is offered.`;
}
