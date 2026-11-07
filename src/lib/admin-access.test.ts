import { describe, it } from "node:test";
import { strictEqual } from "node:assert";
import { canAccessAdmin } from "./admin-access";

describe("management access", () => {
  it("denies guests", () => strictEqual(canAccessAdmin([]), false));
  it("denies customers", () => strictEqual(canAccessAdmin(["customer"]), false));
  it("allows administrators", () => strictEqual(canAccessAdmin(["admin"]), true));
  it("allows independent owners", () => strictEqual(canAccessAdmin(["owner"]), true));
});