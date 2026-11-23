import { Barlow_Condensed, Inter } from "next/font/google";
import { siteOrigin } from "@/lib/site-origin";
import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { content } from "@/lib/data";
import { SiteNavigation } from "@/components/site-navigation";

const heading = Barlow_Condensed({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-heading' });
const body = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-body' });
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  icons: {
    icon: { url: "/favicon.png", type: "image/png" },
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  metadataBase: siteOrigin,
  robots: { index: false, follow: true },
  title: {
    default: "Inside Edge Hockey | Your hockey family since 2003",
    template: "%s | Inside Edge Hockey",
  },
  description:
    "Hockey development for every step of the journey. Explore Inside Edge programs, meet our coaches, and find your next session on the ice.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const data = await content();
  const branding = data.settings?.branding || {};
  const navigation = data.settings?.navigation?.length
    ? data.settings.navigation
    : [
        { label: "Programs", url: "/programs" },
        { label: "Our story", url: "/about" },
        { label: "Our coaches", url: "/coaches" },
        { label: "News", url: "/blog" },
        { label: "Contact", url: "/contact" },
      ];
  return (
    <html lang="en">
      <body
        className={`${heading.variable} ${body.variable}`}
      >
        <a className="skip-link" href="#main">Skip to content</a>
        <div className="utility-bar">
          <div className="utility-inner">
            <span>Vancouver &amp; Lower Mainland <span className="utility-divider">/</span> Since 2003</span>
            <a href="https://register.insideedgehockey.com">Player login</a>
          </div>
        </div>
        <header className="site-header">
          <div className="header-inner">
            <Link className="brand" href="/" aria-label="Inside Edge Hockey home">
              <img src="/images/ie-logo-inverted.png" alt="Inside Edge Hockey Training" width="178" height="77" />
            </Link>
            <SiteNavigation items={navigation} />
            <Link className="btn header-cta" href="/programs">Find a program</Link>
          </div>
        </header>
        {branding.announcement && <div className="announcement">{branding.announcement} <Link href="/programs">{branding.announcement_label || "Explore programs"}</Link></div>}
        {process.env.NODE_ENV === "development" && process.env.IEHT_LOCAL_PREVIEW === "1" && !data.configured && <div className="preview-notice">Local design preview · Existing seed content · Live schedules and registration availability are not connected</div>}
        <main id="main">{children}</main>
        <section className="contact-banner">
          <p className="kicker">{branding.banner_kicker || "Need help choosing?"}</p>
          <h2>{branding.banner_title || "Find the right fit for your player."}</h2>
          <Link className="btn light" href="/contact">
            {"Contact our team"}
          </Link>
        </section>
        <footer className="site-footer">
          <div>
            <img
              src="/images/ie-logo-inverted.png"
              alt="Inside Edge"
              width="150"
              height="65"
            />
            <p>
              {data.settings?.footer ||
                "Your hockey family, at every level of the game."}
            </p>
          </div>
          <div>
            <h2>Let’s talk hockey.</h2>
            <a
              href={
                "mailto:" +
                (data.settings?.contact_email || "info@insideedgehockey.com")
              }
            >
              {data.settings?.contact_email || "info@insideedgehockey.com"}
            </a>
            <a
              href={
                "tel:" +
                (data.settings?.phone || "604-861-7741").replace(/[^+\d]/g, "")
              }
            >
              {data.settings?.phone || "604-861-7741"}
            </a>
          </div>
          <div>
            <h2>Explore</h2>
            {navigation.map((l) => (
              <Link key={l.url} href={l.url}>
                {l.label}
              </Link>
            ))}
          </div>
          <p className="copyright">
            © {new Date().getUTCFullYear()} Inside Edge Hockey Training Ltd.
          </p>
        </footer>
      </body>
    </html>
  );
}
