import type { MachineType, MachineStatus } from "./machine";
import type { MetricsSummary } from "./metrics";

// Status values returned by factory line and line detail endpoints.
export type LineStatus = "active" | "stopped" | "maintenance";

// Line filter item returned by GET /factories/:id/lines.
export interface LineFilterItem {
  id: string;
  name: string;
  lineCode: string;
  status: LineStatus;
}

// Line fields returned by GET /factories/:id?period= and GET /lines/:id?period=.
export interface Line extends LineFilterItem {
  factoryId: string;
  designedSpeed: number;
}

// Machine summary embedded in GET /lines/:id?period=.
export interface LineMachine {
  name: string;
  type: MachineType;
  status: MachineStatus;
  mtbf: number;
  uptime: number;
}

// Payload returned by GET /lines/:id?period=.
export interface LineDetails {
  line: Line;
  machines: LineMachine[];
  metrics: MetricsSummary | null;
}
