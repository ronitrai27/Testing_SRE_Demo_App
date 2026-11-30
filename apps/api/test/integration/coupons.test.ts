import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createPromotionsRouter } from "../../src/modules/promotions/index.ts";
import { startApp, type TestApp } from "../support/harness.ts";

describe("coupon lookup", () => {
  let app: TestApp;
  beforeEach(async () => {
    app = await startApp();
  });
  afterEach(() => app.stop());

  it("looks up a seeded coupon", () => {
    const code = (app.db.prepare("SELECT code FROM coupons LIMIT 1").get() as { code: string }).code;
    const router = createPromotionsRouter(app.db) as any;
    const handler = router.stack[0].route.stack[0].handle;
    let body: any;
    const res = { json: (b: unknown) => (body = b) };
    handler({ params: { code: code.toLowerCase() } }, res, () => {});
    expect(body).toMatchObject({ code });
  });
});
