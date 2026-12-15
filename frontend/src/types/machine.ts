import type { LineStatus } from "./line";

// Machine types returned by GET /machines and GET /lines/:id?period=.
export type MachineType =
  | "blower"
  | "filler"
  | "capper"
  | "labeler"
  | "packer"
  | "conveyor";

// Machine statuses returned by GET /machines and GET /lines/:id?period=.
export type MachineStatus = "running" | "faulty" | "idle";

// Machine list item returned by GET /machines.
export interface Machine {
  id: string;
  name: string;
  type: MachineType;
  status: MachineStatus;
  mtbf: number;
  uptime: number;
  line: { id: string; name: string; lineCode: string };
  factory: { id: string; name: string; code: string };
}

// Machine returned by GET /machines/:id.
export interface MachineDetails extends Omit<Machine, "line"> {
  line: { id: string; name: string; lineCode: string; status: LineStatus };
}

// Pagination metadata returned by GET /machines.
export interface MachineListMeta {
  page: number;
  limit: number;
  total: number;
  statusCounts: MachineStatusCounts;
}

// Status-count keys returned in GET /machines metadata.
export interface MachineStatusCounts {
  running: number;
  faulty: number;
  idle: number;
}

// Result returned by GET /machines.
export interface MachinesResult {
  data: Machine[];
  meta: MachineListMeta;
}

// Machine filters accepted by GET /machines.
export interface MachineFilters {
  factoryId?: string;
  lineId?: string;
  status?: MachineStatus;
  type?: MachineType;
  page?: number;
  limit?: number;
}
