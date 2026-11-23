import type { Config, Field, Slot } from "@puckeditor/core";
import type { CSSProperties, ReactNode } from "react";
import { fonts, type Design } from "./model";

export function designStyle(design: Design = {}): CSSProperties {
  const style: Record<string, string> = {};
  const vars = {
    primary: "--color-red",
    background: "--color-page",
    surface: "--color-surface",
    text: "--color-ink",
    muted: "--color-text-muted",
  };
  for (const [key, name] of Object.entries(vars)) {
    const value = design[key as keyof Design];
    if (value) style[name] = String(value);
  }
  if (design.primary) style["--color-red-hover"] = design.primary;
  if (design.headingFont) style["--font-heading"] = fonts[design.headingFont];
  if (design.bodyFont) style["--font-body"] = fonts[design.bodyFont];
  if (design.radius !== undefined)
    style["--design-radius"] = design.radius + "px";
  if (design.spacing !== undefined)
    style["--design-spacing"] = design.spacing + "px";
  if (design.buttonStyle)
    style["--button-fill"] = design.buttonStyle === "outline" ? "0%" : "100%";
  return style as CSSProperties;
}
export function DesignFrame({
  design,
  children,
}: {
  design?: Design;
  children: ReactNode;
}) {
  return (
    <div className="puck-page" style={designStyle(design)}>
      {children}
    </div>
  );
}
const select = (values: string[]): Field => ({
  type: "select",
  options: values.map((value) => ({
    label: value || "Inherit site design",
    value,
  })),
});
const text: Field = { type: "text" };
const align = select(["left", "center", "right"]);
export const designFields: Record<keyof Required<Design>, Field> = {
  primary: { type: "text", label: "Accent colour (#RRGGBB; blank inherits)" },
  background: { type: "text", label: "Page colour (#RRGGBB)" },
  surface: { type: "text", label: "Card colour (#RRGGBB)" },
  text: { type: "text", label: "Text colour (#RRGGBB)" },
  muted: { type: "text", label: "Secondary text colour (#RRGGBB)" },
  headingFont: {
    ...select(["", ...Object.keys(fonts)]),
    label: "Heading font",
  },
  bodyFont: { ...select(["", ...Object.keys(fonts)]), label: "Body font" },
  radius: { type: "number", label: "Corner radius", min: 0, max: 32 },
  spacing: { type: "number", label: "Section spacing", min: 8, max: 80 },
  buttonStyle: { ...select(["", "solid", "outline"]), label: "Button style" },
};
export type Components = {
  Heading: {
    text: string;
    level: "h1" | "h2" | "h3" | "h4";
    align: "left" | "center" | "right";
  };
  Text: { text: string; align: "left" | "center" | "right" };
  Hero: {
    heading: string;
    body: string;
    url: string;
    alt: string;
    label: string;
    href: string;
    align: "left" | "center" | "right";
  };
  Image: { url: string; alt: string; fit: "cover" | "contain" };
  Button: { label: string; href: string; align: "left" | "center" | "right" };
  Programs: { heading: string; programId: string };
  Section: {
    items: Slot;
    background: "transparent" | "surface" | "primary";
    padding: number;
  };
  Grid: { items: Slot; columns: number; gap: number };
  Spacer: { height: number };
};
export type PuckConfig = Config<Components, Design>;
export type ProgramLink = {
  id: string;
  slug: string;
  name: string;
  summary?: string;
};
export function createConfig({
  protectedPage = false,
  requiredPreview,
  baseDesign = {},
  programs = [],
  media = [],
}: {
  protectedPage?: boolean;
  requiredPreview?: ReactNode;
  baseDesign?: Design;
  programs?: ProgramLink[];
  media?: { url: string; alt: string; filename: string }[];
} = {}): PuckConfig {
  const imageField: Field = media.length
    ? {
        type: "select",
        label: "Image from media library",
        options: [
          { label: "No image", value: "" },
          ...media.map((m) => ({
            label: m.filename + " — " + m.alt,
            value: m.url,
          })),
        ],
      }
    : { type: "text", label: "Image URL or local path" };
  const config: PuckConfig = {
    root: {
      fields: designFields,
      defaultProps: {},
      render: ({ children, ...design }) => (
        <DesignFrame
          design={{
            ...baseDesign,
            ...Object.fromEntries(
              Object.entries(design).filter(
                ([, value]) => value !== undefined && value !== "",
              ),
            ),
          }}
        >
          {protectedPage ? requiredPreview : children}
        </DesignFrame>
      ),
    },
    components: {
      Heading: {
        fields: { text, level: select(["h1", "h2", "h3", "h4"]), align },
        defaultProps: { text: "Your heading", level: "h2", align: "left" },
        render: ({ text, level: Tag = "h2", align }) => (
          <Tag style={{ textAlign: align }}>{text}</Tag>
        ),
      },
      Text: {
        fields: { text: { type: "textarea" }, align },
        defaultProps: { text: "Tell your story.", align: "left" },
        render: ({ text, align }) => (
          <p style={{ whiteSpace: "pre-wrap", textAlign: align }}>{text}</p>
        ),
      },
      Hero: {
        fields: {
          heading: text,
          body: { type: "textarea" },
          url: imageField,
          alt: text,
          label: text,
          href: text,
          align,
        },
        defaultProps: {
          heading: "Find your next step.",
          body: "",
          url: "",
          alt: "",
          label: "Explore programs",
          href: "/programs",
          align: "left",
        },
        render: ({ heading, body, url, alt, label, href, align }) => (
          <section className="puck-hero" style={{ textAlign: align }}>
            {url && <img src={url} alt={alt} />}
            <div>
              <h1>{heading}</h1>
              <p style={{ whiteSpace: "pre-wrap" }}>{body}</p>
              {href && label && (
                <a className="puck-button" href={href}>
                  {label}
                </a>
              )}
            </div>
          </section>
        ),
      },
      Image: {
        fields: {
          url: imageField,
          alt: text,
          fit: select(["cover", "contain"]),
        },
        defaultProps: { url: "", alt: "", fit: "cover" },
        render: ({ url, alt, fit }) =>
          url ? (
            <img
              className="puck-image"
              src={url}
              alt={alt}
              style={{ objectFit: fit }}
            />
          ) : (
            <p>Choose an image and add alternative text.</p>
          ),
      },
      Button: {
        fields: { label: text, href: text, align },
        defaultProps: {
          label: "Find out more",
          href: "/contact",
          align: "left",
        },
        render: ({ label, href, align }) => (
          <div style={{ textAlign: align }}>
            <a className="puck-button" href={href}>
              {label}
            </a>
          </div>
        ),
      },
      Programs: {
        fields: {
          heading: text,
          programId: {
            type: "select",
            options: [
              { label: "All programs for this site", value: "" },
              ...programs.map((p) => ({ label: p.name, value: p.id })),
            ],
          },
        },
        defaultProps: { heading: "Find your program", programId: "" },
        render: ({ heading, programId }) => (
          <section>
            <h2>{heading}</h2>
            <div className="puck-programs">
              {programs
                .filter((p) => !programId || p.id === programId)
                .map((p) => (
                  <article key={p.id}>
                    <h3>{p.name}</h3>
                    <p>{p.summary}</p>
                    <a className="puck-button" href={"/programs/" + p.slug}>
                      View program
                    </a>
                  </article>
                ))}
            </div>
            {!programs.length && (
              <p>Programs will appear here when published.</p>
            )}
          </section>
        ),
      },
      Section: {
        fields: {
          items: { type: "slot" },
          background: select(["transparent", "surface", "primary"]),
          padding: { type: "number", min: 0, max: 80 },
        },
        defaultProps: { items: [], background: "transparent", padding: 24 },
        render: ({ items: Items, background, padding }) => (
          <section
            style={{
              padding,
              background:
                background === "primary"
                  ? "var(--color-red)"
                  : background === "surface"
                    ? "var(--color-surface)"
                    : "transparent",
              borderRadius: "var(--design-radius)",
            }}
          >
            <Items />
          </section>
        ),
      },
      Grid: {
        fields: {
          items: { type: "slot" },
          columns: { type: "number", min: 1, max: 4 },
          gap: { type: "number", min: 0, max: 80 },
        },
        defaultProps: { items: [], columns: 2, gap: 24 },
        render: ({ items: Items, columns, gap }) => (
          <Items
            className="puck-grid"
            style={{ "--columns": columns, gap } as CSSProperties}
          />
        ),
      },
      Spacer: {
        fields: { height: { type: "number", min: 0, max: 240 } },
        defaultProps: { height: 24 },
        render: ({ height }) => <div style={{ height }} aria-hidden />,
      },
    },
  };
  if (protectedPage) config.components = {} as PuckConfig["components"];
  return config;
}
