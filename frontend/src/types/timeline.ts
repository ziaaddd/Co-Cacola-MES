import type { PeriodMeta } from "./api";

// Status values returned by GET /factories/:id/timeline and line timeline endpoints.
export type TimelineStatus = "running" | "stopped" | "maintenance" | "faulty" | "idle";

// Timeline event returned by GET /factories/:id/timeline and GET /lines/:id/timeline.
export interface TimelineEvent {
  status: TimelineStatus;
  startedAt: string;
  endedAt: string | null;
  reason: string;
}

// Line timeline returned by GET /factories/:id/timeline.
export interface FactoryLineTimeline {
  lineId: string;
  name: string;
  lineCode: string;
  statusTimeline: TimelineEvent[];
}

// Line timeline returned by GET /lines/:id/timeline.
export interface LineTimeline {
  lineId: string;
  statusTimeline: TimelineEvent[];
}

// Result returned by GET /factories/:id/timeline.
export interface FactoryTimelineResult {
  data: FactoryLineTimeline[];
  meta: PeriodMeta;
}

// Result returned by GET /lines/:id/timeline.
export interface LineTimelineResult {
  data: LineTimeline;
  meta: PeriodMeta;
}
