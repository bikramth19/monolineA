"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, FileText, Newspaper, Image, Images, GraduationCap, MessageSquare, Users, ShieldCheck, Settings, LogOut, Menu, X } from "lucide-react";

const nav = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard, permission: "dashboard.view" },
  { section: "WEBSITE MANAGEMENT" },
  { label: "Pages", href: "/admin/pages", icon: FileText, permission: "pages.view" }, { label: "Blogs", href: "/admin/blogs", icon: Newspaper, permission: "blogs.view" }, { label: "Banners", href: "/admin/banners", icon: Image, permission: "banners.view" }, { label: "Media Library", href: "/admin/media", icon: Images, permission: "media.view" }, { label: "Courses", href: "/admin/courses", icon: GraduationCap, permission: "courses.view" },
  { section: "ENQUIRY MANAGEMENT" }, { label: "Enquiries", href: "/admin/enquiries", icon: MessageSquare, permission: "enquiries.view" },
  { section: "ADMINISTRATION" }, { label: "Users", href: "/admin/users", icon: Users, permission: "users.view" }, { label: "Roles & Permissions", href: "/admin/roles", icon: ShieldCheck, permission: "roles.view" }, { label: "Settings", href: "/admin/settings", icon: Settings, permission: "settings.view" },
] as const;

export function AdminShell({ children, user }: { children: React.ReactNode; user: { name: string; email: string; permissions: string[] } }) {
  const visibleNav = nav.filter((item) => "section" in item || user.permissions.includes(item.permission));
  const pathname = usePathname(); const router = useRouter(); const [mobileOpen, setMobileOpen] = useState(false); const currentItem = visibleNav.find((n) => "href" in n && n.href === pathname);
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/admin/login"); router.refresh(); }
  return <div className="admin-shell"><aside className={`admin-sidebar ${mobileOpen ? "mobile-open" : ""}`}><div className="admin-brand"><span className="brand-symbol">M</span><div><strong>Monoline</strong><small>ACADEMY ADMIN</small></div><button className="sidebar-close" onClick={() => setMobileOpen(false)}><X/></button></div><nav>{visibleNav.map((item, i) => "section" in item ? <p className="nav-section" key={i}>{item.section}</p> : <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={pathname === item.href ? "active" : ""}><item.icon size={18}/><span>{item.label}</span></Link>)}</nav><div className="sidebar-bottom"><div className="admin-user-avatar">{user.name.slice(0,1).toUpperCase()}</div><div className="admin-user-info"><strong>{user.name}</strong><small>{user.email}</small></div><button className="icon-button" title="Sign out" onClick={logout}><LogOut size={17}/></button></div></aside><div className="admin-main"><header className="admin-topbar"><button className="mobile-menu-toggle" onClick={() => setMobileOpen(true)}><Menu/></button><div><span className="admin-breadcrumb">Admin / </span><strong>{currentItem && "label" in currentItem ? currentItem.label : "Management"}</strong></div><Link href="/" target="_blank" className="view-site-link">View Website ↗</Link></header><main className="admin-content">{children}</main></div>{mobileOpen && <button className="admin-mobile-backdrop" aria-label="Close menu" onClick={() => setMobileOpen(false)}/>}</div>;
}
