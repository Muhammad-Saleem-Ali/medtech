import assert from "node:assert/strict";
import test from "node:test";
import { parseAddress } from "./addresses";

const address = {
  name: "Alex Morgan",
  company: "",
  line1: "10 Main Street",
  line2: "",
  country: "US",
  region: "New York",
  city: "New York",
  postalCode: "10001",
  phone: "12125550123",
};

test("saved and checkout addresses require a state or province", () => {
  assert.equal(parseAddress({ ...address, region: "" }), undefined);
  assert.deepEqual(parseAddress(address), address);
});
