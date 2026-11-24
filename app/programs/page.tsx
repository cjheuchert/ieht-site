import { RequiredPage } from "@/components/required-page";
import { content } from "@/lib/data";
import { ProgramFinder } from "@/lib/puck/program-finder";
export const metadata = { title: "Find your hockey program" };
export default async function Programs({
  searchParams,
}: {
  searchParams: Promise<{ season?: string }>;
}) {
  const data = await content(),
    params = await searchParams,
    season =
      ["Fall", "Winter", "Spring", "Summer"].find(
        (s) => s.toLowerCase() === params.season?.toLowerCase(),
      ) || "";
  return (
    <RequiredPage slug="programs">
      <div className="page-shell">
        <header className="page-heading">
          <p className="kicker">Programs & registration</p>
          <h1>Find your program</h1>
          <p>
            First strides or the next level. Find a program that fits your
            player and where they want to go.
          </p>
        </header>
        <ProgramFinder
          programs={data.programs}
          offerings={data.offerings}
          key={season}
          initialSeason={season}
        />
      </div>
    </RequiredPage>
  );
}
