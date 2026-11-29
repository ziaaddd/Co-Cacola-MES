// Planning status values returned by GET /lines/:id/planning.
export type PlanningStatus = "planned" | "in_progress";

// Planning item returned by GET /lines/:id/planning.
export interface PlanningItem {
  id: string;
  lineId: string;
  productSKU: string;
  targetQuantity: number;
  producedQuantity: number;
  startTime: string;
  endTime: string;
  status: PlanningStatus;
  progress: number;
}
