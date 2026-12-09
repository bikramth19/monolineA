# Monoline Academy – Next.js + Neon + Prisma

A CMS-driven academy website based on the approved Monoline Academy homepage reference. The project includes the public website, a separate admin workspace, Neon PostgreSQL + Prisma data models, CKEditor 5, a media library, banners, course/module management, enquiries, roles/permissions and Chart.js reporting.

## 1. Requirements

- Node.js 20.9+ (Node 22 recommended)
- npm
- Neon PostgreSQL account
- Vercel account for production hosting and Vercel Blob uploads

## 2. Install and configure

```bash
cp .env.example .env
npm install
```

Update `.env` with your Neon credentials:

```env
DATABASE_URL="postgresql://USER:PASSWORD@YOUR-NEON-POOLER-HOST/neondb?sslmode=require&channel_binding=require"
DIRECT_URL="postgresql://USER:PASSWORD@YOUR-NEON-HOST/neondb?sslmode=require&channel_binding=require"
AUTH_SECRET="use-a-long-random-secret-of-at-least-32-characters"
BLOB_READ_WRITE_TOKEN=""
NEXT_PUBLIC_CKEDITOR_LICENSE_KEY="GPL"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
SEED_ADMIN_EMAIL="admin@monoline.in"
SEED_ADMIN_PASSWORD="ChangeMe@123"
```

Use the Neon **pooled** connection for `DATABASE_URL` (runtime) and the **direct/unpooled** connection for `DIRECT_URL` (Prisma schema operations). If your Neon project only provides one connection string, you can temporarily use it for both values; use the direct connection for migrations when available.

## 3. Create database tables and seed initial content

```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

The seed creates:

- A Super Admin role and the initial permission catalogue
- An initial admin user
- One Professional Accounting Training course with the four brochure modules and their syllabus topics
- A homepage banner and website settings
- An About Us page

### Initial admin login

- URL: `http://localhost:3000/admin/login`
- Email: `admin@monoline.in`
- Password: `ChangeMe@123`

Change the seeded password immediately after first login. Set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` before running the seed if you want different initial credentials. The seed does not reset an existing user's password.

## 4. Run locally

```bash
npm run dev
```

- Website: `http://localhost:3000`
- Admin: `http://localhost:3000/admin/login`

## 5. Vercel deployment

