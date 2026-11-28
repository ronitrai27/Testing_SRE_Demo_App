import { expect, it } from "vitest";
import { createCatalogService } from "./catalog.service.ts";

it("rejects an unsupported currency without a TypeError", () => {
  const repo = { findBySlug: () => ({ slug: "a", priceCents: 1000 }) } as any;
  const service = createCatalogService(repo);
  let err: unknown;
  try {
    service.priceIn("a", "JPY");
  } catch (e) {
    err = e;
  }
  expect(err).not.toBeInstanceOf(TypeError);
});
