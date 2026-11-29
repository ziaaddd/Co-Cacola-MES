import type { ApiSuccess } from "@/types/api";
import type {
  UpdateUserInput,
  User,
  UserData,
  UserFilters,
  UsersResult,
} from "@/types/user";
import api from "./api";
import { unwrapData, unwrapResult } from "./apiResponse";

export async function getUsers(
  filters: UserFilters = {},
): Promise<UsersResult> {
  const { data } = await api.get<ApiSuccess<User[], UsersResult["meta"]>>(
    "/users",
    { params: filters },
  );
  return unwrapResult(data, "GET /users");
}

export async function getUser(userId: string): Promise<User> {
  const { data } = await api.get<ApiSuccess<UserData>>(
    `/users/${encodeURIComponent(userId)}`,
  );
  return unwrapData(data).user;
}

export async function updateUser(
  userId: string,
  input: UpdateUserInput,
): Promise<User> {
  const { data } = await api.patch<ApiSuccess<UserData>>(
    `/users/${encodeURIComponent(userId)}`,
    input,
  );
  return unwrapData(data).user;
}

export async function deleteUser(userId: string): Promise<string> {
  const { data } = await api.delete<ApiSuccess<{ id: string }>>(
    `/users/${encodeURIComponent(userId)}`,
  );
  return unwrapData(data).id;
}
