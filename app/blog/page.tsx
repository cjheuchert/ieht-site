import Link from "next/link";
import { content } from "@/lib/data";
export const metadata = { title: "News & stories" };
export default async function Blog() {
  const posts = (await content()).documents.filter((d) => d.kind === "post");
  return (
    <div className="page-shell">
      <header className="page-heading">
        <p className="kicker">From the rink</p>
        <h1>
          News. Stories.
          <br />A little inspiration.
        </h1>
        <p>The latest from your Inside Edge hockey family.</p>
      </header>
      <div className="program-grid">
        {posts.map((d) => (
          <Link href={"/blog/" + d.slug} className="program-card" key={d.id}>
            <p className="kicker">
              {new Date(d.published_at).toLocaleDateString("en-CA", {
                timeZone: "America/Vancouver",
              })}
            </p>
            <h2>{d.title}</h2>
            <p>{d.description}</p>
            <span className="btn card-action">Read story</span>
          </Link>
        ))}
      </div>
      {!posts.length && (
        <div className="empty">
          <h2>More from the rink, soon.</h2>
          <p>Check back for news and stories from Inside Edge.</p>
        </div>
      )}
    </div>
  );
}
