import { SiteHeader } from "@/components/website/site-header";
import { SiteFooter } from "@/components/website/site-footer";
import { RevealOnScroll } from "@/components/website/reveal-on-scroll";
export const dynamic = "force-dynamic";
export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
  return <><SiteHeader/><RevealOnScroll/>{children}<SiteFooter/></>;
}
