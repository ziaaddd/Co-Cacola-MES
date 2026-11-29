import type { ApiSuccess } from "@/types/api";
import type {
  AuthProfileUser,
  ChangePasswordInput,
  LoginData,
  LoginInput,
  RegisterUserInput,
} from "@/types/auth";
import type { User } from "@/types/user";
import api from "./api";
import { unwrapData } from "./apiResponse";
import { setToken } from "./tokenStorage";

interface UserPayload {
  user: User;
}

interface ProfilePayload {
  user: AuthProfileUser;
}

interface PasswordUpdateResponse {
  success: true;
  message: string;
}

export async function login(input: LoginInput): Promise<LoginData> {
  const { data } = await api.post<ApiSuccess<LoginData>>("/auth/login", input);
  setToken(data.data.token);
  return unwrapData(data);
}

export async function registerUser(input: RegisterUserInput): Promise<User> {
  const { data } = await api.post<ApiSuccess<UserPayload>>(
    "/auth/register",
    input,
  );
  return unwrapData(data).user;
}

export async function getCurrentUser(): Promise<AuthProfileUser> {
  const { data } = await api.get<ApiSuccess<ProfilePayload>>("/auth/me");
  return unwrapData(data).user;
}

export async function updateCurrentUser(
  input: { name: string },
): Promise<AuthProfileUser> {
  const { data } = await api.patch<ApiSuccess<ProfilePayload>>(
    "/auth/me",
    input,
  );
  return unwrapData(data).user;
}

export async function changePassword(
  input: ChangePasswordInput,
): Promise<string> {
  const { data } = await api.patch<PasswordUpdateResponse>(
    "/auth/change-password",
    input,
  );
  return data.message;
}
