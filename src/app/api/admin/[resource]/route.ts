import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authorize } from "@/lib/auth";

const modelNames: Record<string, string> = { pages: "page", blogs: "blog", banners: "banner", courses: "course", enquiries: "inquiry", media: "media", users: "user", roles: "role" };
const includes: Record<string, any> = {
  courses: { modules: { orderBy: { displayOrder: "asc" }, include: { topics: { orderBy: { displayOrder: "asc" } } } } },
  enquiries: { course: true, assignedTo: { select: { id: true, name: true, email: true } } },
  users: { userRoles: { include: { role: true } } },
  roles: { rolePermissions: { include: { permission: true } } },
};
const permissionFor = (resource: string, action: string) => `${resource}.${action}`;
const fail = (message: string, status: number) => NextResponse.json({ error: message }, { status });

export async function GET(request: NextRequest, context: { params: Promise<{ resource: string }> }) {
  const { resource } = await context.params;
  if (resource === "settings") {
    const auth = await authorize("settings.view"); if (!auth.user) return fail("Not authorised", auth.status);
    try { const rows = await prisma.siteSetting.findMany(); return NextResponse.json(Object.fromEntries(rows.map((r) => [r.key, r.value]))); } catch { return fail("Unable to load settings", 500); }
  }
  const modelName = modelNames[resource]; if (!modelName) return fail("Unknown resource", 404);
  const auth = await authorize(permissionFor(resource, "view")); if (!auth.user) return fail("Not authorised", auth.status);
  try {
    const model = (prisma as any)[modelName];
    const rows = await model.findMany({ include: includes[resource], orderBy: { createdAt: "desc" } });
    return NextResponse.json(rows);
  } catch { return fail(`Unable to load ${resource}`, 500); }
}

