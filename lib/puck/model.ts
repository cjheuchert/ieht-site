// Shared contract: synchronize with all public sites using scripts/sync-puck.mjs.
export const siteContracts = {
  ieht: { schema: "site_ieht", name: "Inside Edge Hockey", programSlugs: null },
  "jr-steelers": {
    schema: "site_jr_steelers",
    name: "Jr. Steelers",
    programSlugs: ["jr-steelers"],
  },
  prospects: {
    schema: "site_prospects",
    name: "Prospects",
    programSlugs: ["prospects", "girls-prospects"],
  },
} as const;
export type SiteKey = keyof typeof siteContracts;
export const requiredPages = [
  "site-theme",
  "programs",
  "program-template",
  "registrations",
] as const;
export function isRequiredPage(kind: string, slug: string) {
  return kind === "page" && (requiredPages as readonly string[]).includes(slug);
}
export function reservedSlug(slug: string) {
  return [
    ...requiredPages,
    "blog",
    "coaches",
    "api",
    "sitemap",
    "robots",
  ].includes(slug);
}
export const fonts = {
  sans: "Arial, Helvetica, sans-serif",
  humanist: "Verdana, Geneva, sans-serif",
  serif: 'Georgia, "Times New Roman", serif',
  mono: '"Courier New", monospace',
  condensed: '"Arial Narrow", Impact, sans-serif',
};
export type Design = Partial<{
  primary: string;
  background: string;
  surface: string;
  text: string;
  muted: string;
  headingFont: keyof typeof fonts;
  bodyFont: keyof typeof fonts;
  radius: number;
  spacing: number;
  buttonStyle: "solid" | "outline";
}>;
export const defaultDesign: Design = {
  primary: "#c62835",
  background: "#f3f4f5",
  surface: "#ffffff",
  text: "#171719",
  muted: "#687078",
  headingFont: "condensed",
  bodyFont: "sans",
  radius: 8,
  spacing: 32,
  buttonStyle: "solid",
};
export type Node = {
  type: string;
  props: Record<string, unknown> & { id: string };
};
export type PageData = { root: { props: Design }; content: Node[] };
export const emptyPage = (): PageData => ({ root: { props: {} }, content: [] });
export function safeUrl(value: string, image = false) {
  if (
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !/[\\\u0000-\u0020]/.test(value)
  )
    return value;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password)
    throw new Error("Use an HTTPS URL or a local path");
  return url.href;
}
const colors = ["primary", "background", "surface", "text", "muted"];
export function parseDesign(raw: unknown): Design {
  const obj = object(raw);
  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val === "" || val === undefined) continue;
    if (colors.includes(key)) {
      if (typeof val !== "string" || !/^#[0-9a-f]{6}$/i.test(val))
        throw new Error("Colours must use six-digit hex values");
    } else if (["headingFont", "bodyFont"].includes(key)) {
      if (typeof val !== "string" || !Object.hasOwn(fonts, val))
        throw new Error("Choose an available font");
    } else if (key === "radius" || key === "spacing") {
      if (
        typeof val !== "number" ||
        !Number.isFinite(val) ||
        val < (key === "spacing" ? 8 : 0) ||
        val > (key === "spacing" ? 80 : 32)
      )
        throw new Error("Design value outside allowed range");
    } else if (key === "buttonStyle") {
      if (val !== "solid" && val !== "outline")
        throw new Error("Choose a button style");
    } else throw new Error("Unsupported design property: " + key);
    result[key] = val;
  }
  return result as Design;
}
function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Invalid page data");
  return value as Record<string, unknown>;
}
const allowed: Record<string, string[]> = {
  Heading: ["text", "level", "align"],
  Text: ["text", "align"],
  Hero: ["heading", "body", "url", "alt", "label", "href", "align"],
  Image: ["url", "alt", "fit"],
  Button: ["label", "href", "align"],
  Programs: ["heading", "programId"],
  Section: ["items", "background", "padding"],
  Grid: ["items", "columns", "gap"],
  Spacer: ["height"],
};
export function parsePage(raw: unknown, protectedPage = false): PageData {
  if (JSON.stringify(raw).length > 250000) throw new Error("Page is too large");
  const input = object(raw),
    root = object(input.root);
  if (
    Object.keys(input).some((k) => !["root", "content", "zones"].includes(k)) ||
    (input.zones && Object.keys(object(input.zones)).length)
  )
    throw new Error("Unsupported page structure");
  if (Object.keys(root).some((k) => !["props", "readOnly"].includes(k)))
    throw new Error("Unsupported root properties");
  const design = parseDesign(root.props);
  const ids = new Set<string>();
  let count = 0;
  function nodes(value: unknown, depth = 0): Node[] {
    if (!Array.isArray(value) || depth > 8)
      throw new Error("Invalid page layout");
    return value.map((rawNode) => {
      if (++count > 150) throw new Error("Use up to 150 elements");
      const n = object(rawNode),
        props = object(n.props);
      if (
        typeof n.type !== "string" ||
        !Object.hasOwn(allowed, n.type) ||
        Object.keys(n).some((k) => !["type", "props", "readOnly"].includes(k))
      )
        throw new Error("Unsupported element");
      if (
        typeof props.id !== "string" ||
        !/^[a-zA-Z0-9_-]{1,100}$/.test(props.id) ||
        ids.has(props.id)
      )
        throw new Error("Element IDs must be unique");
      ids.add(props.id);
      const out: Node = { type: n.type, props: { id: props.id } };
      for (const [k, v] of Object.entries(props)) {
        if (k === "id") continue;
        if (!allowed[n.type].includes(k))
          throw new Error("Unsupported element property");
        if (k === "items") {
          out.props.items = nodes(v, depth + 1);
          continue;
        }
        if (["padding", "gap", "height", "columns"].includes(k)) {
          const max = k === "columns" ? 4 : k === "height" ? 240 : 80;
          if (
            typeof v !== "number" ||
            !Number.isFinite(v) ||
            v < (k === "columns" ? 1 : 0) ||
            v > max ||
            (k === "columns" && !Number.isInteger(v))
          )
            throw new Error("Invalid layout size");
        } else {
          if (
            typeof v !== "string" ||
            v.length > (["text", "body"].includes(k) ? 15000 : 1000)
          )
            throw new Error("Invalid element text");
          if (["url", "href"].includes(k) && v) safeUrl(v, k === "url");
          if (k === "align" && !["left", "center", "right"].includes(v))
            throw new Error("Invalid alignment");
          if (k === "level" && !["h1", "h2", "h3", "h4"].includes(v))
            throw new Error("Invalid heading");
          if (k === "fit" && !["cover", "contain"].includes(v))
            throw new Error("Invalid image fit");
          if (
            k === "background" &&
            !["transparent", "surface", "primary"].includes(v)
          )
            throw new Error("Invalid section colour");
          if (k === "programId" && v && !/^[0-9a-f-]{36}$/i.test(v))
            throw new Error("Invalid program");
        }
        out.props[k] = v;
      }
      if (
        (n.type === "Image" || n.type === "Hero") &&
        props.url &&
        !(typeof props.alt === "string" && props.alt.trim())
      )
        throw new Error("Images require alternative text");
      if (n.type === "Image" && !props.url) throw new Error("Choose an image");
      if (n.type === "Button" && (!props.href || !props.label))
        throw new Error("Buttons require a link and label");
      return out;
    });
  }
  const content = nodes(input.content);
  if (protectedPage && content.length)
    throw new Error(
      "Required page structure cannot be changed; edit design settings only",
    );
  return { root: { props: design }, content };
}
