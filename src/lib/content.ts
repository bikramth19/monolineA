import { prisma } from "@/lib/prisma";

export const fallbackModules = [
  { title: "Corporate Accounting", volume: "Volume - 1", icon: "book" },
  { title: "Direct Tax, TDS & TCS", volume: "Volume - 2", icon: "calculator" },
  { title: "Indirect Tax / GST", volume: "Volume - 3", icon: "file" },
  { title: "Career Incubation Program", volume: "MS Office | CV | Interview | Mock Interview", icon: "briefcase" },
];

export async function getHomepageContent() {
  try {
    const [banners, courses, settings] = await Promise.all([
      prisma.banner.findMany({ orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }] }),
      prisma.course.findMany({ where: { status: "PUBLISHED" }, include: { modules: { orderBy: { displayOrder: "asc" }, include: { topics: { orderBy: { displayOrder: "asc" } } } } }, orderBy: { createdAt: "asc" } }),
      prisma.siteSetting.findMany(),
    ]);
    return { banners: banners.filter((banner) => banner.active), hasBannerRecords: banners.length > 0, courses, settings: Object.fromEntries(settings.map((s) => [s.key, s.value])) };
  } catch {
    return { banners: [], hasBannerRecords: false, courses: [], settings: {} as Record<string, unknown> };
  }
}

export async function getPublishedPage(slug: string) {
  try { return await prisma.page.findFirst({ where: { slug, status: "PUBLISHED" } }); } catch { return null; }
}
