import { previewContent } from "./staged-content";
import { cache } from "react";
import { asWebsite } from "./db";
import type { Program, Offering, Session } from "./puck/runtime";
export type { Program, Offering, Session } from "./puck/runtime";
export { registrationState } from "./puck/runtime";
export type Document = {
  id: string;
  kind: string;
  slug: string;
  title: string;
  description: string;
  puck_data: import("./puck/model").PageData;
  seo_title: string;
  seo_description: string;
  published_at: string;
};
export const content = cache(async () => {
  if (!process.env.POSTGRES_URL)
    return {
      configured: false,
      programs: [] as Program[],
      offerings: [] as Offering[],
      sessions: [] as Session[],
      documents: previewContent([]),
      settings: null as null | {
        navigation: { label: string; url: string }[];
        footer: string;
        phone: string;
        contact_email: string;
        branding: Record<string, string>;
      },
    };
  const result = await asWebsite(async (tx) => ({
    programs: await tx<
      Program[]
    >`select * from registrations.published_programs order by name`,
    offerings: await tx<
      Offering[]
    >`select * from registrations.published_offerings order by year desc,season,name`,
    sessions: await tx<
      Session[]
    >`select * from registrations.published_sessions order by starts_at`,
    documents: await tx<
      Document[]
    >`select * from site_ieht.published_documents order by published_at desc`,
    settings: (await tx`select * from site_ieht.published_settings`)[0],
  }));
  return {
    ...result,
    documents: previewContent(result.documents),
    configured: true,
    settings: result.settings as {
      navigation: { label: string; url: string }[];
      footer: string;
      phone: string;
      contact_email: string;
      branding: Record<string, string>;
    } | null,
  };
});
