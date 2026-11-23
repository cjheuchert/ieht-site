import staged from "./staged-content.json";
import type { Document } from "./data";

/** Preview-only content release. Production continues to use SiteGovern publications. */
export function previewContent(documents: Document[]): Document[] {
  if (process.env.VERCEL_ENV !== "preview") return documents;
  const additions = staged.filter(page => {
    const published = documents.find(doc => doc.kind === "page" && doc.slug === page.slug);
    // Once Studio publishes the release (or a newer edit), its content wins.
    return !published || (page.slug === "about" && published.title === "Your hockey family. Since 2003.");
  }).map(page => ({
    id: `preview-${page.slug}`, kind: "page", seo_title: page.title,
    seo_description: page.description, published_at: "", ...page,
  })) as Document[];
  return [...documents.filter(doc => !additions.some(page => page.slug === doc.slug && doc.kind === "page")), ...additions];
}
