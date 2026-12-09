import { prisma } from "@/lib/prisma";

export const PERMISSION_GROUPS: Record<string, string[]> = {
  pages: ["view", "add", "edit", "delete"],
  blogs: ["view", "add", "edit", "delete"],
  banners: ["view", "add", "edit", "delete"],
  courses: ["view", "add", "edit", "delete"],
  enquiries: ["view", "edit", "delete"],
  media: ["view", "add", "delete"],
  users: ["view", "add", "edit", "delete"],
  roles: ["view", "add", "edit", "delete"],
  settings: ["view", "edit"],
  dashboard: ["view"],
};

export async function hasPermission(userId: string, permissionKey: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { userRoles: { include: { role: { include: { rolePermissions: { include: { permission: true } } } } } } },
  });
  if (!user || !user.active) return false;
  if (user.userRoles.some((ur) => ur.role.slug === "super-admin")) return true;
  return user.userRoles.some((ur) => ur.role.rolePermissions.some((rp) => rp.permission.key === permissionKey));
}
