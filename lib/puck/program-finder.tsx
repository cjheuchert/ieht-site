"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ProgramCard } from "./program-card";
import type { Program, Offering } from "./runtime";
export function ProgramFinder({
  programs,
  offerings,
  initialSeason = "",
  currentYear = Number(new Intl.DateTimeFormat("en-CA", { year: "numeric", timeZone: "America/Vancouver" }).format(new Date())),
}: {
  programs: Program[];
  offerings: Offering[];
  initialSeason?: string;
  currentYear?: number;
}) {
  const [search, setSearch] = useState(""),
    [season, setSeason] = useState(initialSeason),
    [birth, setBirth] = useState(""),
    [venue, setVenue] = useState(""),
    [category, setCategory] = useState("");
  const [showOtherYear, setShowOtherYear] = useState(false);
  const quickYears = Array.from({ length: 10 }, (_, index) => String(currentYear - 5 - index));
  const otherYears = Array.from({ length: 121 }, (_, index) => String(currentYear - index))
    .filter(year => !quickYears.includes(year));
  const matches = useMemo(
    () =>
      programs.filter((p) => {
        if (
          search &&
          !`${p.name} ${p.summary}`.toLowerCase().includes(search.trim().toLowerCase())
        )
          return false;
        if (category && p.category !== category) return false;
        const relevant = offerings.filter((o) => o.program_id === p.id);
        return (
          (!season && !birth && !venue) ||
          relevant.some(
            (o) =>
              (!season || o.season === season) &&
              (!venue || o.venue === venue) &&
              (!birth ||
                ((!o.birth_year_min || Number(birth) >= o.birth_year_min) &&
                  (!o.birth_year_max || Number(birth) <= o.birth_year_max))),
          )
        );
      }),
    [programs, offerings, search, season, birth, venue, category],
  );
  return (
    <>
      <form className="finder" onSubmit={(e) => e.preventDefault()}>
        <label>
          Search programs
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Skating, Rascals, defence…"
          />
        </label>
        <label>
          Season
          <select value={season} onChange={(e) => setSeason(e.target.value)}>
            <option value="">All seasons</option>
            {["Fall", "Winter", "Spring", "Summer"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Location
          <select value={venue} onChange={(e) => setVenue(e.target.value)}>
            <option value="">All locations</option>
            {[...new Set(offerings.map((o) => o.venue))].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Program type
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All types</option>
            {[...new Set(programs.map((p) => p.category))].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <button
          className="filter-reset"
          type="button"
          onClick={() => {
            setSearch("");
            setSeason("");
            setBirth("");
            setShowOtherYear(false);
            setVenue("");
            setCategory("");
          }}
        >
          Clear filters
        </button>
        <fieldset className="birth-year-filter">
          <legend>Birth year</legend>
          <div className="birth-year-options">
            <button type="button" className="year-option" aria-pressed={!birth}
              onClick={() => { setBirth(""); setShowOtherYear(false); }}>All years</button>
            {quickYears.map(year => (
              <button key={year} type="button" className="year-option" aria-pressed={birth === year}
                onClick={() => { setBirth(year); setShowOtherYear(false); }}>{year}</button>
            ))}
            <button type="button" className="year-option"
              aria-pressed={!!birth && !quickYears.includes(birth)}
              aria-expanded={showOtherYear} aria-controls="other-birth-year"
              onClick={() => setShowOtherYear(!showOtherYear)}>Other{birth && !quickYears.includes(birth) ? `: ${birth}` : ""}</button>
            {showOtherYear && (
              <label className="other-birth-year" id="other-birth-year">
                <span>Choose another birth year</span>
                <select autoFocus value={quickYears.includes(birth) ? "" : birth}
                  onChange={event => setBirth(event.target.value)}>
                  <option value="">Select year</option>
                  {otherYears.map(year => <option key={year} value={year}>{year}</option>)}
                </select>
              </label>
            )}
          </div>
        </fieldset>
      </form>
      <p className="result-count" aria-live="polite">
        {matches.length} program{matches.length === 1 ? "" : "s"} found
      </p>
      <div className="program-list">
        {matches.map((program) => (
          <ProgramCard
            key={program.id}
            program={program}
            offerings={offerings}
          />
        ))}
      </div>
      {!matches.length && (
        <div className="empty">
          <h2>Let’s find your next step.</h2>
          <p>
            No published programs match these filters. Clear the filters or
            contact our team for help.
          </p>
          <Link href="/contact" className="btn">
            Talk to Inside Edge
          </Link>
        </div>
      )}
    </>
  );
}
