import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
export const metadata: Metadata = { title: "Blog" };
export const dynamic = "force-dynamic";
export default async function BlogPage() { let blogs: any[] = []; try { blogs = await prisma.blog.findMany({ where: { status: "PUBLISHED" }, orderBy: { publishedAt: "desc" } }); } catch {} return <main className="content-page container-fluid"><div className="page-hero"><p className="eyebrow">KNOWLEDGE & UPDATES</p><h1>Monoline <span>Academy Blog</span></h1><p>Accounting, taxation, GST and career learning resources.</p></div><section className="content-section blog-grid">{blogs.length ? blogs.map((blog) => <article className="blog-card" key={blog.id}>{blog.featuredImage && <img src={blog.featuredImage} alt={blog.title}/>}<div><small>{blog.category || "Academy Updates"} · {blog.publishedAt ? formatDate(blog.publishedAt) : ""}</small><h2>{blog.title}</h2><p>{blog.excerpt}</p><Link href={`/blog/${blog.slug}`}>Read Article →</Link></div></article>) : <div className="empty-state">New articles and accounting updates will appear here soon.</div>}</section></main>; }
