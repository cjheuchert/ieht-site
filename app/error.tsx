"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="page-heading">
      <h1>A quick timeout.</h1>
      <p>
        We couldn’t load this page. Please try again or contact
        info@insideedgehockey.com.
      </p>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
