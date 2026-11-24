/** Operational templates inherit the fixed site shell and design tokens. */
export function RequiredPage({ slug, children }: { slug: string; children: React.ReactNode }) {
  return <div className={slug === "program-template" ? "program-template-page" : "puck-page"}>{children}</div>;
}
