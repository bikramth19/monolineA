# Monoline Academy – Homepage Banner Carousel Update

## Homepage carousel
- Replaced the split hero with a full-bleed, full-width homepage banner carousel inspired by the supplied reference screenshot.
- Supports multiple active banner records, ordered by the Admin `Display Order` field.
- Automatic slide advance every 6 seconds, previous/next arrows, pagination dots, slide counter and pause/resume control.
- Pauses on hover, supports touch swipe on mobile, and respects the visitor's reduced-motion preference.
- Each slide uses the admin-managed title, subtitle, description, desktop image, optional mobile image, button text, button URL and text alignment.
- Added three high-resolution starter slide images and three portrait mobile crops. When fewer than three active database banners exist, starter slides fill the remaining slots; once three or more active banners are configured, the carousel uses the active database banners only.
- Admin banner guidance now recommends a wide 1920 × 650 desktop image and optional 900 × 1200 mobile image. Use landscape images around 3:1 for desktop to minimise cropping.

## Preview
Open `preview/banner-carousel.html` in a browser to preview the three-slide banner carousel independently.

## Existing integrations
- No Prisma schema change.
- No database migration or reseed required.
- Existing banner records and Admin → Banners management remain supported.
