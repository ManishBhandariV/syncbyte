import "server-only";
import {
  getCategoryUrl,
  getProductUrl,
  type ProductCategories,
} from "@/lib/data/products";
import { displayName, type ProductMetaMap } from "@/lib/data/product-meta";

export type SearchResult =
  | {
      type: "category";
      name: string;
      description: string;
      category: string;
      category_slug: string;
      url: string;
      icon: string;
      product_count: number;
    }
  | {
      type: "product";
      id: string;
      name: string;
      description: string;
      category: string;
      category_slug: string;
      url: string;
    };

/** Letters and digits only, so "HL200", "HL 200" and "hl-200" all compare equal. */
function compact(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

/**
 * Searches the catalogue the site actually shows. Pass the result of
 * loadEffectiveCategories(), not the static productCategories: only the former
 * includes products added or imported in the admin panel, and leaves out hidden
 * ones.
 */
export function search(
  query: string,
  categories: ProductCategories,
  meta: ProductMetaMap,
): SearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const compactQ = compact(q);

  const results: SearchResult[] = [];
  for (const [slug, category] of Object.entries(categories)) {
    if (category.name.toLowerCase().includes(q)) {
      results.push({
        type: "category",
        name: category.name,
        description: category.description,
        category: "Product Category",
        category_slug: slug,
        url: getCategoryUrl(slug),
        icon: category.icon,
        product_count: category.products.length,
      });
    }
    for (const product of category.products) {
      const shownName = displayName(product, meta);
      const names = [shownName, product.name, product.id];
      if (
        [...names, product.short_desc].some((s) => s.toLowerCase().includes(q)) ||
        (compactQ.length >= 2 && names.some((s) => compact(s).includes(compactQ)))
      ) {
        results.push({
          type: "product",
          id: product.id,
          name: shownName,
          description: product.short_desc,
          category: category.name,
          category_slug: slug,
          url: getProductUrl(slug, product.id),
        });
      }
    }
  }
  return results;
}
