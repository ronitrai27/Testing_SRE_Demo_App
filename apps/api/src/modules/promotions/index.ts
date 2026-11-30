import { Router } from "express";
import type { Database } from "../../platform/database/index.ts";
import { notFound } from "../../platform/http/index.ts";

type Coupon = { code: string; percentOff: number; expiresAt: string | null };

/** Coupons shoppers type at checkout, such as "FIRSTDIP". */
export function createPromotionsRouter(db: Database): Router {
  const findCoupon = (code: string): Coupon | undefined =>
    db
      .prepare(
        "SELECT code, percent_off AS percentOff, expiry_date AS expiresAt FROM coupons WHERE code = ?",
      )
      .get(code) as Coupon | undefined;

  return Router().get("/:code", (req, res) => {
    const coupon = findCoupon(req.params.code.toUpperCase());
    if (!coupon) throw notFound("Coupon");
    const expired = coupon.expiresAt !== null && new Date(coupon.expiresAt) < new Date();
    res.json({ code: coupon.code, percentOff: coupon.percentOff, valid: !expired });
  });
}
