import Link from "next/link";
import Image from "next/image";
import { getHomepageContent } from "@/lib/content";
import { SiteNavigation } from "@/components/website/site-navigation";

export async function SiteHeader() {
  const data = await getHomepageContent();
  const settings = data.settings as Record<string, string>;
  const logo = settings.logo && settings.logo !== "/images/monoline-logo.jpg" ? settings.logo : "/images/monoline-logo-horizontal.png";
  const brand = settings.brandName || "Monoline Academy";
  return <header className="site-header"><div className="site-header-inner container-fluid">
    <Link href="/" className="brand-lockup"><Image src={logo} alt={brand} width={180} height={40} unoptimized className="brand-logo" /><span className="brand-name">{brand}</span></Link>
    <SiteNavigation />
    <Link href="/contact?type=enrolment" className="btn-primary-green header-cta">Enroll Now</Link>
    <details className="mobile-menu"><summary aria-label="Open navigation"><span></span><span></span><span></span></summary><SiteNavigation mobile /></details>
  </div></header>;
}
