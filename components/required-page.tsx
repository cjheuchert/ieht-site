/** Operational templates inherit the fixed site shell and design tokens. */
export function RequiredPage({ children }: { slug: string; children: React.ReactNode }) {
  return <div className="puck-page">{children}</div>;
}
