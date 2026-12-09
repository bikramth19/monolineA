import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const permissions = [
  ["dashboard.view", "View dashboard", "Dashboard"],
  ...["pages", "blogs", "banners", "courses", "enquiries", "media", "users", "roles", "settings"].flatMap((group) => {
    const actions = group === "enquiries" ? ["view", "edit", "delete"] : group === "media" ? ["view", "add", "delete"] : group === "settings" ? ["view", "edit"] : ["view", "add", "edit", "delete"];
    return actions.map((action) => [`${group}.${action}`, `${action[0].toUpperCase()}${action.slice(1)} ${group}`, group[0].toUpperCase() + group.slice(1)]);
  }),
] as string[][];

async function main() {
  for (const [key, label, group] of permissions) {
    await prisma.permission.upsert({ where: { key }, update: { label, group }, create: { key, label, group } });
  }
  const allPermissions = await prisma.permission.findMany();
  const superAdmin = await prisma.role.upsert({ where: { slug: "super-admin" }, update: { name: "Super Admin" }, create: { name: "Super Admin", slug: "super-admin", description: "Full access to all modules" } });
  for (const permission of allPermissions) {
    await prisma.rolePermission.upsert({ where: { roleId_permissionId: { roleId: superAdmin.id, permissionId: permission.id } }, update: {}, create: { roleId: superAdmin.id, permissionId: permission.id } });
  }
  const defaultPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe@123";
  const passwordHash = await bcrypt.hash(defaultPassword, 12);
  const admin = await prisma.user.upsert({ where: { email: process.env.SEED_ADMIN_EMAIL || "admin@monoline.in" }, update: {}, create: { name: "Monoline Administrator", email: process.env.SEED_ADMIN_EMAIL || "admin@monoline.in", passwordHash } });
  await prisma.userRole.upsert({ where: { userId_roleId: { userId: admin.id, roleId: superAdmin.id } }, update: {}, create: { userId: admin.id, roleId: superAdmin.id } });

  const course = await prisma.course.upsert({
    where: { slug: "professional-accounting-training" },
    update: {},
    create: {
      title: "Professional Accounting Training", slug: "professional-accounting-training",
      shortDescription: "Tally, GST, taxation and statutory compliance with practical training.",
      description: "Build practical accounting skills through hands-on training, updated curriculum and career guidance.",
      duration: "Flexible batches", mode: "Online & Offline", status: "PUBLISHED", featured: true,
      modules: { create: [
        { title: "Corporate Accounting", volume: "Volume - 1", displayOrder: 1, topics: { create: ["Introduction and fundamentals of accounting", "Journal entries", "Tally Prime", "Voucher and preparation of invoices", "Depreciation accounting", "Audit compliances", "Statutory compliances", "Corporate compliances", "Partnership, NGO, private limited and proprietorship accounting", "Finalisation of accounts"].map((title, i) => ({ title, displayOrder: i + 1 })) } },
        { title: "Direct Tax, TDS & TCS", volume: "Volume - 2", displayOrder: 2, topics: { create: ["Basics of income tax", "Different heads of income", "Deduction under Chapter VI-A", "Computation of total income", "Tax computation", "Income Tax return filing: ITR-1, 2, 3 and 4", "Basic concepts of TDS & TCS", "Registration for TDS & TCS", "Different TDS rates", "Filing of various returns", "Mock test"].map((title, i) => ({ title, displayOrder: i + 1 })) } },
        { title: "Indirect Tax / GST", volume: "Volume - 3", displayOrder: 3, topics: { create: ["Basic concept of GST", "GST Registration", "GST Returns (monthly & quarterly)", "GST Reconciliation", "Input Tax Credit & GST Payable", "GST Annual returns", "Analysing and handling GST notices"].map((title, i) => ({ title, displayOrder: i + 1 })) } },
        { title: "Career Incubation Program", volume: "Career Support", displayOrder: 4, topics: { create: ["Basics of MS Office", "CV Preparation", "Interview Preparation", "Mock Interview"].map((title, i) => ({ title, displayOrder: i + 1 })) } },
      ] },
    },
  });

  await prisma.banner.upsert({ where: { id: "monoline-home-banner" }, update: {}, create: {
    id: "monoline-home-banner", title: "Learn Accounting with Practical Training", subtitle: "Tally | GST | Taxation | Compliance",
    description: "Build practical skills and confidence for a successful accounting career.", buttonText: "Enroll Now", buttonUrl: "/contact", textAlignment: "left", displayOrder: 1, active: true,
  } });

  const settings = {
    brandName: "Monoline Academy", tagline: "Where Accounting Becomes a Career", logo: "/images/monoline-logo-horizontal.png", favicon: "/favicon.ico",
    phone: "9113899211 | 8088779211", email: "info@monoline.in", website: "https://monoline.in",
    address: "1028, 2nd Floor, 27th A Main, 100 Feet Ring Road, Jayanagara 9th Block, Jayanagar, Bengaluru, Karnataka 560041",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=1028+2nd+Floor+27th+A+Main+Jayanagar+Bengaluru+560041", mapEmbedUrl: "https://www.google.com/maps?q=Jayanagar%209th%20Block%20Bengaluru&output=embed",
    copyright: "© 2025 Monoline Academy. All Rights Reserved.",
    socialFacebook: "", socialInstagram: "", socialYoutube: "", socialLinkedin: "",
  };
  for (const [key, value] of Object.entries(settings)) {
    await prisma.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }

  const pages = [
    { title: "About Us", slug: "about-us", excerpt: "Professional accounting education in Bengaluru since 2015.", status: "PUBLISHED", content: "<h2>About Monoline Academy</h2><p>Monoline Academy is a professional training institute in the heart of Ragi Gudda, Bengaluru. Established in 2015, we are dedicated to providing high-quality accounting education for students, job seekers and entrepreneurs.</p><p>Our goal is to help students and job seekers build strong accounting skills through hands-on training in Accounting, Tally, Income Tax, GST, statutory compliances and related areas. We combine expert teaching with career guidance to prepare learners for real-world success.</p><h2>Why Study Accounting?</h2><p>Accounting is the language of business. Mastering it opens doors across industries and helps professionals understand performance, manage taxes and make informed decisions.</p><h2>Why Choose Monoline Academy?</h2><ul><li>Practical, hands-on training with real accounting software.</li><li>Small batches for personalised coaching.</li><li>Updated curriculum aligned to current GST and tax laws.</li><li>Dedicated placement support: resume, interviews and mock tests.</li><li>Affordable fees with flexible online/offline options.</li></ul>" },
  ];
  for (const page of pages) await prisma.page.upsert({ where: { slug: page.slug }, update: {}, create: page });
  console.log(`Seeded admin ${admin.email}, course ${course.title}. Change the seeded password after first login.`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => prisma.$disconnect());
