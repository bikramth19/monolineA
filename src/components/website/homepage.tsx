import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Calculator, FileText, BriefcaseBusiness, Building2, CircleCheck, GraduationCap, CalendarDays, MonitorSmartphone, Sparkles } from "lucide-react";
import { getHomepageContent, fallbackModules } from "@/lib/content";
import { HomepageBannerCarousel, type HomepageBannerSlide } from "@/components/website/homepage-banner-carousel";

const icons: React.ElementType[] = [BookOpen, Calculator, FileText, BriefcaseBusiness];
const moduleDescriptions = [
  "Learn accounting fundamentals, Tally Prime, journal entries, vouchers and finalisation of accounts.",
  "Understand Income Tax, deductions, ITR filing, TDS, TCS and statutory returns.",
  "Master GST registration, returns, reconciliation, input tax credit and compliance.",
  "Develop confidence with MS Office, CV preparation, interviews and mock interviews."
];

export async function Homepage() {
  const data = await getHomepageContent();
  const course = data.courses[0];
  const modules = course?.modules?.length
    ? course.modules.map((m, i) => ({ id: m.id, title: m.title, volume: m.volume || `Module ${i + 1}` }))
    : fallbackModules.map((m,i) => ({ ...m, id: String(i) }));

  const starterSlides: HomepageBannerSlide[] = [
    {
      id: "starter-banner-1",
      title: "Learn Accounting with Practical Training",
      subtitle: "TALLY  |  GST  |  TAXATION  |  COMPLIANCE",
      description: "Build practical skills and confidence for a successful accounting career with Monoline Academy.",
      imageDesktop: "/images/home-banner-1.webp",
      imageMobile: "/images/home-banner-1-mobile.webp",
      buttonText: "Enroll Now",
      buttonUrl: "/contact?type=enrolment",
      textAlignment: "left",
    },
    {
      id: "starter-banner-2",
      title: "Master Tally, GST & Direct Tax",
      subtitle: "PRACTICAL ACCOUNTING SKILLS FOR REAL WORK",
      description: "Learn accounting fundamentals, taxation and statutory compliance through hands-on training.",
      imageDesktop: "/images/home-banner-2.webp",
      imageMobile: "/images/home-banner-2-mobile.webp",
      buttonText: "Explore Courses",
      buttonUrl: "/courses",
      textAlignment: "left",
    },
    {
      id: "starter-banner-3",
      title: "Build Your Career with Confidence",
      subtitle: "CV PREPARATION  |  INTERVIEW TRAINING  |  CAREER SUPPORT",
      description: "Get practical guidance, flexible batches and the confidence to take your next career step.",
      imageDesktop: "/images/home-banner-3.webp",
      imageMobile: "/images/home-banner-3-mobile.webp",
      buttonText: "Book a Free Demo",
      buttonUrl: "/contact?type=demo",
      textAlignment: "left",
    },
  ];
  const databaseSlides: HomepageBannerSlide[] = data.banners.map((banner) => ({
    id: banner.id,
    title: banner.title,
    subtitle: banner.subtitle,
    description: banner.description,
    imageDesktop: banner.imageDesktop,
    imageMobile: banner.imageMobile,
    buttonText: banner.buttonText,
    buttonUrl: banner.buttonUrl,
    textAlignment: banner.textAlignment,
  }));
  const slides = data.hasBannerRecords ? databaseSlides : starterSlides;

  return <main className="home-page container-fluid">
    <HomepageBannerCarousel slides={slides} />
    <section className="about-strip reveal-on-scroll"><div className="about-icon"><Building2 size={31}/></div><div><span className="section-kicker">WELCOME TO MONOLINE</span><h2>About Monoline Academy</h2><p>A professional training institute in Bengaluru since 2015, dedicated to high-quality accounting education with hands-on training and career guidance.</p></div><Link href="/about" className="about-learn">About Us <ArrowUpRight size={16}/></Link></section>

    <section className="modules-section reveal-on-scroll" id="course-modules">
      <div className="section-heading"><span className="section-kicker">YOUR LEARNING JOURNEY</span><h2>Explore Our Course Modules</h2><p>Four practical learning paths — from accounting fundamentals to workplace confidence.</p></div>
      <div className="module-list row g-4">{modules.map((module, i) => {
        const Icon = icons[i % icons.length];
        const href = course ? `/courses/${course.slug}#module-${i+1}` : "/courses";
        return <div key={module.id} className="col-12 col-md-6 col-xl-3 d-flex"><article className={`module-card module-card-${(i % 4) + 1}`}>
          <div className="module-card-top"><span className="module-icon"><Icon size={26}/></span><span className="module-index">{String(i + 1).padStart(2, "0")}</span></div>
          <div className="module-text"><span className="module-volume">{module.volume}</span><h3>{module.title}</h3><p>{moduleDescriptions[i % 4]}</p></div>
          <Link className="module-readmore" href={href} aria-label={`Read more about ${module.title}`}>Read more <ArrowUpRight size={17}/></Link>
        </article></div>;
      })}</div>
    </section>

    <section className="why-section reveal-on-scroll"><div className="section-heading"><span className="section-kicker">THE MONOLINE ADVANTAGE</span><h2>Why Study With Us?</h2></div><div className="why-grid"><div><CircleCheck/><strong>Practical Training</strong><span>Real accounting tools</span></div><div><CircleCheck/><strong>Placement Support</strong><span>Career readiness</span></div><div><CalendarDays/><strong>Flexible Batches</strong><span>Weekday & weekend</span></div><div><MonitorSmartphone/><strong>Online & Offline</strong><span>Learn your way</span></div></div></section>
    <section className="career-cta reveal-on-scroll"><div><span className="cta-kicker"><Sparkles size={15}/> YOUR NEXT CHAPTER STARTS HERE</span><h2>Ready to Transform Your Accounting Career?</h2><p>Learn practical skills and build confidence for your next career step.</p></div><Link href="/contact?type=enrolment" className="btn-light-green">Enroll Now <ArrowRight size={17}/></Link></section>
    <section className="home-extra" aria-label="Learning options"><div><GraduationCap size={25}/><span>Professional Training</span></div><div><CalendarDays size={25}/><span>Weekday & Weekend Batches</span></div><div><MonitorSmartphone size={25}/><span>Online & Offline Learning</span></div></section>
  </main>;
}
