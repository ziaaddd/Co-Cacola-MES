import type {
  MachineFilters,
  MachineStatus,
  MachineType,
} from "@/types/machine";

export const MACHINE_STATUSES = [
  "running",
  "idle",
  "faulty",
] as const satisfies readonly MachineStatus[];

export const MACHINE_TYPES = [
  "blower",
  "filler",
  "capper",
  "labeler",
  "packer",
  "conveyor",
] as const satisfies readonly MachineType[];

export const DEFAULT_LIMIT = 20;

export interface MachineFilterState {
  factoryId?: string;
  lineId?: string;
  status?: MachineStatus;
  type?: MachineType;
  page: number;
  machine?: string;
}

export interface MachineFilterContext {
  isAdmin: boolean;
  assignedFactoryId: string | null;
}

export interface MachineFilterPatch {
  factoryId?: string;
  lineId?: string;
  status?: MachineStatus;
  type?: MachineType;
  page?: number;
  machine?: string;
}

function isObjectId(value: string | null): value is string {
  return value !== null && /^[\da-f]{24}$/i.test(value);
}

function isMachineStatus(value: string | null): value is MachineStatus {
  return value !== null && MACHINE_STATUSES.some((status) => status === value);
}

function isMachineType(value: string | null): value is MachineType {
  return value !== null && MACHINE_TYPES.some((type) => type === value);
}

export function parseMachineFilters(
  searchParams: Pick<URLSearchParams, "get">,
  { isAdmin, assignedFactoryId }: MachineFilterContext,
): MachineFilterState {
  const requestedFactoryId = searchParams.get("factoryId");
  const factoryId = isAdmin
    ? isObjectId(requestedFactoryId)
      ? requestedFactoryId
      : undefined
    : (assignedFactoryId ?? undefined);
  const requestedLineId = searchParams.get("lineId");
  const rawPage = searchParams.get("page");
  const requestedPage =
    rawPage !== null && /^\d+$/.test(rawPage) ? Number(rawPage) : Number.NaN;

  const filters: MachineFilterState = {
    page:
      Number.isInteger(requestedPage) && requestedPage >= 1
        ? requestedPage
        : 1,
  };

  if (factoryId) filters.factoryId = factoryId;
  if (isObjectId(requestedLineId) && factoryId) {
    filters.lineId = requestedLineId;
  }

  const status = searchParams.get("status");
  if (isMachineStatus(status)) filters.status = status;

  const type = searchParams.get("type");
  if (isMachineType(type)) filters.type = type;

  const machine = searchParams.get("machine");
  if (isObjectId(machine)) filters.machine = machine;

  return filters;
}

export function serializeMachineFilters(
  filters: MachineFilterState,
): string {
  const params = new URLSearchParams();
  if (filters.factoryId) params.set("factoryId", filters.factoryId);
  if (filters.lineId) params.set("lineId", filters.lineId);
  if (filters.status) params.set("status", filters.status);
  if (filters.type) params.set("type", filters.type);
  if (filters.page > 1) params.set("page", String(filters.page));
  if (filters.machine) params.set("machine", filters.machine);
  return params.toString();
}

export function applyFilterChange(
  current: MachineFilterState,
  patch: MachineFilterPatch,
): MachineFilterState {
  const next: MachineFilterState = { ...current, ...patch };
  const factoryChanged =
    Object.hasOwn(patch, "factoryId") &&
    patch.factoryId !== current.factoryId;

  if (factoryChanged) delete next.lineId;

  const changedFilter = (
    ["factoryId", "lineId", "status", "type"] as const
  ).some(
    (key) =>
      Object.hasOwn(patch, key) && patch[key] !== current[key],
  );
  if (changedFilter) next.page = 1;

  return next;
}

export function buildMachinesApiParams(
  filters: MachineFilterState,
  { omitStatus }: { omitStatus: boolean },
): MachineFilters {
  return {
    ...(filters.factoryId ? { factoryId: filters.factoryId } : {}),
    ...(filters.lineId ? { lineId: filters.lineId } : {}),
    ...(!omitStatus && filters.status ? { status: filters.status } : {}),
    ...(filters.type ? { type: filters.type } : {}),
    page: filters.page,
    limit: DEFAULT_LIMIT,
  };
}