export async function POST(request: NextRequest, context: { params: Promise<{ resource: string }> }) {
  const { resource } = await context.params;
  if (resource === "settings") return fail("Use PATCH to save settings", 405);
  const modelName = modelNames[resource]; if (!modelName) return fail("Unknown resource", 404);
  const auth = await authorize(permissionFor(resource, "add")); if (!auth.user) return fail("Not authorised", auth.status);
  try {
    const body = await request.json(); let created: any;
    if (resource === "pages") created = await prisma.page.create({ data: { title: body.title, slug: body.slug, excerpt: body.excerpt || null, content: body.content || "", featuredImage: body.featuredImage || null, seoTitle: body.seoTitle || null, seoDescription: body.seoDescription || null, status: body.status || "DRAFT" } });
    else if (resource === "blogs") created = await prisma.blog.create({ data: { title: body.title, slug: body.slug, excerpt: body.excerpt || null, content: body.content || "", featuredImage: body.featuredImage || null, category: body.category || null, author: body.author || auth.user.name, status: body.status || "DRAFT", publishedAt: body.status === "PUBLISHED" ? new Date() : null } });
    else if (resource === "banners") created = await prisma.banner.create({ data: { title: body.title, subtitle: body.subtitle || null, description: body.description || null, imageDesktop: body.imageDesktop || null, imageMobile: body.imageMobile || null, buttonText: body.buttonText || null, buttonUrl: body.buttonUrl || null, textAlignment: body.textAlignment || "left", displayOrder: Number(body.displayOrder || 0), active: body.active !== false } });
    else if (resource === "courses") {
      const modules = Array.isArray(body.modules) ? body.modules : [];
      created = await prisma.course.create({ data: { title: body.title, slug: body.slug, shortDescription: body.shortDescription || null, description: body.description || null, thumbnail: body.thumbnail || null, duration: body.duration || null, mode: body.mode || "Online & Offline", fee: body.fee || null, status: body.status || "DRAFT", featured: Boolean(body.featured), modules: { create: modules.map((m: any, i: number) => ({ title: m.title, volume: m.volume || null, displayOrder: i + 1, topics: { create: (m.topics || []).map((t: any, j: number) => ({ title: typeof t === "string" ? t : t.title, description: typeof t === "string" ? null : t.description, displayOrder: j + 1 })) } })) } }, include: includes.courses });
    }
    else if (resource === "users") {
      if (!body.password || String(body.password).length < 8) return fail("Password must contain at least 8 characters", 400);
      const passwordHash = await bcrypt.hash(String(body.password), 12);
      created = await prisma.user.create({ data: { name: body.name, email: String(body.email).toLowerCase(), passwordHash, active: body.active !== false, userRoles: body.roleId ? { create: { roleId: body.roleId } } : undefined }, include: includes.users });
    }
    else if (resource === "roles") {
      const keys = Array.isArray(body.permissions) ? body.permissions : String(body.permissions || "").split(",").map((s: string) => s.trim()).filter(Boolean);
      const perms = await prisma.permission.findMany({ where: { key: { in: keys } } });
      created = await prisma.role.create({ data: { name: body.name, slug: body.slug, description: body.description || null, rolePermissions: { create: perms.map((p) => ({ permissionId: p.id })) } }, include: includes.roles });
    }
    else return fail("This resource cannot be created through this endpoint", 405);
    await prisma.auditLog.create({ data: { userId: auth.user.id, action: "CREATE", entity: resource, entityId: created.id, details: { title: created.title || created.name || created.email } } });
    return NextResponse.json(created, { status: 201 });
  } catch (error: any) { return fail(error?.code === "P2002" ? "A record with this URL slug or unique value already exists." : "Unable to create record. Check all required fields.", 400); }
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ resource: string }> }) {
  const { resource } = await context.params;
  if (resource === "settings") {
    const auth = await authorize("settings.edit"); if (!auth.user) return fail("Not authorised", auth.status);
    try { const body = await request.json(); for (const [key, value] of Object.entries(body)) await prisma.siteSetting.upsert({ where: { key }, update: { value: value as any }, create: { key, value: value as any } }); return NextResponse.json({ success: true }); } catch { return fail("Unable to save settings", 500); }
  }
  const modelName = modelNames[resource]; if (!modelName) return fail("Unknown resource", 404);
  const auth = await authorize(permissionFor(resource, "edit")); if (!auth.user) return fail("Not authorised", auth.status);
  try {
    const body = await request.json(); const id = body.id; if (!id) return fail("Record id is required", 400);
    let updated: any;
    if (resource === "pages") updated = await prisma.page.update({ where: { id }, data: { title: body.title, slug: body.slug, excerpt: body.excerpt || null, content: body.content || "", featuredImage: body.featuredImage || null, seoTitle: body.seoTitle || null, seoDescription: body.seoDescription || null, status: body.status || "DRAFT" } });
    else if (resource === "blogs") updated = await prisma.blog.update({ where: { id }, data: { title: body.title, slug: body.slug, excerpt: body.excerpt || null, content: body.content || "", featuredImage: body.featuredImage || null, category: body.category || null, author: body.author || null, status: body.status || "DRAFT", publishedAt: body.status === "PUBLISHED" ? new Date() : null } });
    else if (resource === "banners") updated = await prisma.banner.update({ where: { id }, data: { title: body.title, subtitle: body.subtitle || null, description: body.description || null, imageDesktop: body.imageDesktop || null, imageMobile: body.imageMobile || null, buttonText: body.buttonText || null, buttonUrl: body.buttonUrl || null, textAlignment: body.textAlignment || "left", displayOrder: Number(body.displayOrder || 0), active: Boolean(body.active) } });
    else if (resource === "courses") {
      const data: any = { title: body.title, slug: body.slug, shortDescription: body.shortDescription || null, description: body.description || null, thumbnail: body.thumbnail || null, duration: body.duration || null, mode: body.mode || "Online & Offline", fee: body.fee || null, status: body.status || "DRAFT", featured: Boolean(body.featured) };
      if (Array.isArray(body.modules)) { await prisma.courseModule.deleteMany({ where: { courseId: id } }); data.modules = { create: body.modules.map((m: any, i: number) => ({ title: m.title, volume: m.volume || null, displayOrder: i + 1, topics: { create: (m.topics || []).map((t: any, j: number) => ({ title: typeof t === "string" ? t : t.title, description: typeof t === "string" ? null : t.description, displayOrder: j + 1 })) } })) }; }
      updated = await prisma.course.update({ where: { id }, data, include: includes.courses });
    }
    else if (resource === "enquiries") updated = await prisma.inquiry.update({ where: { id }, data: { status: body.status, notes: body.notes, assignedToId: body.assignedToId || null } });
    else if (resource === "users") {
      const data: any = { name: body.name, email: body.email ? String(body.email).toLowerCase() : undefined, active: body.active };
      if (body.password) data.passwordHash = await bcrypt.hash(String(body.password), 12);
      if (body.roleId !== undefined) { await prisma.userRole.deleteMany({ where: { userId: id } }); if (body.roleId) data.userRoles = { create: { roleId: body.roleId } }; }
      updated = await prisma.user.update({ where: { id }, data, include: includes.users });
    }
    else if (resource === "roles") {
      const keys = Array.isArray(body.permissions) ? body.permissions : String(body.permissions || "").split(",").map((s: string) => s.trim()).filter(Boolean);
      const perms = await prisma.permission.findMany({ where: { key: { in: keys } } });
      await prisma.rolePermission.deleteMany({ where: { roleId: id } });
      updated = await prisma.role.update({ where: { id }, data: { name: body.name, slug: body.slug, description: body.description || null, rolePermissions: { create: perms.map((p) => ({ permissionId: p.id })) } }, include: includes.roles });
    }
    else return fail("This resource cannot be edited through this endpoint", 405);
    await prisma.auditLog.create({ data: { userId: auth.user.id, action: "UPDATE", entity: resource, entityId: id } });
    return NextResponse.json(updated);
  } catch (error: any) { return fail(error?.code === "P2002" ? "A record with this unique value already exists." : "Unable to update record.", 400); }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ resource: string }> }) {
  const { resource } = await context.params; const modelName = modelNames[resource]; if (!modelName) return fail("Unknown resource", 404);
  const auth = await authorize(permissionFor(resource, "delete")); if (!auth.user) return fail("Not authorised", auth.status);
  try {
    const id = new URL(request.url).searchParams.get("id"); if (!id) return fail("Record id is required", 400);
    if (resource === "roles") { const role = await prisma.role.findUnique({ where: { id } }); if (role?.slug === "super-admin") return fail("The Super Admin role cannot be deleted.", 400); }
    await (prisma as any)[modelName].delete({ where: { id } });
    await prisma.auditLog.create({ data: { userId: auth.user.id, action: "DELETE", entity: resource, entityId: id } });
    return NextResponse.json({ success: true });
  } catch { return fail("Unable to delete record. It may be linked to another record.", 400); }
}
