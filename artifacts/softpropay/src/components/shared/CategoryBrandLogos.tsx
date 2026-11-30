import { siClaude, siUdemy, siCoursera, siExpressvpn, siNetflix, siYoutube } from "simple-icons";
import { siOpenaiLegacy, siPrimevideoLegacy } from "./extraBrandIcons";
import type { Product } from "@/types";

type Brand =
  | { name: string; icon: { path: string; hex: string } }
  | { name: string; microsoft: true }
  | { name: string; productMatch: RegExp }; // uses the logo already uploaded for that product

const BRANDS: Record<string, Brand[]> = {
  "ai-subscriptions": [{ name: "ChatGPT", icon: siOpenaiLegacy }, { name: "Claude", icon: siClaude }],
  learning: [{ name: "Udemy", icon: siUdemy }, { name: "Coursera", icon: siCoursera }],
  "software-licenses": [{ name: "Microsoft", microsoft: true }, { name: "ExpressVPN", icon: siExpressvpn }],
  streaming: [{ name: "Netflix", icon: siNetflix }, { name: "YouTube", icon: siYoutube }, { name: "Prime Video", icon: siPrimevideoLegacy }],
};

export function hasCategoryBrands(slug: string) {
  return slug in BRANDS;
}

export function CategoryBrandLogos({ slug, products }: { slug: string; products: Product[] }) {
  const brands = BRANDS[slug];
  if (!brands) return null;
  return (
    <span className="flex items-center justify-center -space-x-2" aria-hidden="true">
      {brands.map((b) => {
        let inner: React.ReactNode = null;
        if ("icon" in b) {
          inner = <svg viewBox="0 0 24 24" className="h-5 w-5" fill={`#${b.icon.hex}`}><path d={b.icon.path} /></svg>;
        } else if ("microsoft" in b) {
          inner = (
            <svg viewBox="0 0 24 24" className="h-5 w-5">
              <rect x="1" y="1" width="10.5" height="10.5" fill="#F25022" /><rect x="12.5" y="1" width="10.5" height="10.5" fill="#7FBA00" />
              <rect x="1" y="12.5" width="10.5" height="10.5" fill="#00A4EF" /><rect x="12.5" y="12.5" width="10.5" height="10.5" fill="#FFB900" />
            </svg>
          );
        } else {
          const logo = products.find((p) => b.productMatch.test(p.title) && /^(https?:|\/)/.test(p.logo))?.logo;
          inner = logo
            ? <img src={logo} alt="" width={28} height={28} loading="lazy" decoding="async" className="h-full w-full rounded-full object-cover" />
            : <span className="text-[10px] font-bold text-slate-800">{b.name.slice(0, 2)}</span>;
        }
        return (
          <span key={b.name} title={b.name} className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-white ring-2 ring-hero-bg">
            {inner}
          </span>
        );
      })}
    </span>
  );
}
