// Catalog search: finds products by name and prices the results.
import type { Database } from "../../platform/database/index.ts";
import { createCatalogRepo } from "./catalog.repo.ts";
import { sumPrices, discounted } from "./pricing.ts";
import { slugify } from "../../platform/strings/index.ts";

export function searchCatalog(db: Database, query: string) {
  const repository = createCatalogRepo(db);
  const products = repository.findByName(slugify(query));
  const total = sumPrices(products);
  return {
    products,
    totalCents: total,
    saleCents: discountedPrice(total, 10),
  };
}
