/** Editorial copy for the existing catalog. Whitespace-separated words: exactly eight. */
export const eightWordSummaries: Record<string, string> = {
  "e96860e3-02d5-46ec-a2e7-05a43b29fb41": "Creative tools for designers, editors, and creative professionals.",
  "ce35e124-3a3d-4689-be2d-64efafdf405f": "Create social posts, videos, posters, flyers, and presentations.",
  "7e57a5c1-efb2-4b81-b085-d4cad912a3e3": "Amazon Prime premium account with one month access.",
  "8d86db21-c24d-4f75-b92d-6f477b4092db": "Explore Antigravity AI through its listed agent platform.",
  "e01af666-04ed-44e3-8e4a-736771258b12": "Access ready-made tools for web data and automation.",
  "e683793e-b6d7-4d26-af07-91521bd2db96": "Autodesk Student subscription with email invitation for access.",
  "cd3fda41-0fd4-4b27-9c56-d10f3a2328a6": "Cybersecurity, privacy, and device optimization across five devices.",
  "8230744e-9b17-495a-a1c1-f605f267d371": "Unlock premium content, design tools, and AI features.",
  "6007a5ac-6420-4e24-930c-0adce75e0694": "Private CapCut team access for two supported devices.",
  "41b277d3-6cb1-4a9f-8c72-968b14b9b9fc": "CapCut Pro package with 1600 listed account credits.",
  "79638300-b1d3-4bd8-ae66-5e9c89d17ece": "ChatGPT Plus subscription setup for your own account.",
  "7b68df82-70b7-4ab1-939a-bc55f6b8355d": "Claude subscription setup assistance with listed package details.",
  "b6349e42-112d-4952-b671-4a9e645a0c45": "Explore courses, specializations, and certificates through Coursera Plus.",
  "f27cc6ed-a45b-40cc-9ba6-9c3afd12ec39": "Deezer Family subscription with access for six accounts.",
  "9048a24d-7b53-461f-b574-512017b09750": "Learn AI, programming, business, and data science online.",
  "c83a79ac-8cf1-4e16-bfe3-7d9e57213cd8": "Explore AI voice generation through listed credit packages.",
  "41f40db0-4e6b-4615-a2c3-080714373dc5": "ExpressVPN subscription for five devices over one month.",
  "e58d4148-a047-402b-8c45-808af3568cf5": "Access Figma Pro premium features for two years.",
  "20dbfcf7-4065-4792-b8ff-7bafdf167a2a": "Framer Basic yearly subscription code for your website.",
  "0dec04da-52f9-40da-b760-c5c81f998fb6": "Explore Google AI subscription access through listed packages.",
  "71440706-dd8c-48ad-a465-0ec8cc2fe4e9": "Expand shared storage across Drive, Gmail, and Photos.",
  "e15560b0-5dd6-4219-82a8-e5e5a10ca8aa": "Develop creative ideas using Google's generative AI models.",
  "f44b47b9-8885-4866-94b2-1f5dd0945a33": "Write clearly and confidently with Grammarly Pro assistance.",
  "93fb1aea-8df1-4fcb-bb94-66ac401cce7d": "Stream without advertisements on two devices with Max.",
  "c7aa44ce-4ef2-4c11-954a-6366f2367009": "Encrypt internet traffic across Android and PC devices.",
  "e22cf44d-ec4b-4564-9a0e-d770f16de8a6": "Access Apple's iCloud Mail service for email communication.",
  "322a40bf-66d9-4a56-bef2-3d12aa115974": "Access eighteen JetBrains products through one private account.",
  "1cc5ac23-1639-4f35-a930-60daefcda8a1": "Productivity apps with AI, security, and cloud storage.",
  "9d44ed8c-28a7-472e-a037-09211fc758e0": "Netflix access with five profiles and four screens.",
  "7cc8c9e2-0435-449d-ad77-c2fca48b9e14": "NordVPN virtual private network subscription for three months.",
  "bc5e71e3-365c-45c8-9b07-15aeff64653a": "Write, brainstorm, summarize, and automate within your workspace.",
  "4e928784-c82f-41c8-ace6-c76eeeeba6fc": "Paramount streaming access with credentials for one device.",
  "9a086903-2ab4-4cc7-aaa9-b97831cf05e3": "Watch television, movies, sports, and more through Peacock.",
  "701be10c-7816-429d-b11b-25502763a72c": "Explore conversational search with Perplexity's AI-powered search engine.",
  "08360c35-2ef5-4bde-98df-12157396ef5e": "Rotating proxy package supporting HTTP and SOCKS5 connections.",
  "dd8b9b61-d549-4479-88aa-16d95ca0d7b0": "Paraphrase and proofread using QuillBot's AI writing tools.",
  "b5fc0f5e-3596-45cf-8ca4-36354f53e87d": "Create apps, websites, slides, and videos using AI.",
  "1cd47d7c-475c-4307-abbc-cef7b0da5563": "Stream Arabic series, Turkish dramas, movies, and television.",
  "fb8c3cb5-d4d9-4a35-8038-3b7b81d99198": "Personal writing account with listed package access details.",
  "58e2fd0d-885f-4a22-877e-b9f550a730c7": "Learn languages with Super Duolingo's premium subscription features.",
  "3678759e-ad66-4744-adf1-f542e638efa5": "Access Grok models with higher listed usage limits.",
  "2296f072-aa0e-4983-ad62-bcd402361732": "Block spam, view profile visitors, and remove advertisements.",
  "09651992-d911-418a-a933-832cb3a0f30b": "Thesis verification service for a single Turnitin check.",
  "ed523cd4-1a2a-4c5c-aa65-558abea45160": "Windows 10 Pro retail product key for activation.",
  "6d2dba51-5bff-4cd0-893c-06f5ccd36688": "YouTube Premium account with one month subscription access.",
};

export const countSummaryWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

export function getSummaryChanges(products: { id: string; title: string; short_description: string | null }[]) {
  return products.flatMap((product) => {
    const summary = eightWordSummaries[product.id];
    return summary && summary !== product.short_description
      ? [{ id: product.id, title: product.title, before: product.short_description, after: summary }]
      : [];
  });
}
