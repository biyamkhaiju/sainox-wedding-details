import { describe, it, expect } from "vitest";
import { calcTotal } from "@/lib/pricing";
describe("calcTotal", () => {
  it("standard price", () => expect(calcTotal({ familyTree: false, gallery: false })).toBe(15500));
  it("one add-on", () => expect(calcTotal({ familyTree: true, gallery: false })).toBe(17000));
  it("both add-ons", () => expect(calcTotal({ familyTree: true, gallery: true })).toBe(18500));
});
