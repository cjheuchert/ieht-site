import Link from "next/link";
import type { Program, Offering } from "./runtime";
import { birthYearLabel, programPath } from "./customer-programs";

export function ProgramCard({ program, offering, banner }: { program: Program; offering: Offering; banner?: string }) {
  return (
    <Link className="registration-card" href={programPath(program, offering)} aria-label={"View details — " + offering.name}>
      <div className="registration-banner">
        <img src={banner || "/images/on-ice.jpg"} alt="" loading="lazy" />
        <span className="registration-category">{offering.program_type === "team" ? "Team" : "Clinic"}</span>
      </div>
      <div className="registration-logo"><img src="/images/ie-logo-inverted.png" alt="Inside Edge Hockey" /></div>
      <div className="registration-content">
        <p className="registration-catalog">{program.name}</p>
        <h3>{offering.name}</h3>
        <p>{program.summary}</p>
        <dl className="registration-details">
          <div><dt>Season</dt><dd>{offering.season} {offering.year}</dd></div>
          <div><dt>Location</dt><dd>{offering.venue || "Contact for details"}</dd></div>
          <div><dt>Birth years</dt><dd>{birthYearLabel(offering)}</dd></div>
          <div><dt>Program fee</dt><dd>{new Intl.NumberFormat("en-CA", { style: "currency", currency: offering.currency }).format(offering.price_cents / 100)}</dd></div>
        </dl>
      </div>
      <span className="btn">View details</span>
    </Link>
  );
}
