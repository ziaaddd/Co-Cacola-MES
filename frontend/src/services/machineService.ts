import type { ApiSuccess } from "@/types/api";
import type {
  MachineDetails,
  MachineFilters,
  MachinesResult,
  Machine,
} from "@/types/machine";
import api from "./api";
import { unwrapData, unwrapResult } from "./apiResponse";

export async function getMachines(
  filters: MachineFilters = {},
): Promise<MachinesResult> {
  const { data } = await api.get<
    ApiSuccess<Machine[], MachinesResult["meta"]>
  >("/machines", { params: filters });
  return unwrapResult(data, "GET /machines");
}

export async function getMachine(machineId: string): Promise<MachineDetails> {
  const { data } = await api.get<ApiSuccess<MachineDetails>>(
    `/machines/${encodeURIComponent(machineId)}`,
  );
  return unwrapData(data);
}
