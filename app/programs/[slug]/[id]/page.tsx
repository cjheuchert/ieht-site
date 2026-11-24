import { notFound } from "next/navigation";
import { content } from "@/lib/data";
import { RequiredPage } from "@/components/required-page";
import { ProgramTemplate } from "@/lib/puck/program-template";
import { programPath } from "@/lib/puck/customer-programs";

type Params = { params: Promise<{ slug: string; id: string }> };
async function findProgram(params: Params["params"]) {
  const { slug, id } = await params, data = await content();
  const program = data.programs.find(program => program.slug === slug);
  const offering = data.offerings.find(offering => offering.id === id && offering.program_id === program?.id);
  if (!program || !offering) notFound();
  return { program, offering, sessions: data.sessions.filter(session => session.offering_id === offering.id) };
}
export async function generateMetadata({ params }: Params) {
  const { program, offering } = await findProgram(params);
  return { title: offering.name, description: program.summary, alternates: { canonical: programPath(program, offering) } };
}
export default async function CustomerProgram({ params }: Params) {
  const { program, offering, sessions } = await findProgram(params);
  return <RequiredPage slug="program-template"><ProgramTemplate program={program} offering={offering} sessions={sessions} /></RequiredPage>;
}
