import { contentImage } from "@/lib/content-image";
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
          .map((d) => {
            const photo = contentImage(d.puck_data.content);
            return (
            <Link
              href={"/coaches/" + d.slug}
              className="program-card coach-card"
              key={d.id}
            >
              {photo ? <img className="coach-card-photo" src={photo.url} alt={photo.alt || d.title} loading="lazy" /> : <div className="coach-photo-placeholder" aria-hidden>{d.title.split(" ").map(word => word[0]).join("")}</div>}
              <div className="coach-card-body"><h2>{d.title}</h2>
              <p>{d.description}</p>
              <span className="btn card-action">
                Meet {d.title.split(" ")[0]}
              </span></div>
            </Link>
          );})}
      </div>
    </div>
  );
}
