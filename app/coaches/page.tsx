import Link from "next/link";
import { content } from "@/lib/data";
export const metadata = { title: "Our coaches" };
export default async function Coaches() {
  const data = await content();
  return (
    <div className="page-shell">
      <header className="page-heading">
        <p className="kicker">People behind the progress</p>
        <h1>
          Your team.
          <br />
          On and off the ice.
        </h1>
        <p>
          Get to know the people helping players build skills, confidence, and a
          love for the game.
        </p>
      </header>
      <div className="program-grid">
        {data.documents
          .filter((d) => d.kind === "coach")
          .map((d) => (
            <Link
              href={"/coaches/" + d.slug}
              className="program-card"
              key={d.id}
            >
              {d.blocks.find((b) => b.type === "image") && (
                <img
                  className="coach-photo"
                  src={d.blocks.find((b) => b.type === "image")?.url}
                  alt={d.blocks.find((b) => b.type === "image")?.alt}
                />
              )}
              <h2>{d.title}</h2>
              <p>{d.description}</p>
              <span className="btn card-action">Meet {d.title.split(" ")[0]}</span>
            </Link>
          ))}
      </div>
    </div>
  );
}
