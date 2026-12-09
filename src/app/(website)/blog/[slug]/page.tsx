import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const { slug } = await params; const blog = await prisma.blog.findUnique({ where: { slug } }).catch(() => null); return { title: blog?.title || "Blog" , description: blog?.excerpt || "Monoline Academy" }; }
export default async function BlogDetail({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const blog = await prisma.blog.findUnique({ where: { slug } }).catch(() => null); if (!blog || blog.status !== "PUBLISHED") notFound(); return <main className="content-page container-fluid"><article className="article-page"><p className="eyebrow">{blog.category || "MONOLINE ACADEMY"}</p><h1>{blog.title}</h1><p className="article-meta">{blog.author || "Monoline Academy"} · {blog.publishedAt ? formatDate(blog.publishedAt) : ""}</p>{blog.featuredImage && <img className="article-cover" src={blog.featuredImage} alt={blog.title}/>}<div className="rich-content" dangerouslySetInnerHTML={{ __html: blog.content }}/></article></main>; }
