import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublishedPage } from "@/lib/content";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const { slug } = await params; const page = await getPublishedPage(slug); return { title: page?.seoTitle || page?.title || "Monoline Academy", description: page?.seoDescription || page?.excerpt || "" }; }
export default async function DynamicPage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const page = await getPublishedPage(slug); if (!page) notFound(); return <main className="content-page container-fluid"><div className="page-hero"><p className="eyebrow">MONOLINE ACADEMY</p><h1>{page.title}</h1>{page.excerpt && <p>{page.excerpt}</p>}</div><article className="article-page rich-content" dangerouslySetInnerHTML={{ __html: page.content }}/></main>; }
