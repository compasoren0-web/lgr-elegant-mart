import { describe, expect, it } from "bun:test";
import { canAccessAdmin } from "./admin-access";

describe("management access", () => {
  it("denies guests", () => expect(canAccessAdmin([])).toBe(false));
  it("denies customers", () => expect(canAccessAdmin(["customer"])).toBe(false));
  it("allows administrators", () => expect(canAccessAdmin(["admin"])).toBe(true));
  it("allows independent owners", () => expect(canAccessAdmin(["owner"])).toBe(true));
});