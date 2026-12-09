import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ContactForm } from "@/components/website/contact-form";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const { slug } = await params; const course = await prisma.course.findUnique({ where: { slug } }).catch(() => null); return { title: course?.title || "Course Details", description: course?.shortDescription || "Monoline Academy course details" }; }
export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await prisma.course.findUnique({ where: { slug }, include: { modules: { orderBy: { displayOrder: "asc" }, include: { topics: { orderBy: { displayOrder: "asc" } } } } } }).catch(() => null);
  if (!course || course.status !== "PUBLISHED") notFound();
  return <main className="content-page container-fluid"><div className="page-hero"><p className="eyebrow">MONOLINE ACADEMY COURSE</p><h1>{course.title}</h1><p>{course.shortDescription}</p></div><section className="content-section"><div className="course-overview"><p>{course.description}</p><div className="course-meta"><span>Duration: {course.duration || "Flexible batches"}</span><span>Mode: {course.mode}</span></div></div><h2>Course Modules</h2>{course.modules.map((module, i) => <article className="syllabus-module" id={`module-${i + 1}`} key={module.id}><h3>{module.title} <small>{module.volume}</small></h3><ol>{module.topics.map((topic) => <li key={topic.id}>{topic.title}</li>)}</ol></article>)}</section><section className="content-section enquiry-panel"><h2>Interested in this course?</h2><p>Book a free demo session or send us an enquiry.</p><ContactForm defaultType="ENROLMENT"/></section><div className="page-cta"><Link className="btn-primary-green" href="/contact?type=demo">Book a Free Demo</Link></div></main>;
}
