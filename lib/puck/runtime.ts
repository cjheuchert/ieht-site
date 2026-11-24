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
  program_type: "clinic" | "team";
  group_id?: string;
  location_id?: string | null;
  arena_id?: string | null;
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
export function registrationState(o: Offering, now = Date.now()) {
  if (o.status !== "published") return "Closed";
  if (o.registration_opens_at && Date.parse(o.registration_opens_at) > now)
    return "Opening soon";
  if (o.registration_closes_at && Date.parse(o.registration_closes_at) <= now)
    return "Closed";
  if (o.enrolled_count >= o.capacity) return "Full";
  return o.registration_url ? "Register" : "Contact to register";
}
