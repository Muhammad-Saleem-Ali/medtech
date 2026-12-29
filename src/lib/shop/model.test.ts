import assert from "node:assert/strict";
import test from "node:test";
import { accountDestination, calculateTotals, cartUnitCount, firstOrderDiscountCents, firstOrderPromoCode } from "./model";

test("cart sign-in returns to the cart without allowing external destinations", () => {
  assert.equal(accountDestination("/cart"), "/cart");
  assert.equal(accountDestination("https://example.com/cart"), "/account");
});

test("cart badge counts total units and pending cart changes", () => {
  const lines = [{ slug: "gloves", quantity: 2 }, { slug: "wipes", quantity: 1 }];
  assert.equal(cartUnitCount(lines), 3);
  assert.equal(cartUnitCount(lines, [{ type: "add", slug: "gloves", quantity: 2 }]), 5);
  assert.equal(cartUnitCount(lines, [{ type: "set", slug: "wipes", quantity: 0 }]), 2);
  assert.equal(cartUnitCount(lines, [
    { type: "add", slug: "gloves", quantity: 2 },
    { type: "set", slug: "gloves", quantity: 1 },
  ]), 2);
});

test("FIRST15 reduces the product subtotal and leaves standard shipping unchanged", () => {
  assert.equal(firstOrderPromoCode, "FIRST15");
  const discount = firstOrderDiscountCents(10_000);
  assert.equal(discount, 1_500);
  assert.deepEqual(calculateTotals(10_000, 1_500, discount), {
    subtotalCents: 10_000,
    discountCents: 1_500,
    shippingCents: 1_500,
    taxCents: 0,
    totalCents: 10_000,
  });
});

test("regular orders and cent rounding use the same total calculation", () => {
  assert.equal(firstOrderDiscountCents(3_333), 500);
  assert.deepEqual(calculateTotals(3_333, 1_500), {
    subtotalCents: 3_333,
    discountCents: 0,
    shippingCents: 1_500,
    taxCents: 0,
    totalCents: 4_833,
  });
});
