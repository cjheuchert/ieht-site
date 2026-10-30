import { notFound } from "next/navigation";
import Link from "next/link";
import { content, registrationState } from "@/lib/data";
import { Blocks } from "@/components/blocks";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params,
    d = await content(),
    p = d.programs.find((p) => p.slug === slug);
  const marketing = d.documents.find(
    (doc) => doc.kind === "page" && doc.slug === slug,
  );
  return {
    title:
      marketing?.seo_title ||
      marketing?.title ||
      p?.name ||
      "Program not found",
    description:
      marketing?.seo_description || marketing?.description || p?.summary,
  };
}
export default async function Program({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params,
    data = await content(),
    program = data.programs.find((p) => p.slug === slug);
  if (!program) notFound();
  const marketing = data.documents.find(
      (d) => d.kind === "page" && d.slug === slug,
    ),
    offerings = data.offerings.filter((o) => o.program_id === program.id);
  return (
    <div className="page-shell">
      <header className="page-heading">
        <Link className="text-link" href="/programs">
          ← All programs
        </Link>
        <p className="kicker">{program.category}</p>
        <h1>{marketing?.title || program.name}</h1>
        <p>{marketing?.description || program.summary}</p>
      </header>
      {marketing && (
        <Blocks blocks={marketing.blocks} programs={data.programs} />
      )}
      <section className="content-section">
        <h2>Find your next session.</h2>
        {!offerings.length && (
          <div className="empty">
            <h3>New offerings are on the way.</h3>
            <p>
              Contact us for upcoming dates and help choosing the right level.
            </p>
            <Link className="btn" href="/contact">
              Ask about this program ↗
            </Link>
          </div>
        )}
        {offerings.map((o) => {
          const state = registrationState(o),
            sessions = data.sessions.filter((s) => s.offering_id === o.id);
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
              {sessions.length > 0 && (
                <details>
                  <summary>
                    View {sessions.length} session
                    {sessions.length === 1 ? "" : "s"}
                  </summary>
                  <ul className="session-list">
                    {sessions.map((s) => (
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
                  Register now ↗
                </a>
              ) : state === "Full" ? (
                <Link className="text-link" href="/contact">
                  Ask about the waitlist →
                </Link>
              ) : state === "Contact to register" ? (
                <Link className="btn" href="/contact">
                  Contact to register ↗
                </Link>
              ) : null}
            </article>
          );
        })}
      </section>
    </div>
  );
}
