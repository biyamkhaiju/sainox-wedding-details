export const BASE_PRICE = 15500;
export const ADDON_PRICE = 1500;
export function calcTotal(addons: { familyTree: boolean; gallery: boolean }): number {
  return BASE_PRICE + (addons.familyTree ? ADDON_PRICE : 0) + (addons.gallery ? ADDON_PRICE : 0);
}
export const formatNpr = (n: number) => `NPR ${n.toLocaleString("en-US")}`;
