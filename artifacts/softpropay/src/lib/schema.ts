import { siteConfig } from "@/config/siteConfig";
import { getProductAnswerFacts } from "@/lib/productAnswer";
import type { Product } from "@/types";
import { CONTENT_RESOURCES, CONTENT_TITLE, CONTENT_DESCRIPTION } from "@/lib/contentHub";

export const SITE_URL = "https://www.softpropay.com";
export const ENTITY_IDS = {
  store: `${SITE_URL}/#organization`,
  website: `${SITE_URL}/#website`,
  support: `${SITE_URL}/#customer-support`,
  country: `${SITE_URL}/#bangladesh`,
  logo: `${SITE_URL}/#logo`,
} as const;

type SchemaNode = Record<string, unknown>;
const ref = (id: string) => ({ "@id": id });
export const canonicalUrl = (path: string) => new URL(path, `${SITE_URL}/`).href;
export const productUrl = (slug: string) => canonicalUrl(`/products/${encodeURIComponent(slug)}`);

export function jsonLdScript(nodes: SchemaNode[]) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c"),
  };
}

export function getSiteGraph(logoPath: string): SchemaNode[] {
  const socialProfiles = Object.values(siteConfig.socials).filter((value) => {
    const url = new URL(value);
    return url.protocol === "https:" && url.pathname !== "/";
  });
  return [
    {
      "@type": "OnlineStore", "@id": ENTITY_IDS.store,
      name: siteConfig.businessName, description: siteConfig.description,
      url: canonicalUrl("/"), logo: ref(ENTITY_IDS.logo),
      email: siteConfig.supportEmail, telephone: `+${siteConfig.whatsappNumber}`,
      areaServed: ref(ENTITY_IDS.country), contactPoint: ref(ENTITY_IDS.support),
      sameAs: [...socialProfiles, `https://t.me/${siteConfig.telegramUsername}`],
    },
    {
      "@type": "WebSite", "@id": ENTITY_IDS.website,
      name: siteConfig.businessName, url: canonicalUrl("/"),
      publisher: ref(ENTITY_IDS.store), inLanguage: "en",
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${canonicalUrl("/products")}?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "ContactPoint", "@id": ENTITY_IDS.support,
      contactType: "customer support", telephone: `+${siteConfig.whatsappNumber}`,
      email: siteConfig.supportEmail, url: canonicalUrl("/contact"),
      availableLanguage: ["en", "bn"], areaServed: ref(ENTITY_IDS.country),
    },
    { "@type": "Country", "@id": ENTITY_IDS.country, name: "Bangladesh" },
    { "@type": "ImageObject", "@id": ENTITY_IDS.logo, url: canonicalUrl(logoPath), caption: siteConfig.businessName },
  ];
}

export function getPageGraph(path: string, name: string, description: string, type = "WebPage", mainEntity?: string): SchemaNode[] {
  const url = canonicalUrl(path);
  return [{
    "@type": type, "@id": `${url}#webpage`, url, name, description,
    isPartOf: ref(ENTITY_IDS.website), publisher: ref(ENTITY_IDS.store),
    about: ref(ENTITY_IDS.store), inLanguage: "en",
    ...(mainEntity ? { mainEntity: ref(mainEntity) } : {}),
  }];
}

export function getCatalogGraph(products: Product[], name: string, description: string): SchemaNode[] {
  const url = canonicalUrl("/products");
  return [
    ...getPageGraph("/products", name, description, "CollectionPage", `${url}#catalog`),
    {
      "@type": "ItemList", "@id": `${url}#catalog`, name: "SoftProPay Catalog",
      numberOfItems: products.length,
      itemListElement: products.map((product, index) => ({
        "@type": "ListItem", position: index + 1,
        item: { "@type": "Product", "@id": `${productUrl(product.slug)}#product`, name: product.title, url: productUrl(product.slug) },
      })),
    },
  ];
}

