import { cache } from "react";
import { asWebsite } from "./db";
import previewContent from "./preview-content.json";
export type Program = {
  id: string;
  slug: string;
  name: string;
  category: string;
  summary: string;
};
export type Offering = {
  id: string;
  program_id: string;
  name: string;
  season: string;
  year: number;
  venue: string;
  birth_year_min: number | null;
  birth_year_max: number | null;
  capacity: number;
  price_cents: number;
  currency: string;
  tax_note: string;
  registration_url: string | null;
  status: string;
  enrolled_count: number;
  registration_opens_at: string | null;
  registration_closes_at: string | null;
};
export type Session = {
  id: string;
  offering_id: string;
  starts_at: string;
  ends_at: string;
  venue: string;
  status: string;
};
export type Block = {
  type: string;
  heading?: string;
  body?: string;
  url?: string;
  alt?: string;
  label?: string;
  programId?: string;
};
export type Document = {
  id: string;
  kind: string;
  slug: string;
  title: string;
  description: string;
  blocks: Block[];
  seo_title: string;
  seo_description: string;
  published_at: string;
};
export const content = cache(async () => {
  if (!process.env.POSTGRES_URL) {
    const preview = process.env.NODE_ENV === "development" && process.env.IEHT_LOCAL_PREVIEW === "1";
    return {
      configured: false,
      programs: preview ? previewContent.programs as Program[] : [] as Program[],
      offerings: [] as Offering[],
      sessions: [] as Session[],
      documents: preview ? previewContent.documents as Document[] : [] as Document[],
      settings: null as null | {
        navigation: { label: string; url: string }[];
        footer: string;
        phone: string;
        contact_email: string;
        branding: Record<string, string>;
      },
    };
  }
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
export function registrationState(o: Offering, now = Date.now()) {
  if (o.status !== "published") return "Closed";
  if (o.registration_opens_at && Date.parse(o.registration_opens_at) > now)
    return "Opening soon";
  if (o.registration_closes_at && Date.parse(o.registration_closes_at) <= now)
    return "Closed";
  if (o.enrolled_count >= o.capacity) return "Full";
  return o.registration_url ? "Register" : "Contact to register";
}
