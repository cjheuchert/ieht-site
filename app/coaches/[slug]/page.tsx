import { notFound } from "next/navigation";
import { content } from "@/lib/data";
import { Blocks } from "@/components/blocks";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params,
    d = (await content()).documents.find(
      (d) => d.kind === "coach" && d.slug === slug,
    );
  return { title: d?.title, description: d?.description };
}
export default async function Coach({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params,
    data = await content(),
    d = data.documents.find((d) => d.kind === "coach" && d.slug === slug);
  if (!d) notFound();
  return (
    <div className="page-shell">
      <header className="page-heading">
        <p className="kicker">Our coaches</p>
        <h1>{d.title}</h1>
        <p>{d.description}</p>
      </header>
      <Blocks blocks={d.blocks} programs={data.programs} />
    </div>
  );
}
