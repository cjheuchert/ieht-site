import Link from "next/link";
import { content } from "@/lib/data";
import { PuckPage } from "@/lib/puck/render";
import { parsePage } from "@/lib/puck/model";
import { ProgramCard } from "@/lib/puck/program-card";
import { featuredPrograms as selectFeaturedPrograms } from "@/lib/puck/customer-programs";
import { featuredProgramSlugs } from "@/lib/featured-programs";
export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await content();
  const featuredPrograms = selectFeaturedPrograms(data.programs, data.offerings, featuredProgramSlugs);
  const home = data.documents.find(d => d.kind === "page" && d.slug === "home");
  const page = home ? parsePage(home.puck_data) : null;
  const hero = page?.content.find(block => block.type === "Hero")?.props;
  const editorial = page?.content.filter(block => block.type !== "Hero" && block.type !== "Programs") || [];
  const heroText = (key: string, fallback: string) => typeof hero?.[key] === "string" && hero[key] ? hero[key] as string : fallback;
  return (
    <>
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="kicker">Inside Edge Hockey Training</p>
          <h1>{heroText("heading", "Find your edge.\nBuild your game.")}</h1>
          <p>{heroText("body", "Hockey development for every stage. Find the right training, compare program details, and take your next step on the ice.")}</p>
          <div className="hero-actions">
            <Link className="btn" href="/programs">Find your program</Link>
            <Link className="hero-secondary" href="/contact">Get help choosing</Link>
          </div>
          <p className="hero-caption">Learn to play / Skill development / Camps / Game play</p>
        </div>
        <div className="home-hero-image">
          <img src={heroText("url", "/images/on-ice.jpg")} alt={heroText("alt", "Hockey training on the ice")} fetchPriority="high" />
          <span>Development starts on the ice.</span>
        </div>
      </section>
      <nav className="quick-nav" aria-label="Quick links">
        <Link href="/programs"><strong>Programs</strong><span>Find your next session</span></Link>
        <Link href="/coaches"><strong>Coaching team</strong><span>Meet your instructors</span></Link>
        <a href="https://register.insideedgehockey.com"><strong>Player account</strong><span>Manage your registration</span></a>
        <Link href="/contact"><strong>Contact &amp; locations</strong><span>Get help from our team</span></Link>
      </nav>
      <section className="content-section directory-section" id="featured-programs">
        <div className="section-heading">
          <div><p className="kicker">Train with Inside Edge</p><h2>Featured programs</h2></div>
          <Link className="btn" href="/programs">View all programs</Link>
        </div>
        {featuredPrograms.length > 0 ? (
          <div className="program-list">
            {featuredPrograms.map(({ catalog, offering }) => (
              <ProgramCard key={offering.id} program={catalog} offering={offering} />
            ))}
          </div>
        ) : (
          <p>Featured programs will be announced soon. Browse all programs for current options.</p>
        )}
      </section>
      {editorial.length > 0 && <div className="home-editorial"><PuckPage data={{ root: page?.root || { props: {} }, content: editorial }} programs={data.programs} /></div>}
    </>
  );
}
