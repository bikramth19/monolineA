"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/courses", label: "Courses" },
  { href: "/contact", label: "Contact" },
];

export function SiteNavigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  const items = links.map(({ href, label }) => {
    const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
    return <Link key={href} href={href} aria-current={active ? "page" : undefined}>{label}</Link>;
  });

  if (mobile) {
    return <div className="mobile-menu-panel">{items}<Link href="/contact?type=enrolment">Enroll Now</Link></div>;
  }
  return <nav className="desktop-nav" aria-label="Main navigation">{items}</nav>;
}
