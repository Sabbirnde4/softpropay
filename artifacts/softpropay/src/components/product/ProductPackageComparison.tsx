import type { Product } from "@/types";
import { formatProductPrice } from "@/lib/productAnswer";

/** Readable without JavaScript, with the same package facts as the buy controls. */
export function ProductPackageComparison({ product }: { product: Product }) {
  const packages = product.packages.filter((pkg) => Number.isFinite(pkg.price) && pkg.price >= 0);
  if (!packages.length) return null;
  return (
    <section className="mt-8 border-t border-border pt-7" aria-labelledby="package-comparison-heading">
      <h2 id="package-comparison-heading" className="text-xl font-bold">Which {product.title} package should I choose?</h2>
      <p className="mt-2 text-sm text-muted-foreground">Compare the listed duration, account type and total package price before ordering. Unspecified details should be confirmed with support.</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[420px] text-left text-sm">
          <caption className="sr-only">{product.title} package prices and durations on SoftProPay</caption>
          <thead><tr className="border-b">
            {["Package", "Duration", "Account type", "Total price"].map((label) => <th key={label} scope="col" className="p-3">{label}</th>)}
          </tr></thead>
          <tbody>{packages.map((pkg) => (
            <tr key={pkg.id} className="border-b align-top">
              <th scope="row" className="p-3 font-medium">{pkg.name}{pkg.description && <p className="mt-1 font-normal text-muted-foreground">{pkg.description}</p>}</th>
              <td className="p-3">{pkg.duration.trim() || "Not specified"}</td>
              <td className="p-3">{pkg.accountType === "shared" ? "Shared" : pkg.accountType === "personal" ? "Personal" : "Not specified"}</td>
              <td className="whitespace-nowrap p-3 font-semibold">{formatProductPrice(pkg.price, product.currency)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  );
}
