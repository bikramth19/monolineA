import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "@/app/globals.css";
import "@/app/design-updates.css";
import { prisma } from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  let settings: Record<string, any> = {};
  try {
    const rows = await prisma.siteSetting.findMany({ where: { key: { in: ["brandName", "tagline", "favicon"] } } });
    settings = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  } catch {}
  const brand = settings.brandName || "Monoline Academy";
  return {
    title: { default: `${brand} | Accounting, Tally, GST & Taxation`, template: `%s | ${brand}` },
    description: settings.tagline || "Professional accounting training in Bengaluru. Learn Corporate Accounting, Tally Prime, GST, Direct Tax and practical accounting skills.",
    icons: settings.favicon ? { icon: String(settings.favicon) } : { icon: "/favicon.ico" },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
