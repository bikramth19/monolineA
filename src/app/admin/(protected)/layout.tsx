import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";
export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) { const user = await getCurrentUser(); if (!user || !user.active) redirect("/admin/login"); const permissions = Array.from(new Set<string>(user.userRoles.flatMap((ur) => ur.role.rolePermissions.map((rp) => rp.permission.key as string)))); return <AdminShell user={{ name: user.name, email: user.email, permissions }}>{children}</AdminShell>; }