export function getProductGraph(product: Product, description: string, faqs: { question: string; answer: string }[] = []): SchemaNode[] {
  const url = productUrl(product.slug);
  const productId = `${url}#product`;
  const brandId = `${SITE_URL}/#brand-${encodeURIComponent(product.brand.trim())}`;
  const availability = product.availability === "out_of_stock" ? "OutOfStock" : product.availability === "limited" ? "LimitedAvailability" : "InStock";
  const offers = product.packages.filter((pkg) => Number.isFinite(pkg.price) && pkg.price >= 0).map((pkg) => ({
    "@type": "Offer", "@id": `${url}#offer-${encodeURIComponent(pkg.id)}`,
    name: `${product.title} — ${pkg.name}`, url: `${url}#product-packages`,
    ...(pkg.duration.trim() || pkg.description?.trim() ? {
      description: [pkg.duration.trim(), pkg.accountType ? `${pkg.accountType} account` : "", pkg.description?.trim()].filter(Boolean).join(". "),
    } : {}),
    price: pkg.price, priceCurrency: product.currency || siteConfig.defaultCurrency,
    availability: `https://schema.org/${availability}`,
    seller: ref(ENTITY_IDS.store), itemOffered: ref(productId),
  }));
  const details = getProductAnswerFacts(product).details;
  const nodes: SchemaNode[] = [
    ...getPageGraph(`/products/${encodeURIComponent(product.slug)}`, product.title, description, "ItemPage", productId)
      .map((page) => ({ ...page, about: ref(productId), breadcrumb: ref(`${url}#breadcrumb`) })),
    {
      "@type": "Product", "@id": productId, url, name: product.title, description,
      sku: product.id, mainEntityOfPage: ref(`${url}#webpage`),
      ...(product.updatedAt ? { dateModified: product.updatedAt } : {}),
      ...(product.brand.trim() ? { brand: ref(brandId) } : {}),
      ...(product.category ? { category: product.category } : {}),
      ...(product.logo.startsWith("https://") || product.logo.startsWith("/") ? {
        image: [product.logo.startsWith("/") ? canonicalUrl(product.logo) : product.logo],
      } : {}),
      ...(offers.length ? { offers: offers.map((offer) => ref(offer["@id"])) } : {}),
      ...(product.reviewCount > 0 && Number.isFinite(product.rating) && product.rating >= 1 && product.rating <= 5 ? {
        aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount, bestRating: 5, worstRating: 1 },
      } : {}),
      ...(details.length ? { additionalProperty: details.map(({ label, value }) => ({ "@type": "PropertyValue", name: label, value })) } : {}),
    },
    ...offers,
    {
      "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: canonicalUrl("/") },
        { "@type": "ListItem", position: 2, name: "Products", item: canonicalUrl("/products") },
        { "@type": "ListItem", position: 3, name: product.title, item: url },
      ],
    },
  ];
  if (faqs.length) {
    nodes.push({
      "@type": "FAQPage", "@id": `${url}#faq`, isPartOf: ref(`${url}#webpage`), about: ref(productId),
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
    });
  }
  if (product.brand.trim()) nodes.push({ "@type": "Brand", "@id": brandId, name: product.brand });
  return nodes;
}
export const guideUrl = (slug: string) => canonicalUrl(`/guides/${encodeURIComponent(slug)}`);

export function getContentHubGraph(posts: { status: string; slug: string; title: string }[]): SchemaNode[] {
  const url = canonicalUrl("/guides");
  const entries = [
    ...CONTENT_RESOURCES.map((resource) => ({ name: resource.title, url: canonicalUrl(resource.to) })),
    ...posts.filter((post) => post.status === "published").map((post) => ({ name: post.title, url: guideUrl(post.slug) })),
  ];
  return [
    ...getPageGraph("/guides", CONTENT_TITLE, CONTENT_DESCRIPTION, "CollectionPage", `${url}#content`),
    {
      "@type": "ItemList", "@id": `${url}#content`, name: "SoftProPay content and buying guides",
      numberOfItems: entries.length,
      itemListElement: entries.map((entry, index) => ({ "@type": "ListItem", position: index + 1, item: { "@type": "WebPage", ...entry } })),
    },
  ];
}

export function getArticleGraph(post: {
  slug: string; title: string; description: string; author: string; topic: string;
  published_at: string | null; updated_at: string; cover_url: string | null;
  faqs: { question: string; answer: string }[];
}): SchemaNode[] {
  const url = guideUrl(post.slug);
  const articleId = `${url}#article`;
  const nodes: SchemaNode[] = [
    ...getPageGraph(`/guides/${encodeURIComponent(post.slug)}`, post.title, post.description, "WebPage", articleId)
      .map((page) => ({ ...page, breadcrumb: ref(`${url}#breadcrumb`) })),
    {
      "@type": "Article", "@id": articleId, headline: post.title, description: post.description, url,
      mainEntityOfPage: ref(`${url}#webpage`), publisher: ref(ENTITY_IDS.store), inLanguage: "en",
      author: { "@type": "Organization", name: post.author || siteConfig.businessName, url: canonicalUrl("/about") },
      ...(post.published_at ? { datePublished: post.published_at } : {}),
      dateModified: post.updated_at,
      ...(post.topic ? { articleSection: post.topic } : {}),
      ...(post.cover_url?.startsWith("https://") ? { image: [post.cover_url] } : {}),
    },
    {
      "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: canonicalUrl("/") },
        { "@type": "ListItem", position: 2, name: "Content", item: canonicalUrl("/guides") },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];
  if (post.faqs.length) {
    nodes.push({
      "@type": "FAQPage", "@id": `${url}#faq`, isPartOf: ref(`${url}#webpage`),
      mainEntity: post.faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
    });
  }
  return nodes;
}
