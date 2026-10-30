import Link from "next/link";
import type { Block, Program } from "@/lib/data";
export function ProgramCards({ programs }: { programs: Program[] }) {
  return (
    <div className="program-grid">
      {programs.map((p, i) => (
        <Link className="program-card" href={"/programs/" + p.slug} key={p.id}>
          <span className="program-number">
            {String(i + 1).padStart(2, "0")}
          </span>
          <span className="kicker">{p.category}</span>
          <h3>{p.name}</h3>
          <p>{p.summary}</p>
          <span className="card-link">
            Explore program <span aria-hidden>↗</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
export function Blocks({
  blocks,
  programs,
}: {
  blocks: Block[];
  programs: Program[];
}) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.type === "hero")
          return (
            <section className="hero" key={i}>
              <div className="hero-text">
                <p className="kicker">Inside Edge Hockey Training</p>
                <h1>{b.heading}</h1>
                <p>{b.body}</p>
                <div className="hero-actions">
                  <Link className="btn" href="/programs">
                    Find your program <span aria-hidden>↗</span>
                  </Link>
                  <Link className="text-link" href="/about">
                    Get to know Inside Edge →
                  </Link>
                </div>
                <div className="hero-footnote">
                  <span className="status-dot" /> Building confidence. On and
                  off the ice.
                </div>
              </div>
              <div className="hero-photo">
                <img
                  src={b.url || "/images/on-ice.jpg"}
                  alt={b.alt || "Inside Edge hockey training on the ice"}
                />
                <span className="photo-caption">
                  YOUR HOCKEY FAMILY. SINCE 2003.
                </span>
              </div>
            </section>
          );
        if (b.type === "text")
          return (
            <section className="content-section copy" key={i}>
              {b.heading && <h2>{b.heading}</h2>}
              <p style={{ whiteSpace: "pre-line" }}>{b.body}</p>
            </section>
          );
        if (b.type === "image")
          return (
            <figure className="content-section editorial-image" key={i}>
              <img src={b.url} alt={b.alt} />
            </figure>
          );
        if (b.type === "cta")
          return (
            <div className="content-section" key={i}>
              <a className="btn" href={b.url}>
                {b.label} ↗
              </a>
            </div>
          );
        if (b.type === "programs")
          return (
            <section className="content-section" key={i}>
              <div className="section-heading">
                <div>
                  <p className="kicker">Make your next move</p>
                  <h2>{b.heading || "A program for your player."}</h2>
                </div>
                <Link href="/programs" className="text-link">
                  View all programs →
                </Link>
              </div>
              <ProgramCards
                programs={
                  b.programId
                    ? programs.filter((p) => p.id === b.programId)
                    : programs
                }
              />
            </section>
          );
        return null;
      })}
    </>
  );
}
