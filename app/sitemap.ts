import { isRequiredPage } from "@/lib/puck/model";
import type { MetadataRoute } from "next";
import { customerPrograms, programPath } from "@/lib/puck/customer-programs";
import { content } from "@/lib/data";
import { siteOrigin } from "@/lib/site-origin";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const d = await content(),
    root = siteOrigin.origin;
  return [
    { url: root },
    { url: root + "/programs" },
    { url: root + "/registrations" },
    { url: root + "/coaches" },
    { url: root + "/blog" },
    ...d.programs.map((p) => ({ url: root + "/programs/" + p.slug })),
    ...customerPrograms(d.programs, d.offerings).map(({ catalog, offering }) => ({ url: root + programPath(catalog, offering) })),
    ...d.documents
      .filter((p) => p.slug !== "home" && !isRequiredPage(p.kind, p.slug))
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
