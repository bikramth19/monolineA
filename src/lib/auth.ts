import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/permissions";

const COOKIE_NAME = "monoline_session";
const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "development-only-change-this-secret-please-123456");

export async function createSession(userId: string, email: string) {
  return new SignJWT({ email }).setProtectedHeader({ alg: "HS256" }).setSubject(userId).setIssuedAt().setExpirationTime("7d").sign(secret);
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    if (!payload.sub) return null;
    return await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, active: true, userRoles: { include: { role: { select: { id: true, name: true, slug: true, rolePermissions: { select: { permission: { select: { key: true } } } } } } } } },
    });
  } catch { return null; }
}

export async function authorize(permission: string) {
  const user = await getCurrentUser();
  if (!user || !user.active) return { user: null, status: 401 as const };
  const allowed = await hasPermission(user.id, permission);
  if (!allowed) return { user: null, status: 403 as const };
  return { user, status: 200 as const };
}

export { COOKIE_NAME };
