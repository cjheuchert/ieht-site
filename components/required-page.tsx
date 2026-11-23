import { content } from "@/lib/data";
import { DesignFrame } from "@/lib/puck/config";
export async function RequiredPage({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  const data = await content();
  const global = data.documents.find(
    (d) => d.kind === "page" && d.slug === "site-theme",
  );
  const page = data.documents.find((d) => d.kind === "page" && d.slug === slug);
  return (
    <DesignFrame
      design={{
        ...global?.puck_data.root.props,
        ...page?.puck_data.root.props,
      }}
    >
      {children}
    </DesignFrame>
  );
}
