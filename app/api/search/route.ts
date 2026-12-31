import { getImageProps } from "next/image";
import { NextResponse } from "next/server";
import { search } from "@/lib/data/search";
import { bestProductImage, loadProductMeta } from "@/lib/data/product-meta";
import { loadEffectiveCategories } from "@/lib/data/products-server";
import { loadProductImagesMap } from "@/lib/data/product-images-server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const meta = await loadProductMeta();
  const [categories, imagesMap] = await Promise.all([
    loadEffectiveCategories(meta),
    loadProductImagesMap(),
  ]);
  const results = search(q, categories, meta)
    .filter((r) => r.type === "product")
    .slice(0, 8)
    .map((r) => ({
      name: r.name,
      category: r.category,
      url: r.url,
      // r is narrowed to product variant above
      // The dropdown in public/js/main.js puts this straight into an <img>, so
      // hand it a resized URL. The original would be a full-size Blob download
      // for every suggestion shown.
      image: getImageProps({
        src: bestProductImage(
          (r as Extract<typeof r, { type: "product" }>).id,
          meta,
          imagesMap,
        ),
        alt: "",
        width: 50,
        height: 50,
      }).props.src,
    }));
  return NextResponse.json({ results });
}
