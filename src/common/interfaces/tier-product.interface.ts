import { HelperProducts } from "../../products/providers/helper-products";
export type ProductTier = "economy" | "median" | "high";


export interface TierProduct {
  categoryId: string;
  tier: ProductTier;
  product: ReturnType<HelperProducts["toPublic"]>;
}