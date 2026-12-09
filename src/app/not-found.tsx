import Link from "next/link";
export default function NotFound(){return <main className="content-page"><div className="page-hero"><p className="eyebrow">404 ERROR</p><h1>Page Not Found</h1><p>The page you are looking for may have moved or is no longer available.</p><Link href="/" className="btn-primary-green" style={{marginTop:20}}>Back to Homepage</Link></div></main>;}
