import { notFound, redirect } from "next/navigation";
import { content } from "@/lib/data";
import { Blocks } from "@/components/blocks";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params,
    data = await content(),
    d = data.documents.find((d) => d.kind === "page" && d.slug === slug);
  return {
    title: d?.seo_title || d?.title,
    description: d?.seo_description || d?.description,
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params,
    data = await content(),
    doc = data.documents.find((d) => d.kind === "page" && d.slug === slug);
  if (data.programs.some((p) => p.slug === slug)) redirect("/programs/" + slug);
  if (!doc || slug === "home") notFound();
  return (
    <div className="page-shell">
      <header className="page-heading">
        <p className="kicker">Inside Edge Hockey</p>
        <h1>{doc.title}</h1>
        <p>{doc.description}</p>
      </header>
      <Blocks blocks={doc.blocks} programs={data.programs} />
    </div>
  );
}
