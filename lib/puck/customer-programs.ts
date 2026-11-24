import type { Offering, Program } from "./runtime.ts";

/** Public programs are individually bookable age-group offerings, never catalog rows. */
export type CustomerProgram = { catalog: Program; offering: Offering };
export type ProgramFilters = { search?: string; season?: string; birth?: string; venue?: string; type?: string };

export function customerPrograms(catalogs: Program[], offerings: Offering[]): CustomerProgram[] {
  const byId = new Map(catalogs.map(catalog => [catalog.id, catalog]));
  return offerings.flatMap(offering => {
    const catalog = byId.get(offering.program_id);
    return catalog && ["published", "closed"].includes(offering.status) ? [{ catalog, offering }] : [];
  });
}

export function programPath(catalog: Program, offering: Offering) {
  return `/programs/${encodeURIComponent(catalog.slug)}/${encodeURIComponent(offering.id)}`;
}

export function matchesProgram({ catalog, offering }: CustomerProgram, filters: ProgramFilters) {
  const query = filters.search?.trim().toLocaleLowerCase() || "";
  return (!query || `${offering.name} ${catalog.name} ${catalog.summary} ${catalog.category}`.toLocaleLowerCase().includes(query))
    && (!filters.season || offering.season === filters.season)
    && (!filters.venue || offering.venue === filters.venue)
    && (!filters.type || offering.program_type === filters.type)
    && (!filters.birth || ((offering.birth_year_min === null || Number(filters.birth) >= offering.birth_year_min)
      && (offering.birth_year_max === null || Number(filters.birth) <= offering.birth_year_max)));
}

export function birthYearLabel(offering: Offering) {
  const min = offering.birth_year_min, max = offering.birth_year_max;
  if (min !== null && max !== null) return min === max ? String(min) : `${min}–${max}`;
  if (min !== null) return `${min} or later`;
  if (max !== null) return `${max} or earlier`;
  return "All birth years";
}

export function featuredPrograms(catalogs: Program[], offerings: Offering[], slugs: readonly string[], limit = 3) {
  const choices = customerPrograms(catalogs, offerings);
  return slugs.flatMap(slug => {
    const matches = choices.filter(({ catalog }) => catalog.slug === slug);
    const choice = matches.find(({ offering }) => offering.status === "published") || matches[0];
    return choice ? [choice] : [];
  }).slice(0, limit);
}
