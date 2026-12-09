import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, Phone, ArrowUpRight, GraduationCap, CalendarCheck, MessageCircle, CircleCheck, Send } from "lucide-react";
import { ContactForm } from "@/components/website/contact-form";
import { getHomepageContent } from "@/lib/content";
export const metadata: Metadata = { title: "Contact Us" };
export default async function ContactPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const params = await searchParams;
  const data = await getHomepageContent();
  const s = data.settings as Record<string, string>;
  const defaultType = params.type === "demo" ? "DEMO" : params.type === "enrolment" ? "ENROLMENT" : "GENERAL";
  const phone = s.phone || "9113899211 | 8088779211";
  const email = s.email || "info@monoline.in";
  const address = s.address || "1028, 2nd Floor, 27th A Main, 100 Feet Ring Road, Jayanagara 9th Block, Jayanagar, Bengaluru, Karnataka 560041";
  const mapUrl = s.mapUrl || "https://www.google.com/maps/search/?api=1&query=Jayanagara+9th+Block+Bengaluru";
  return <main className="content-page container-fluid contact-page">
    <div className="page-hero contact-hero"><div className="contact-hero-inner"><div><span className="section-kicker">LET'S TALK ABOUT YOUR FUTURE</span><h1>Start Your Accounting <span>Career With Us</span></h1><p>Have questions about our courses? Get personalised guidance or book your free demo session.</p><div className="contact-hero-chips"><span><CircleCheck size={16}/> Practical training</span><span><CalendarCheck size={16}/> Free demo session</span></div></div><div className="contact-hero-graphic" aria-hidden="true"><span><MessageCircle size={42}/></span><span><GraduationCap size={36}/></span></div></div></div>
    <section className="contact-layout content-section">
      <div className="contact-address-column reveal-on-scroll"><div className="contact-information"><span className="section-kicker">WE'RE HERE TO HELP</span><h2>Let's take the next step together.</h2><p>Connect with Monoline Academy for course information, demo sessions and enrolment support.</p>
        <div className="contact-info-cards"><a className="contact-info-card" href={`tel:${phone.replace(/[^0-9]/g, "").slice(0,10)}`}><span className="contact-info-icon"><Phone size={22}/></span><span><strong>Call Us</strong><small>{phone}</small></span><ArrowUpRight className="contact-info-arrow" size={18}/></a>
        <a className="contact-info-card" href={`mailto:${email}`}><span className="contact-info-icon"><Mail size={22}/></span><span><strong>Email Us</strong><small>{email}</small></span><ArrowUpRight className="contact-info-arrow" size={18}/></a>
        <a className="contact-info-card" href={mapUrl} target="_blank" rel="noreferrer"><span className="contact-info-icon"><MapPin size={22}/></span><span><strong>Visit Monoline Academy</strong><small>{address}</small></span><ArrowUpRight className="contact-info-arrow" size={18}/></a></div>
        <div className="contact-assurance"><CalendarCheck size={22}/><span><strong>Thinking about joining?</strong><small>Book a free demo to explore our practical accounting training.</small></span><Link href="/contact?type=demo">Book Demo <ArrowUpRight size={14}/></Link></div>
      </div></div>
      <div className="contact-form-column reveal-on-scroll"><div className="contact-form-card"><div className="form-card-heading"><span className="form-card-icon"><Send size={24}/></span><div><span className="section-kicker">SEND US A MESSAGE</span><h2>How can we help you?</h2><p>Fill in the details below and our team will review your enquiry.</p></div></div><ContactForm defaultType={defaultType}/></div></div>
    </section>
    <section className="contact-map-section content-section reveal-on-scroll"><div className="contact-map-heading"><div><span className="section-kicker">VISIT US</span><h2>Find Monoline Academy</h2><p>Located in Jayanagar, Bengaluru, Karnataka.</p></div><a href={mapUrl} target="_blank" rel="noreferrer" className="btn-outline-dark">Open Google Maps <ArrowUpRight size={16}/></a></div><div className="map-frame"><iframe title="Monoline Academy location" src={s.mapEmbedUrl || "https://www.google.com/maps?q=Jayanagar%209th%20Block%20Bengaluru&output=embed"} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div></section>
  </main>;
}
