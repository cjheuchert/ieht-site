import { headingFont, bodyFont } from "./fonts";
import type { Config, Slot } from "@puckeditor/core";
import type { CSSProperties } from "react";
import { createConfig, type ProgramLink, type Components } from "../puck/config";

export type ContentComponents = Omit<Components, "Section" | "Grid" | "Spacer"> & {
  Section: { items: Slot };
  Grid: { items: Slot; columns: number };
  Spacer: Record<string, never>;
};

/** Content-only PUCK configuration. The surrounding site shell is never editable. */
export function createContentConfig(options: {
  programs?: ProgramLink[];
  media?: { url: string; alt: string; filename: string }[];
} = {}) {
  const config = createConfig(options) as unknown as Config<ContentComponents>;
  config.root = {
    fields: {},
    defaultProps: {},
    render: ({ children }) => <div className={`puck-page ieht-content-template ${headingFont.variable} ${bodyFont.variable}`}>{children}</div>,
  };
  config.components.Section = {
    ...config.components.Section,
    fields: { items: { type: "slot" } },
    render: ({ items: Items }) => <section className="content-template-section"><Items /></section>,
  };
  config.components.Grid = {
    ...config.components.Grid,
    fields: { items: { type: "slot" }, columns: { type: "select", options: [1, 2, 3].map(value => ({ label: String(value), value })) } },
    render: ({ items: Items, columns }) => <Items className="puck-grid" style={{ "--columns": columns } as CSSProperties} />,
  };
  config.components.Spacer = {
    ...config.components.Spacer,
    fields: {},
    render: () => <div className="content-template-spacer" aria-hidden />,
  };
  return config;
}
