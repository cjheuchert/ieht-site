import { requiredPages } from "@/lib/puck/model";
import { notFound, redirect } from "next/navigation";
import { content } from "@/lib/data";
import { PuckPage } from "@/lib/puck/render";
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
  if (!doc && data.programs.some((p) => p.slug === slug))
    redirect("/programs/" + slug);
  if (
    !doc ||
    slug === "home" ||
    (requiredPages as readonly string[]).includes(slug)
  )
    notFound();
  return <PuckPage data={doc.puck_data} programs={data.programs} />;
}
