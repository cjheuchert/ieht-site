'use client';
export default function PortalError({reset}:{reset:()=>void}) {return <div className="portal-empty" role="alert"><h1>We couldn’t load your account</h1><p>Please try again. If this continues, contact info@insideedgehockey.com.</p><button className="btn" onClick={reset}>Try again</button></div>;}
