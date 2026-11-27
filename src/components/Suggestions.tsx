import { getProducts } from "@/lib/data";
import { Rail } from "./Rail";

/** Best sellers with photos, shown under pages that would otherwise end in empty space. */
export async function Suggestions({ title = "Popular right now" }: { title?: string }) {
  const products = (await getProducts({ category: ["footwear"], sort: "best", instock: true })).filter((p) => p.variants[0].image);
  return <Rail title={title} products={products.slice(0, 8)} />;
}
