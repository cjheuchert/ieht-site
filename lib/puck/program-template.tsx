import Link from "next/link";
import { registrationState, type Program, type Offering, type Session } from "./runtime";
import { birthYearLabel } from "./customer-programs";

const timeZone = "America/Vancouver";
const date = (value: string) => new Intl.DateTimeFormat("en-CA", { timeZone, dateStyle: "medium" }).format(new Date(value));
const time = (value: string) => new Intl.DateTimeFormat("en-CA", { timeZone, timeStyle: "short" }).format(new Date(value));

export function ProgramTemplate({ program, offering: o, sessions }: {
  program: Program; offering: Offering; sessions: Session[];
}) {
  const team = o.program_type === "team";
  const state = registrationState(o);
  // Team registrations never display legacy or accidental session data.
  const schedule = team ? [] : sessions.filter(s => s.offering_id === o.id)
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
  const active = schedule.filter(s => s.status !== "cancelled");
  const spaces = Math.max(0, o.capacity - o.enrolled_count);
  return (
    <>
      <div className="program-back-bar"><Link className="btn" href="/programs">← All programs</Link></div>
      <div className="program-detail-banner">
        <img src="/images/on-ice.jpg" alt="Inside Edge hockey players on the ice" fetchPriority="high" />
      </div>
      <div className="page-shell program-detail">
        <header className="program-intro">
          <div>
            <p className="kicker">{team ? "Team" : "Clinic"} · {program.name}</p>
            <h1>{o.name}</h1>
            <p>{program.summary}</p>
          </div>
          <a className="btn" href="#program-registration">{team ? "View registration" : "View dates & register"}</a>
        </header>
        <section id="program-registration" className="program-offerings" aria-labelledby="registration-title">
          <div className="section-heading">
            <div><p className="kicker">{o.season} {o.year}</p><h2 id="registration-title">{team ? "Program registration" : "Dates & registration"}</h2></div>
            <span className="pill">{state === "Register" ? "Registration open" : state}</span>
          </div>
          <article className="program-offering">
            <div className="program-offering-layout">
              <div className="program-schedule">
                <dl className="program-facts">
                  <div><dt>Program type</dt><dd>{team ? "Team" : "Clinic"}</dd></div>
                  <div><dt>Season</dt><dd>{o.season} {o.year}</dd></div>
                  <div><dt>Location</dt><dd>{o.venue || "Contact for details"}</dd></div>
                  <div><dt>Birth years</dt><dd>{birthYearLabel(o)}</dd></div>
                  {!team && <>
                    <div><dt>Dates</dt><dd>{active.length ? `${date(active[0].starts_at)}${active.length > 1 ? ` – ${date(active[active.length - 1].starts_at)}` : ""}` : "To be announced"}</dd></div>
                    <div><dt>Sessions</dt><dd>{active.length ? `${active.length} scheduled` : "To be announced"}</dd></div>
                  </>}
                </dl>
                {team ? (
                  <p>Register your player for this {o.season.toLowerCase()} team program. Contact our team with questions about eligibility and next steps.</p>
                ) : (
                  <>
                    <h3>Session schedule</h3>
                    <p className="schedule-timezone">All session times are Pacific.</p>
                    {schedule.length ? (
                      <>
                      <p className="schedule-scroll-hint">Scroll to view all session details.</p>
                      <div className="schedule-scroll" tabIndex={0} role="region" aria-label="Session schedule">
                        <table className="program-session-table">
                          <caption className="sr-only">{o.name} session dates, times and locations</caption>
                          <thead><tr><th scope="col">Date</th><th scope="col">Time (Pacific)</th><th scope="col">Duration</th><th scope="col">Location</th><th scope="col">Status</th></tr></thead>
                          <tbody>{schedule.map(s => (
                            <tr key={s.id}>
                              <th scope="row">{date(s.starts_at)}{s.status === "cancelled" && <span className="session-cancelled">Cancelled</span>}</th>
                              <td>{time(s.starts_at)} – {date(s.starts_at) !== date(s.ends_at) ? `${date(s.ends_at)} ` : ""}{time(s.ends_at)}</td>
                              <td>{Math.max(0, Math.round((Date.parse(s.ends_at) - Date.parse(s.starts_at)) / 60000))} min</td>
                              <td>{s.venue || o.venue || "To be announced"}</td>
                              <td>{s.status === "cancelled" ? "Cancelled" : "Scheduled"}</td>
                            </tr>
                          ))}</tbody>
                        </table>
                      </div>
                      </>
                    ) : <p className="schedule-empty">Session dates and times will be posted here when confirmed.</p>}
                  </>
                )}
              </div>
              <aside className="program-booking" aria-label={`Registration for ${o.name}`}>
                <p className="kicker">Program fee</p>
                <p className="program-price">{new Intl.NumberFormat("en-CA", { style: "currency", currency: o.currency || "CAD" }).format(o.price_cents / 100)} <small>{o.currency || "CAD"}</small></p>
                {o.tax_note && <p>{o.tax_note}</p>}
                <dl>
                  <div><dt>Availability</dt><dd>{state === "Closed" ? "Registration closed" : `${spaces} of ${o.capacity} spaces available`}</dd></div>
                  {o.registration_opens_at && <div><dt>Registration opens</dt><dd>{date(o.registration_opens_at)} · {time(o.registration_opens_at)} Pacific</dd></div>}
                  {o.registration_closes_at && <div><dt>Registration closes</dt><dd>{date(o.registration_closes_at)} · {time(o.registration_closes_at)} Pacific</dd></div>}
                </dl>
                {state === "Register" && o.registration_url ? (
                  <a className="btn" href={o.registration_url}>Register now</a>
                ) : (
                  <Link className="btn" href="/contact">{state === "Full" ? "Ask about the waitlist" : state === "Contact to register" ? "Contact to register" : "Ask about this program"}</Link>
                )}
                <Link className="booking-help" href="/contact">Questions about fit or equipment?</Link>
              </aside>
            </div>
          </article>
        </section>
      </div>
    </>
  );
}
