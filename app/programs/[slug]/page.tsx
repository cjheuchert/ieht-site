import Link from "next/link";
import { notFound } from "next/navigation";
import { content } from "@/lib/data";
import { RequiredPage } from "@/components/required-page";
import { ProgramCard } from "@/lib/puck/program-card";
import { customerPrograms } from "@/lib/puck/customer-programs";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, data = await content();
  const catalog = data.programs.find(program => program.slug === slug);
  return { title: catalog?.name || "Program not found", description: catalog?.summary };
}

/** Existing catalog URLs remain useful; each age-group registration has its own detail page. */
export default async function ProgramCatalog({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, data = await content();
  const catalog = data.programs.find(program => program.slug === slug);
  if (!catalog) notFound();
  const choices = customerPrograms([catalog], data.offerings);
  return (
    <RequiredPage slug="program-template">
      <div className="program-back-bar"><Link className="btn" href="/programs">← All programs</Link></div>
      <div className="program-detail-banner"><img src="/images/on-ice.jpg" alt="Inside Edge hockey players on the ice" fetchPriority="high" /></div>
      <div className="page-shell program-detail">
        <header className="program-intro"><div><p className="kicker">{catalog.category}</p><h1>{catalog.name}</h1><p>{catalog.summary}</p></div></header>
        <section aria-labelledby="available-programs-title">
          <div className="section-heading"><div><p className="kicker">Choose your age group</p><h2 id="available-programs-title">Available programs</h2></div></div>
          {choices.length ? <div className="program-list">{choices.map(({ offering }) => <ProgramCard key={offering.id} program={catalog} offering={offering} />)}</div> : <div className="empty"><h3>New programs are on the way.</h3><p>Contact us for upcoming registration and help choosing the right program.</p><Link className="btn" href="/contact">Ask about this program</Link></div>}
        </section>
      </div>
    </RequiredPage>
  );
}
