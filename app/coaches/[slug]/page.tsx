import { notFound } from "next/navigation";
import { content } from "@/lib/data";
import { PuckPage } from "@/lib/puck/render";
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
  return <PuckPage data={d.puck_data} programs={data.programs} />;
}
