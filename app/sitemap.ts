import type { MetadataRoute } from "next";
import { content } from "@/lib/data";
import { siteOrigin } from "@/lib/site-origin";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const d = await content(),
    root = siteOrigin.origin;
  return [
    { url: root },
    { url: root + "/programs" },
    { url: root + "/coaches" },
    { url: root + "/blog" },
    ...d.programs.map((p) => ({ url: root + "/programs/" + p.slug })),
    ...d.documents
      .filter(
        (p) =>
          p.slug !== "home" &&
          !(
            p.kind === "page" &&
            d.programs.some((program) => program.slug === p.slug)
          ),
      )
      .map((p) => ({
        url:
          root +
          (p.kind === "post"
            ? "/blog/"
            : p.kind === "coach"
              ? "/coaches/"
              : "/") +
          p.slug,
        lastModified: p.published_at,
      })),
  ];
}
