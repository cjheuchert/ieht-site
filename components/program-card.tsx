import Link from "next/link";
import type { Program, Offering } from "@/lib/data";

export function ProgramCard({ program, offerings = [] }: {
  program: Program;
  offerings?: Offering[];
  banner?: string;
}) {
  const available = offerings.filter(offering => offering.program_id === program.id);
  const locations = [...new Set(available.map(offering => offering.venue))];
  const seasons = [...new Set(available.map(offering => offering.season + " " + offering.year))];
  const destination = "/programs/" + program.slug;
  return (
    <article className="program-card program-row">
      <div className="program-overview">
        <p className="kicker">{program.category}</p>
        <h3><Link href={destination}>{program.name}</Link></h3>
        <p>{program.summary}</p>
      </div>
      <dl className="program-meta">
        <div><dt>Season</dt><dd>{seasons.length ? seasons.join(" · ") : "Dates to be announced"}</dd></div>
        <div><dt>Location</dt><dd>{locations.length ? locations.join(" · ") : "Contact for details"}</dd></div>
      </dl>
      <Link className="btn btn-outline" href={destination} aria-label={"View program — " + program.name}>View program</Link>
    </article>
  );
}
