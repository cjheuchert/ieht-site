import { ProgramTemplate } from "@/lib/puck/program-template";
import { notFound } from "next/navigation";
import { content } from "@/lib/data";
import { RequiredPage } from "@/components/required-page";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params,
    d = await content(),
    p = d.programs.find((p) => p.slug === slug);
  return {
    title: p?.name || "Program not found",
    description: p?.summary,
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
  const offerings = data.offerings.filter((o) => o.program_id === program.id);
  return (
    <RequiredPage slug="program-template">
      <ProgramTemplate
        program={program}
        offerings={offerings}
        sessions={data.sessions}
      />
    </RequiredPage>
  );
}
