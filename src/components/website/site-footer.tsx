import Link from "next/link";
import Image from "next/image";
import { Facebook, Instagram, Youtube, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { getHomepageContent } from "@/lib/content";

export async function SiteFooter() {
  const data = await getHomepageContent();
  const s = data.settings as Record<string, string>;
  return <footer className="site-footer"><div className="footer-main container-fluid">
    <div className="footer-brand"><Image src={s.logo && s.logo !== "/images/monoline-logo.jpg" ? s.logo : "/images/monoline-logo-horizontal.png"} alt={s.brandName || "Monoline Academy"} width={185} height={46} unoptimized /><p>{s.tagline || "Where Accounting Becomes a Career"}</p></div>
    <div className="footer-links"><h3>Quick Links</h3><Link href="/">Home</Link><Link href="/about">About Us</Link><Link href="/courses">Courses</Link><Link href="/contact?type=demo">Career Support</Link><Link href="/contact">Contact</Link><Link href="/blog">Blog</Link></div>
    <div className="footer-contact"><h3>Contact Us</h3><p><Phone size={13}/>{s.phone || "9113899211 | 8088779211"}</p><p><Mail size={13}/>{s.email || "info@monoline.in"}</p><p><MapPin size={13}/>{s.address || "Jayanagar, Bengaluru, Karnataka 560041"}</p><a className="footer-map" href={s.mapUrl || "https://www.google.com/maps"} target="_blank" rel="noreferrer">View on Google Maps ↗</a></div>
  </div><div className="footer-bottom container-fluid"><span>{s.copyright || "© 2025 Monoline Academy. All Rights Reserved."}</span><div className="social-links"><span>Follow us on</span><a href={s.socialYoutube || "#"} aria-label="YouTube" title={s.socialYoutube ? "YouTube" : "Add YouTube URL in settings"}><Youtube size={17}/></a><a href={s.socialInstagram || "#"} aria-label="Instagram" title={s.socialInstagram ? "Instagram" : "Add Instagram URL in settings"}><Instagram size={17}/></a><a href={s.socialFacebook || "#"} aria-label="Facebook" title={s.socialFacebook ? "Facebook" : "Add Facebook URL in settings"}><Facebook size={17}/></a><a href={s.socialLinkedin || "#"} aria-label="LinkedIn" title={s.socialLinkedin ? "LinkedIn" : "Add LinkedIn URL in settings"}><Linkedin size={17}/></a></div></div>
  </footer>;
}
