import Link from "next/link";
import { content } from "@/lib/data";
import { PuckPage } from "@/lib/puck/render";
import { parsePage } from "@/lib/puck/model";
import { ProgramFinder } from "@/lib/puck/program-finder";
export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await content();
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
            <a className="btn" href="#program-directory">Find your program</a>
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
        <a href="#program-directory"><strong>Programs</strong><span>Find your next session</span></a>
        <Link href="/coaches"><strong>Coaching team</strong><span>Meet your instructors</span></Link>
        <a href="https://register.insideedgehockey.com"><strong>Player account</strong><span>Manage your registration</span></a>
        <Link href="/contact"><strong>Contact &amp; locations</strong><span>Get help from our team</span></Link>
      </nav>
      <section className="content-section directory-section" id="program-directory">
        <div className="section-heading">
          <div><p className="kicker">Train with Inside Edge</p><h2>Find your program</h2></div>
          <p>Filter by season, birth year, location, or training focus.<br />Select a program for schedules, fees, and registration.</p>
        </div>
        <ProgramFinder programs={data.programs} offerings={data.offerings} />
      </section>
      {editorial.length > 0 && <div className="home-editorial"><PuckPage data={{ root: page?.root || { props: {} }, content: editorial }} programs={data.programs} /></div>}
    </>
  );
}
