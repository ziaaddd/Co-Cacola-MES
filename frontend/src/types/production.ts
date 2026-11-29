import type { ProductionVolume } from "./metrics";

// SKU production totals returned by GET /lines/:id/production-by-sku.
export interface ProductionBySku {
  sku: string;
  productionVolume: ProductionVolume;
}