1. Push this project to GitHub.
2. Import the repository into Vercel.
3. Add `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `BLOB_READ_WRITE_TOKEN`, `NEXT_PUBLIC_CKEDITOR_LICENSE_KEY`, `NEXT_PUBLIC_SITE_URL`, `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` under Vercel Project → Settings → Environment Variables.
4. Deploy.
5. Run `npx prisma db push` from a trusted local terminal against the production Neon database, then run `npm run db:seed` once. Do not run seed on every deployment.
6. Redeploy after environment variables are added.

For production media uploads, `BLOB_READ_WRITE_TOKEN` is required. Local development falls back to `public/uploads`; Vercel production uses Vercel Blob because serverless deployment storage is not persistent.

## 6. CKEditor licensing

The editor is integrated using the CKEditor 5 package. The sample `.env.example` uses `GPL` as the license key for GPL-compatible use. For a proprietary/commercial website distribution, review CKEditor's current licensing terms and use the appropriate commercial license key. Do not assume the GPL key grants a commercial license.

## 7. Main features

### Public website

- Responsive homepage matching the supplied mobile design
- About Us, Courses, Course Details, Contact and Blog pages
- Full-width, auto-scrolling homepage banner carousel with arrows, dots, pause/resume, touch swipe and reduced-motion support
- Dynamic active homepage banner content and images, ordered by Admin → Banners → Display Order
- Separate desktop (recommended 1920 × 650) and optional mobile (900 × 1200) banner images
- Dynamic course modules and syllabus from Prisma
- Contact / demo / enrolment enquiry form
- Settings-driven contact details, map links, social links and footer

### Admin workspace

- Separate `/admin/login` with password show/hide control
- Dashboard cards, monthly enquiries line chart, enquiry status doughnut chart and course-wise bar chart
- Pages and Blogs CRUD with 50vw offcanvas drawer
- CKEditor 5 rich-text content editor
- Media Library upload and image selection
- Banner CRUD with desktop/mobile image, text and CTA fields
- Course CRUD with editable modules and topic JSON
- Enquiry listing, details, status and internal notes
- User management and password visibility toggle
- Dynamic role and permission assignment
- Brand, logo, favicon, contact, map, social and copyright settings
- Bootstrap-styled delete confirmation modal
- Route-level loading indicators and table/form upload states

## 8. Important implementation notes

- All content records are stored in Neon PostgreSQL through Prisma.
- Image binaries are stored in Vercel Blob in production; the `Media` table stores their metadata and URLs.
- The admin API checks permissions on the server. Hiding a menu item is not treated as security.
- The homepage includes the supplied reference image and a crop of its logo/hero portrait as local starter assets. Replace these with the original high-resolution brand assets when available.
- The admin course editor accepts modules as JSON. The example format is shown in the editor help text. This keeps the initial one-course setup flexible for future courses.
- The Google Maps embed is prefilled for the Jayanagar area; update it in Admin → Settings to the exact academy map embed URL.

## 9. Useful commands

```bash
npm run dev
npm run build
npm run start
npm run db:generate
npm run db:push
npm run db:seed
```

For production schema evolution, prefer Prisma migrations (`npx prisma migrate dev` in development and a reviewed migration deployment process) rather than repeatedly using `db push`.

## 2026 design refresh

The updated public website now uses Bootstrap `container-fluid` rather than the previous
1160px cap. The homepage and About Us have subtle reveal/motion effects that honor
`prefers-reduced-motion`. Course module cards are **not** clickable; only their
**Read more** link navigates to the syllabus page. Contact uses Bootstrap-styled
form controls and keeps the existing `/api/contact` storage workflow.

### Branding and banners

- The user's supplied transparent logo is in `public/images/monoline-logo-original.png`.
- The header-friendly horizontal arrangement of the same artwork is in
  `public/images/monoline-logo-horizontal.png` (default).
- Default banner fallback is `public/images/hero-student-hd.webp` at 1312×1568.
  It was upscaled from the prior 656×784 asset and is not a new source photograph.
- To achieve genuinely sharper detail, upload a **native-resolution source** from
  Admin → Banners → Desktop Image (recommended 1400×1600+ (portrait subject)) and optionally Mobile
  Image (recommended 900×1200+). The site uses the uploaded image URL directly,
  without replacing it with a low-resolution thumbnail.
- Existing site settings that explicitly override the logo remain supported.
  An older seeded `/images/monoline-logo.jpg` path is automatically mapped to
  the new horizontal logo.
- The image-upload endpoint accepts JPG, PNG, WebP, AVIF and GIF, up to 4 MB through the server upload route (Vercel request-size limit).
  On Vercel configure `BLOB_READ_WRITE_TOKEN` before uploading.

After replacing an earlier deployment, reinstall dependencies only if needed, and
run `npm run build` before deploying to Vercel. Existing Neon data is preserved.

## December 2026 layout refinement

The public website now follows a shared **1500px maximum-width container** on desktop with responsive gutters on tablet and mobile. The homepage hero/banner spans the full available container width, while the hero copy and image remain balanced in two columns on desktop and stack cleanly on mobile. The desktop navigation is centered independently between the brand and the enrolment CTA.

The Contact page now uses an explicit two-column desktop layout (academy address/contact information on the left, enquiry form on the right) and collapses to one column on mobile. The Courses page has a new programme hero, course overview panel, four modern syllabus/module cards and a prominent demo CTA. Module cards remain informational; the dedicated Read More action opens the course detail page.

Static desktop and mobile design previews are included under `preview/`. Open `preview/index.html` to browse them.

## 10. Homepage banner carousel

Add as many banners as needed under Admin → Banners. Active records appear full-width in ascending `Display Order`; one banner is shown on its own, while two or more scroll automatically every 6 seconds with previous/next controls, pagination dots, pause/resume, mobile swipe and reduced-motion support. Starter slides appear only when no banner records exist; disabling all records hides the banner. Recommended desktop image: 1920 × 650 (wide landscape, around 3:1). Optional mobile image: 900 × 1200. If a mobile image is not supplied, the desktop image is used. Images fill the banner area and may be cropped on different screen sizes.

Open `preview/banner-carousel.html` for a standalone browser preview.
