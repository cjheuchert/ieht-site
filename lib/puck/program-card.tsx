import Link from "next/link";
import type { Program, Offering } from "./runtime";

export function ProgramCard({ program, offerings = [], banner }: { program: Program; offerings?: Offering[]; banner?: string }) {
  const available = offerings.filter(offering => offering.program_id === program.id);
  const locations = [...new Set(available.map(offering => offering.venue))];
  const seasons = [...new Set(available.map(offering => `${offering.season} ${offering.year}`))];
  const years = available.flatMap(offering => [offering.birth_year_min, offering.birth_year_max]).filter((year): year is number => year !== null);
  const currency = available[0]?.currency || "CAD";
  const prices = available.filter(offering => offering.currency === currency).map(offering => offering.price_cents);
  const destination = "/programs/" + program.slug;
  return (
    <article className="registration-card">
      <div className="registration-banner">
        <img src={banner || "/images/on-ice.jpg"} alt="" loading="lazy" />
        <span className="registration-category">{program.category}</span>
      </div>
      <div className="registration-logo"><img src="/images/ie-logo-inverted.png" alt="Inside Edge Hockey" /></div>
      <div className="registration-content">
        <h3><Link href={destination}>{program.name}</Link></h3>
        <p>{program.summary}</p>
        <dl className="registration-details">
          <div><dt>Season</dt><dd>{seasons.length ? seasons.join(" · ") : "Dates to be announced"}</dd></div>
          <div><dt>Location</dt><dd>{locations.length ? locations.join(" · ") : "Contact for details"}</dd></div>
          <div><dt>Birth years</dt><dd>{years.length ? `${Math.min(...years)}–${Math.max(...years)}` : "See program details"}</dd></div>
          <div><dt>Program fee</dt><dd>{prices.length ? `From ${new Intl.NumberFormat("en-CA", { style:"currency", currency }).format(Math.min(...prices) / 100)}` : "Contact for details"}</dd></div>
        </dl>
      </div>
      <Link className="btn" href={destination} aria-label={"View details — " + program.name}>View details</Link>
    </article>
  );
}
