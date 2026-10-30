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
      (d) => d.kind === "post" && d.slug === slug,
    );
  return {
    title: d?.seo_title || d?.title,
    description: d?.seo_description || d?.description,
  };
}
export default async function Post({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params,
    data = await content(),
    d = data.documents.find((d) => d.kind === "post" && d.slug === slug);
  if (!d) notFound();
  return (
    <article className="page-shell">
      <header className="page-heading">
        <p className="kicker">From the rink</p>
        <h1>{d.title}</h1>
        <p>{d.description}</p>
      </header>
      <Blocks blocks={d.blocks} programs={data.programs} />
    </article>
  );
}
