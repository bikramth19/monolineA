"use client";
import { useState } from "react";
import { LoaderCircle, CheckCircle2 } from "lucide-react";

export function ContactForm({ defaultType = "GENERAL" }: { defaultType?: string }) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  async function submit(formData: FormData) {
    setLoading(true); setError("");
    const payload = Object.fromEntries(formData.entries());
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to submit your enquiry.");
      setDone(true);
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); }
    finally { setLoading(false); }
  }
  if (done) return <div className="form-success"><CheckCircle2 size={34}/><h3>Thank you for contacting us!</h3><p>Your enquiry has been received. Our team will get in touch with you shortly.</p></div>;
  return <form className="contact-form" action={submit}>
    <div className="form-grid"><label>Full Name *<input className="form-control" name="name" required placeholder="Enter your name" /></label><label>Mobile Number *<input className="form-control" name="phone" required inputMode="tel" pattern="[0-9+() -]{8,18}" placeholder="Enter mobile number" /></label><label>Email Address<input className="form-control" name="email" type="email" placeholder="Enter email address" /></label><label>Interested Course<select className="form-select" name="courseName" defaultValue="Professional Accounting Training"><option>Professional Accounting Training</option><option>Corporate Accounting</option><option>Direct Tax, TDS & TCS</option><option>Indirect Tax / GST</option><option>Career Incubation Program</option><option>Other</option></select></label><label>Enquiry Type<select className="form-select" name="type" defaultValue={defaultType}><option value="GENERAL">General Enquiry</option><option value="DEMO">Book a Demo</option><option value="ENROLMENT">Enrolment</option></select></label><label>Preferred Mode<select className="form-select" name="mode"><option value="">Select mode</option><option>Online</option><option>Offline</option><option>Flexible</option></select></label></div>
    <label>Message<textarea className="form-control" name="message" rows={4} placeholder="Tell us how we can help" /></label>
    {error && <p className="form-error">{error}</p>}
    <button className="btn-primary-green form-submit" disabled={loading}>{loading ? <><LoaderCircle className="spin" size={17}/> Sending…</> : "Submit Enquiry"}</button>
  </form>;
}
