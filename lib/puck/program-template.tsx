import Link from "next/link";
import {
  registrationState,
  type Program,
  type Offering,
  type Session,
} from "./runtime";
export function ProgramTemplate({
  program,
  offerings,
  sessions,
}: {
  program: Program;
  offerings: Offering[];
  sessions: Session[];
}) {
  return (
    <div className="page-shell">
      <header className="page-heading">
        <Link className="btn" href="/programs">
          All programs
        </Link>
        <p className="kicker">{program.category}</p>
        <h1>{program.name}</h1>
        <p>{program.summary}</p>
      </header>
      <section className="content-section">
        <h2>Find your next session.</h2>
        {!offerings.length && (
          <div className="empty">
            <h3>New offerings are on the way.</h3>
            <p>
              Contact us for upcoming dates and help choosing the right level.
            </p>
            <Link className="btn" href="/contact">
              Ask about this program
            </Link>
          </div>
        )}
        {offerings.map((o) => {
          const state = registrationState(o),
            offeringSessions = sessions.filter((s) => s.offering_id === o.id);
          return (
            <article className="offering" key={o.id}>
              <div className="offering-heading">
                <div>
                  <p className="kicker">
                    {o.season} {o.year}
                  </p>
                  <h3>{o.name}</h3>
                </div>
                <span className="pill">
                  {state === "Register" ? "Registration open" : state}
                </span>
              </div>
              <dl className="offering-facts">
                <div>
                  <dt>Location</dt>
                  <dd>{o.venue}</dd>
                </div>
                <div>
                  <dt>Birth years</dt>
                  <dd>
                    {o.birth_year_min || "Any"}–{o.birth_year_max || "Any"}
                  </dd>
                </div>
                <div>
                  <dt>Program fee</dt>
                  <dd>
                    {new Intl.NumberFormat("en-CA", {
                      style: "currency",
                      currency: "CAD",
                    }).format(o.price_cents / 100)}
                    <small>{o.tax_note}</small>
                  </dd>
                </div>
              </dl>
              {offeringSessions.length > 0 && (
                <details>
                  <summary>
                    View {offeringSessions.length} session
                    {offeringSessions.length === 1 ? "" : "s"}
                  </summary>
                  <ul className="session-list">
                    {offeringSessions.map((s) => (
                      <li key={s.id}>
                        <span>
                          {new Date(s.starts_at).toLocaleString("en-CA", {
                            timeZone: "America/Vancouver",
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                          –
                          {new Date(s.ends_at).toLocaleTimeString("en-CA", {
                            timeZone: "America/Vancouver",
                            timeStyle: "short",
                          })}{" "}
                          Pacific
                        </span>
                        <span>
                          {s.venue}{" "}
                          {s.status === "cancelled" ? "· Cancelled" : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
              {state === "Register" && o.registration_url ? (
                <a className="btn" href={o.registration_url}>
                  Register now
                </a>
              ) : state === "Full" ? (
                <Link className="btn" href="/contact">
                  Ask about the waitlist
                </Link>
              ) : state === "Contact to register" ? (
                <Link className="btn" href="/contact">
                  Contact to register
                </Link>
              ) : null}
            </article>
          );
        })}
      </section>
    </div>
  );
}
