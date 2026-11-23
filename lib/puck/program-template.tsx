import Link from "next/link";
import { registrationState, type Program, type Offering, type Session } from "./runtime";

const timeZone = "America/Vancouver";
const date = (value: string) => new Intl.DateTimeFormat("en-CA", { timeZone, dateStyle: "medium" }).format(new Date(value));
const time = (value: string) => new Intl.DateTimeFormat("en-CA", { timeZone, timeStyle: "short" }).format(new Date(value));
const birthYears = (offering: Offering) => {
  if (offering.birth_year_min && offering.birth_year_max) return `${offering.birth_year_min}–${offering.birth_year_max}`;
  if (offering.birth_year_min) return `${offering.birth_year_min} or later`;
  if (offering.birth_year_max) return `${offering.birth_year_max} or earlier`;
  return "All birth years";
};

export function ProgramTemplate({ program, offerings, sessions }: {
  program: Program; offerings: Offering[]; sessions: Session[];
}) {
  return (
    <>
      <div className="program-back-bar"><Link className="btn" href="/programs">← All programs</Link></div>
      <div className="program-detail-banner">
        <img src="/images/on-ice.jpg" alt="Inside Edge hockey players on the ice" fetchPriority="high" />
      </div>
      <div className="page-shell program-detail">
        <header className="program-intro">
          <div><p className="kicker">{program.category}</p><h1>{program.name}</h1><p>{program.summary}</p></div>
          <a className="btn" href="#program-offerings">{offerings.length ? "View dates & register" : "Upcoming availability"}</a>
        </header>
        <section id="program-offerings" className="program-offerings" aria-labelledby="offering-title">
          <div className="section-heading"><div><p className="kicker">Plan your training</p><h2 id="offering-title">Dates & registration</h2></div><p>All session times are Pacific.</p></div>
          {!offerings.length && <div className="empty"><h3>New offerings are on the way.</h3><p>Contact us for upcoming dates and help choosing the right level.</p><Link className="btn" href="/contact">Ask about this program</Link></div>}
          {offerings.map(o => {
            const state = registrationState(o);
            const schedule = sessions.filter(s => s.offering_id === o.id).sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
            const active = schedule.filter(s => s.status !== "cancelled");
            const spaces = Math.max(0, o.capacity - o.enrolled_count);
            return (
              <article className="program-offering" key={o.id}>
                <header className="offering-heading"><div><p className="kicker">{o.season} {o.year}</p><h3>{o.name}</h3></div><span className="pill">{state === "Register" ? "Registration open" : state}</span></header>
                <div className="program-offering-layout">
                  <div className="program-schedule">
                    <dl className="program-facts">
                      <div><dt>Location</dt><dd>{o.venue || "To be announced"}</dd></div>
                      <div><dt>Birth years</dt><dd>{birthYears(o)}</dd></div>
                      <div><dt>Dates</dt><dd>{active.length ? `${date(active[0].starts_at)}${active.length > 1 ? ` – ${date(active[active.length - 1].starts_at)}` : ""}` : "To be announced"}</dd></div>
                      <div><dt>Sessions</dt><dd>{active.length ? `${active.length} scheduled` : "To be announced"}</dd></div>
                    </dl>
                    <h4>Session schedule</h4>
                    {schedule.length ? <div className="schedule-scroll"><table className="program-session-table"><caption className="sr-only">{o.name} session dates, times and locations</caption><thead><tr><th scope="col">Date</th><th scope="col">Time (Pacific)</th><th scope="col">Duration</th><th scope="col">Location</th><th scope="col">Status</th></tr></thead><tbody>{schedule.map(s => <tr key={s.id}><th scope="row">{date(s.starts_at)}</th><td>{time(s.starts_at)} – {date(s.starts_at) !== date(s.ends_at) ? `${date(s.ends_at)} ` : ""}{time(s.ends_at)}</td><td>{Math.max(0, Math.round((Date.parse(s.ends_at) - Date.parse(s.starts_at)) / 60000))} min</td><td>{s.venue || o.venue || "To be announced"}</td><td>{s.status === "cancelled" ? "Cancelled" : s.status === "scheduled" || s.status === "published" ? "Scheduled" : s.status}</td></tr>)}</tbody></table></div> : <p className="schedule-empty">Session dates and times will be posted here when confirmed.</p>}
                  </div>
                  <aside className="program-booking" aria-label={`Registration for ${o.name}`}>
                    <p className="kicker">Program fee</p><p className="program-price">{new Intl.NumberFormat("en-CA", { style: "currency", currency: o.currency || "CAD" }).format(o.price_cents / 100)} <small>{o.currency || "CAD"}</small></p>
                    {o.tax_note && <p>{o.tax_note}</p>}
                    <dl><div><dt>Availability</dt><dd>{state === "Closed" ? "Registration closed" : `${spaces} of ${o.capacity} spaces available`}</dd></div>{o.registration_opens_at && <div><dt>Registration opens</dt><dd>{date(o.registration_opens_at)} · {time(o.registration_opens_at)} Pacific</dd></div>}{o.registration_closes_at && <div><dt>Registration closes</dt><dd>{date(o.registration_closes_at)} · {time(o.registration_closes_at)} Pacific</dd></div>}</dl>
                    {state === "Register" && o.registration_url ? <a className="btn" href={o.registration_url}>Register now</a> : <Link className="btn" href="/contact">{state === "Full" ? "Ask about the waitlist" : state === "Contact to register" ? "Contact to register" : "Ask about this offering"}</Link>}
                    <Link className="booking-help" href="/contact">Questions about fit or equipment?</Link>
                  </aside>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </>
  );
}
