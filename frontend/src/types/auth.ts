import type { UserRole } from "./user";

// User returned by POST /auth/login; assignedFactory is an id or null.
export interface LoginUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  assignedFactory: string | null;
  createdAt: string;
}

// Payload returned by POST /auth/login.
export interface LoginData {
  token: string;
  user: LoginUser;
}

// Profile returned by GET /auth/me and PATCH /auth/me.
export interface AuthProfileUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  assignedFactory: { id: string; name: string } | null;
}

// Request body accepted by POST /auth/login.
export interface LoginInput {
  email: string;
  password: string;
}

// Request body accepted by POST /auth/register.
export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  assignedFactory: string | null;
}

// Request body accepted by PATCH /auth/me.
export interface UpdateProfileInput {
  name: string;
}

// Request body accepted by PATCH /auth/change-password.
export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}
