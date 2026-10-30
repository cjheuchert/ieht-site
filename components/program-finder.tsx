"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Program, Offering } from "@/lib/data";
export function ProgramFinder({
  programs,
  offerings,
  initialSeason = "",
}: {
  programs: Program[];
  offerings: Offering[];
  initialSeason?: string;
}) {
  const [search, setSearch] = useState(""),
    [season, setSeason] = useState(initialSeason),
    [birth, setBirth] = useState(""),
    [venue, setVenue] = useState(""),
    [category, setCategory] = useState("");
  const matches = useMemo(
    () =>
      programs.filter((p) => {
        if (
          search &&
          !`${p.name} ${p.summary}`.toLowerCase().includes(search.toLowerCase())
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
          Birth year
          <input
            type="number"
            min="1900"
            max="2200"
            placeholder="Any year"
            value={birth}
            onChange={(e) => setBirth(e.target.value)}
          />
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
            setVenue("");
            setCategory("");
          }}
        >
          Clear filters
        </button>
      </form>
      <p className="result-count" aria-live="polite">
        {matches.length} program{matches.length === 1 ? "" : "s"} found
      </p>
      <div className="program-grid">
        {matches.map((p, i) => (
          <Link
            className="program-card"
            href={"/programs/" + p.slug}
            key={p.id}
          >
            <span className="program-number">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="kicker">{p.category}</span>
            <h2>{p.name}</h2>
            <p>{p.summary}</p>
            <span className="card-link">Explore program ↗</span>
          </Link>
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
            Talk to Inside Edge ↗
          </Link>
        </div>
      )}
    </>
  );
}
