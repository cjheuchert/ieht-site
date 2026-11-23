import { parsePage, type PageData, type Node } from "../puck/model.ts";

/** Accept legacy documents, but discard all stored visual overrides. No data migration required. */
export function contentPage(raw: unknown): PageData {
  const page = parsePage(raw);
  function clean(nodes: Node[]): Node[] {
    return nodes.map(node => {
      const props = { ...node.props };
      if (Array.isArray(props.items)) props.items = clean(props.items as Node[]);
      if (node.type === "Section") { delete props.background; delete props.padding; }
      if (node.type === "Grid") delete props.gap;
      if (node.type === "Spacer") delete props.height;
      return { ...node, props };
    });
  }
  return { root: { props: {} }, content: clean(page.content) };
}

export const contentTemplates = {
  standard: {
    label: "Standard content page",
    content: [
      { type: "Heading", props: { id: "template-heading", text: "Page heading", level: "h1", align: "left" } },
      { type: "Text", props: { id: "template-intro", text: "Introduce your page here.", align: "left" } },
      { type: "Button", props: { id: "template-action", label: "Find a program", href: "/programs", align: "left" } },
    ],
  },
  feature: {
    label: "Feature page",
    content: [
      { type: "Hero", props: { id: "template-hero", heading: "Your page heading", body: "Introduce this program or story.", url: "", alt: "", label: "Find a program", href: "/programs", align: "left" } },
      { type: "Heading", props: { id: "template-details", text: "What to know", level: "h2", align: "left" } },
      { type: "Text", props: { id: "template-body", text: "Add the details your readers need.", align: "left" } },
    ],
  },
  article: {
    label: "Article or coach profile",
    content: [
      { type: "Heading", props: { id: "template-title", text: "Article or profile title", level: "h1", align: "left" } },
      { type: "Text", props: { id: "template-summary", text: "Write a short introduction.", align: "left" } },
      { type: "Heading", props: { id: "template-subheading", text: "More information", level: "h2", align: "left" } },
      { type: "Text", props: { id: "template-story", text: "Add your story or biography here.", align: "left" } },
    ],
  },
} satisfies Record<string, { label: string; content: Node[] }>;
