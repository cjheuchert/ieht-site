import { Barlow_Condensed, Inter } from "next/font/google";
import { siteOrigin } from "@/lib/site-origin";
import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { content } from "@/lib/data";
import { PhotoBackground } from "@/components/photo-background";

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
        <PhotoBackground images={[
          data.documents.find(document => document.slug === "home")?.blocks.find(block => block.type === "hero")?.url || "/images/on-ice.jpg",
          "/images/training-background.jpg",
          "/images/hockey-background.jpg",
        ]} />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <div className="announcement">
          {branding.announcement}{" "}
          <Link className="btn" href="/programs">{branding.announcement_label}</Link>
        </div>
        <header className="site-header">
          <Link className="brand" href="/" aria-label="Inside Edge Hockey home">
            <img
              src="/images/ie-logo-inverted.png"
              alt="Inside Edge Hockey Training"
              width="178"
              height="77"
            />
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map((l) => (
              <Link key={l.url} href={l.url}>
                {l.label}
              </Link>
            ))}
          </nav>
          <a
            className="btn player-login"
            href="https://register.insideedgehockey.com"
          >
            Player login
          </a>
          <details className="mobile-nav">
            <summary>Menu</summary>
            <nav aria-label="Mobile navigation">
              {navigation.map((l) => (
                <Link key={l.url} href={l.url}>
                  {l.label}
                </Link>
              ))}
            </nav>
          </details>
        </header>
        <main id="main">{children}</main>
        <section className="contact-banner">
          <p className="kicker">{branding.banner_kicker}</p>
          <h2>{branding.banner_title}</h2>
          <Link className="btn light" href="/programs">
            {branding.banner_label}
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
