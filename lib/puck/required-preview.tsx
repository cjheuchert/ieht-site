import { ProgramTemplate } from "./program-template";
import { RegistrationTemplate } from "./registration-template";
import { ProgramFinder } from "./program-finder";
import type { Program, Offering, Session } from "./runtime";
export type RequiredPreviewData = {
  programs: Program[];
  offerings: Offering[];
  sessions: Session[];
};
export function RequiredPreview({
  slug,
  data,
}: {
  slug: string;
  data: RequiredPreviewData;
}) {
  if (slug === "registrations") return <RegistrationTemplate />;
  if (slug === "programs")
    return (
      <div className="page-shell">
        <h1>Find your edge.</h1>
        <ProgramFinder programs={data.programs} offerings={data.offerings} />
      </div>
    );
  const offering = data.offerings[0];
  const program = data.programs.find(program => program.id === offering?.program_id);
  if (program && offering)
    return (
      <ProgramTemplate
        program={program}
        offering={offering}
        sessions={data.sessions}
      />
    );
  return (
    <section className="page-shell">
      <h1>Program page</h1>
      <p>No published programs are available for this site yet.</p>
      <article className="offering">
        <h2>Session details</h2>
        <p>
          Schedule, eligibility, fees and availability will come from
          Registrations.
        </p>
        <span className="btn">Register now</span>
      </article>
    </section>
  );
}
