import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  BriefcaseBusiness,
  Calculator,
  CheckCircle2,
  Clock3,
  FileText,
  GraduationCap,
  Layers3,
  MonitorSmartphone,
  Sparkles,
  Target,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { fallbackModules } from "@/lib/content";

export const metadata: Metadata = { title: "Courses" };
export const dynamic = "force-dynamic";

const moduleIcons = [BookOpen, Calculator, FileText, BriefcaseBusiness];
const moduleDescriptions = [
  "Build a strong foundation in accounting principles, journal entries, Tally Prime and finalisation of accounts.",
  "Understand income tax, deductions, tax computation, ITR filing, TDS and TCS compliance.",
  "Learn GST registration, returns, reconciliation, input tax credit and practical compliance workflows.",
  "Prepare for the workplace with MS Office, CV writing, interview preparation and mock interviews.",
];

export default async function CoursesPage() {
  let courses: any[] = [];
  try {
    courses = await prisma.course.findMany({
      where: { status: "PUBLISHED" },
      include: { modules: { orderBy: { displayOrder: "asc" }, include: { topics: { orderBy: { displayOrder: "asc" } } } } },
      orderBy: { createdAt: "asc" },
    });
  } catch {
    // Keep the public course page useful even when the database is temporarily unavailable.
  }

  const displayCourses = courses.length
    ? courses
    : [{
        id: "preview-course",
        title: "Professional Accounting Training",
        shortDescription: "A practical learning pathway covering Corporate Accounting, Direct Tax, GST and career preparation.",
        description: "Learn job-ready accounting skills through practical training, real-world examples and career guidance.",
        slug: "",
        duration: "Flexible batches",
        mode: "Online & Offline",
        modules: fallbackModules.map((module, index) => ({ ...module, id: `fallback-${index}`, topics: [] })),
        isPreview: true,
      }];

  return (
    <main className="content-page container-fluid courses-page">
      <section className="courses-hero reveal-on-scroll">
        <div className="courses-hero-copy">
          <span className="section-kicker"><Sparkles size={14} /> PROFESSIONAL LEARNING PATHWAYS</span>
          <h1>Learn today.<br /><span>Lead tomorrow.</span></h1>
          <p>Practical accounting education designed to help you build confidence, master essential tools and take the next step in your career.</p>
          <div className="courses-hero-actions">
            <Link className="btn-primary-green" href="/contact?type=demo">Book a Free Demo <ArrowRight size={17} /></Link>
            <span><CheckCircle2 size={16} /> Weekday & weekend batches</span>
          </div>
        </div>
        <div className="courses-hero-art" aria-label="Course learning highlights">
          <div className="courses-art-orbit courses-art-orbit-one" />
          <div className="courses-art-orbit courses-art-orbit-two" />
          <div className="courses-art-main-icon"><GraduationCap size={62} strokeWidth={1.5} /></div>
          <div className="courses-art-chip courses-art-chip-top"><Calculator size={19} /><span>Accounting</span></div>
          <div className="courses-art-chip courses-art-chip-right"><FileText size={19} /><span>GST & Tax</span></div>
          <div className="courses-art-chip courses-art-chip-bottom"><BriefcaseBusiness size={19} /><span>Career Ready</span></div>
          <div className="courses-art-caption"><strong>Skills that move you forward</strong><small>Learn · Practise · Grow</small></div>
        </div>
      </section>

      <section className="courses-intro-row">
        <div>
          <span className="section-kicker">YOUR LEARNING JOURNEY</span>
          <h2>One programme. <span>Four practical modules.</span></h2>
        </div>
        <p>Explore a structured pathway that takes you from accounting fundamentals to tax compliance and career preparation.</p>
      </section>

      {displayCourses.map((course: any) => {
        const href = course.slug ? `/courses/${course.slug}` : "/contact?type=demo";
        const modules = course.modules?.length ? course.modules : fallbackModules.map((module, index) => ({ ...module, id: `fallback-${index}`, topics: [] }));
        const totalTopics = modules.reduce((total: number, module: any) => total + (module.topics?.length || 0), 0);
        return (
          <article className="course-showcase-card reveal-on-scroll" key={course.id}>
            <div className="course-showcase-top">
              <div className="course-showcase-copy">
                <span className="course-program-label"><span /> FEATURED PROGRAMME</span>
                <h2>{course.title}</h2>
                <p>{course.shortDescription || course.description || "A practical accounting programme built around real-world skills and career development."}</p>
                <div className="course-meta-pills">
                  <span><Clock3 size={15} /> {course.duration || "Flexible batches"}</span>
                  <span><MonitorSmartphone size={15} /> {course.mode || "Online & Offline"}</span>
                  <span><Layers3 size={15} /> {modules.length} learning modules</span>
                </div>
              </div>
              <div className="course-showcase-aside">
                <div className="course-aside-icon"><Target size={32} /></div>
                <strong>Career-focused<br />accounting skills</strong>
                <span>Practical learning with guided support.</span>
                <Link href={href}>Explore programme <ArrowUpRight size={16} /></Link>
              </div>
            </div>

            <div className="course-modules-heading">
              <div><span className="section-kicker">PROGRAMME CONTENT</span><h3>Explore the modules</h3></div>
              <span className="module-count-badge">{String(modules.length).padStart(2, "0")} MODULES</span>
            </div>
            <div className="course-modern-grid">
              {modules.map((module: any, index: number) => {
                const Icon = moduleIcons[index % moduleIcons.length];
                return (
                  <div className={`course-modern-tile course-modern-tile-${(index % 4) + 1}`} key={module.id}>
                    <div className="course-tile-top"><span className="course-tile-icon"><Icon size={25} /></span><span className="course-tile-number">0{index + 1}</span></div>
                    <span className="course-tile-volume">{module.volume || `MODULE ${index + 1}`}</span>
                    <h4>{module.title}</h4>
                    <p>{moduleDescriptions[index % moduleDescriptions.length]}</p>
                    <div className="course-tile-footer"><span>{module.topics?.length ? `${module.topics.length} topics` : "Practical learning"}</span><BadgeCheck size={17} /></div>
                  </div>
                );
              })}
            </div>
            <div className="course-showcase-bottom">
              <div><strong>{totalTopics || "Practical"}</strong><span>{totalTopics ? "listed syllabus topics" : "hands-on learning"}</span></div>
              <p>Ready to take the next step? Speak with our team about batches, learning modes and course details.</p>
              <Link className="btn-primary-green" href={href}>{course.slug ? "Read More" : "Book a Demo"} <ArrowRight size={17} /></Link>
            </div>
          </article>
        );
      })}

      <section className="courses-bottom-cta reveal-on-scroll">
        <div className="courses-bottom-icon"><GraduationCap size={34} /></div>
        <div><span className="section-kicker">YOUR NEXT CHAPTER STARTS HERE</span><h2>Not sure where to begin?</h2><p>Book a free demo session and let us help you choose the right learning path.</p></div>
        <Link className="btn-light-green" href="/contact?type=demo">Talk to Our Team <ArrowRight size={17} /></Link>
      </section>
    </main>
  );
}
