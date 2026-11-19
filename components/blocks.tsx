import Link from "next/link";
import { ProgramCard } from "./program-card";
import type { Block, Program, Offering } from "@/lib/data";
export function ProgramCards({ programs, offerings = [] }: { programs: Program[]; offerings?: Offering[] }) {
  return <div className="program-grid">{programs.map(program => <ProgramCard key={program.id} program={program} offerings={offerings}/>)}</div>;
}
export function Blocks({
  blocks,
  programs,
  offerings = [],
}: {
  blocks: Block[];
  programs: Program[];
  offerings?: Offering[];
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
                    Find a program
                  </Link>
                  <Link className="btn" href="/about">
                    About Inside Edge
                  </Link>
                </div>
                <div className="hero-footnote">
                  Your hockey family since 2003 · Vancouver & Lower Mainland
                </div>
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
                {b.label}
              </a>
            </div>
          );
        if (b.type === "programs")
          return (
            <section className="content-section" key={i}>
              <div className="section-heading">
                <div>
                  <h2>{b.heading || "A program for your player."}</h2>
                </div>
                <Link href="/programs" className="btn">
                  View all programs
                </Link>
              </div>
              <ProgramCards
                offerings={offerings}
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
