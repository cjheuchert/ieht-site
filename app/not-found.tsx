import Link from "next/link";
export default function NotFound() {
  return (
    <div className="page-heading">
      <p className="kicker">A quick change of direction</p>
      <h1>That page is off the ice.</h1>
      <p>Let’s get you back to your next program.</p>
      <Link className="btn" href="/programs">
        Explore programs ↗
      </Link>
    </div>
  );
}
