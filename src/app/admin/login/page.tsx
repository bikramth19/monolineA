"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, LoaderCircle, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter(); const [email,setEmail] = useState("admin@monoline.in"); const [password,setPassword] = useState(""); const [show,setShow] = useState(false); const [loading,setLoading] = useState(false); const [error,setError] = useState("");
  async function submit(e: React.FormEvent) { e.preventDefault(); setLoading(true); setError(""); try { const r = await fetch("/api/auth/login", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({email,password}) }); const d = await r.json(); if(!r.ok) throw new Error(d.error || "Login failed"); router.replace("/admin/dashboard"); router.refresh(); } catch(e) { setError(e instanceof Error ? e.message : "Unable to sign in"); } finally { setLoading(false); } }
  return <main className="login-page"><div className="login-card"><Link href="/" className="login-brand"><span className="brand-symbol">M</span><span><strong>Monoline</strong><small>ACADEMY</small></span></Link><div className="login-icon"><ShieldCheck/></div><h1>Admin Login</h1><p>Sign in to manage your academy website.</p><form onSubmit={submit}><label>Email Address<input className="form-control" type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<div className="password-input-wrap"><input className="form-control" type={show?"text":"password"} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/><button type="button" onClick={()=>setShow(!show)} aria-label={show?"Hide password":"Show password"}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>{error && <div className="alert alert-danger">{error}</div>}<button className="btn-primary-green login-submit" disabled={loading}>{loading?<><LoaderCircle className="spin"/> Signing in…</>:"Sign In"}</button></form><small className="login-back"><Link href="/">← Back to website</Link></small></div></main>;
}
