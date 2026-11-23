import { content } from "@/lib/data";
import { PuckPage } from "@/lib/puck/render";
export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await content(),
    home = data.documents.find((d) => d.kind === "page" && d.slug === "home");
  return (
    <>
      {home ? (
        <PuckPage data={home.puck_data} programs={data.programs} />
      ) : (
        <div className="page-heading">
          <p className="kicker">Inside Edge Hockey Training</p>
          <h1>
            Your next chapter
            <br />
            starts on the ice.
          </h1>
          <p>
            We’re preparing our new website. Contact our team to find your next
            hockey program.
          </p>
          <a href="mailto:info@insideedgehockey.com" className="btn">
            Talk to Inside Edge
          </a>
        </div>
      )}
    </>
  );
}
