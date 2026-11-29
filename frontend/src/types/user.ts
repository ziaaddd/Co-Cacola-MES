import type { FactoryReference } from "./factory";
import type { PaginationMeta } from "./api";

// Roles returned by authentication, user, and registration endpoints.
export type UserRole =
  | "admin"
  | "plant_manager"
  | "line_supervisor"
  | "maintenance_engineer";

// User returned by GET /users and nested GET /users/:id responses.
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  assignedFactory: FactoryReference | null;
  createdAt: string;
}

// Result returned by GET /users.
export interface UsersResult {
  data: User[];
  meta: PaginationMeta;
}

// Payload returned by GET /users/:id, PATCH /users/:id, and POST /auth/register.
export interface UserData {
  user: User;
}

// Request body accepted by PATCH /users/:id.
export interface UpdateUserInput {
  name?: string;
  role?: UserRole;
  assignedFactory?: string | null;
}

// Filters accepted by GET /users.
export interface UserFilters {
  role?: UserRole;
  factoryId?: string;
  search?: string;
  page?: number;
  limit?: number;
}
