import type { AuthProfileUser } from "@/types/auth";

export function getHomePath(user: AuthProfileUser): string | null {
  if (user.role === "admin") return "/dashboard";
  if (!user.assignedFactory) return null;
  return `/factories/${encodeURIComponent(user.assignedFactory.id)}`;
}

export function canAccessFactory(
  user: AuthProfileUser,
  factoryId: string,
): boolean {
  return (
    user.role === "admin" || user.assignedFactory?.id === factoryId
  );
}
