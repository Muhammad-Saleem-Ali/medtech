import assert from "node:assert/strict";
import test from "node:test";
import { writeProduct } from "./products";

function productForm(type: "simple" | "variants") {
  const form = new FormData();
  form.set("name", "Test product");
  form.set("slug", "test-product");
  form.set("category", "test-category");
  form.set("sku", "TEST-1");
  form.set("type", type);
  form.set("position", "0");
  form.set("summary", "Test summary");
  form.set("description", "Test description");
  return form;
}

test("admin rejects a simple product without a selling price before writing to the database", async () => {
  const result = await writeProduct(productForm("simple"), null);
  assert.match(result.error ?? "", /Enter the selling price for Test product/);
});

test("admin rejects an unpriced variation before writing to the database", async () => {
  const form = productForm("variants");
  form.set("variantRow", "test-variant");
  form.set("name-test-variant", "Test option");
  form.set("sku-test-variant", "TEST-2");
  form.set("position-test-variant", "0");
  const result = await writeProduct(form, null);
  assert.match(result.error ?? "", /Enter the selling price for Test option/);
});
