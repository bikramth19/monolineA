import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { createSession, COOKIE_NAME } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    const user = await prisma.user.findUnique({ where: { email: String(email).toLowerCase().trim() }, include: { userRoles: { include: { role: true } } } });
    if (!user || !user.active || !(await bcrypt.compare(String(password), user.passwordHash))) return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    const token = await createSession(user.id, user.email);
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
    return NextResponse.json({ success: true, user: { id: user.id, name: user.name, email: user.email, roles: user.userRoles.map((r) => r.role.name) } });
  } catch { return NextResponse.json({ error: "Unable to sign in. Check the database configuration." }, { status: 500 }); }
}
