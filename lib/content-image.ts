import type { Node } from "./puck/model";
export function contentImage(nodes: Node[]): { url: string; alt: string } | undefined {
  for (const node of nodes) {
    if ((node.type === "Image" || node.type === "Hero") && typeof node.props.url === "string" && node.props.url) {
      return { url: node.props.url, alt: typeof node.props.alt === "string" ? node.props.alt : "" };
    }
    if (Array.isArray(node.props.items)) {
      const found = contentImage(node.props.items as Node[]);
      if (found) return found;
    }
  }
}
