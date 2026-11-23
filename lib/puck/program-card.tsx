import Link from "next/link";
import type { Program, Offering } from "./runtime";

export function ProgramCard({
  program,
  offerings = [],
  banner,
}: {
  program: Program;
  offerings?: Offering[];
  banner?: string;
}) {
  const available = offerings.filter(
    (offering) => offering.program_id === program.id,
  );
  const locations = [...new Set(available.map((offering) => offering.venue))];
  const seasons = [
    ...new Set(
      available.map((offering) => offering.season + " " + offering.year),
    ),
  ];
  const destination = "/programs/" + program.slug;
  return (
    <article className="program-card registration-card">
      <Link
        href={destination}
        className="registration-card-banner"
        aria-label={program.name + " details"}
      >
        <img src={banner || "/images/on-ice.jpg"} alt="" />
      </Link>
      <div className="registration-card-content">
        <div className="registration-card-logo">
          <img src="/images/ie-logo-inverted.png" alt="Inside Edge Hockey" />
        </div>
        <p className="registration-card-category">{program.category}</p>
        <h3>
          <Link href={destination}>{program.name}</Link>
        </h3>
        <p className="registration-card-summary">{program.summary}</p>
        <ul className="registration-card-details">
          <li>
            <span aria-hidden="true">▦</span>
            {seasons.length
              ? seasons.join(" · ")
              : "Contact us for upcoming dates"}
          </li>
          <li>
            <span aria-hidden="true">⌖</span>
            {locations.length
              ? locations.join(" · ")
              : "Venue confirmed with program details"}
          </li>
        </ul>
        <Link
          className="btn registration-card-button"
          href={destination}
          aria-label={"Register Now — " + program.name}
        >
          Register Now
        </Link>
      </div>
    </article>
  );
}
