import assert from "node:assert/strict";
import test from "node:test";
import { getShopPricing } from "./config";

test("checkout charges $15 shipping and accepts US shipping addresses only", () => {
  const pricing = getShopPricing([{ slug: "test-product", unitCents: 4_900 }]);
  assert.equal(pricing.shippingCents, 1_500);
  assert.deepEqual(pricing.countries, ["US"]);
});
