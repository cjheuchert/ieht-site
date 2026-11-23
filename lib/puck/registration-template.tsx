import Link from "next/link";
export function RegistrationTemplate() {
  return (
    <section className="page-shell">
      <h1>Register for hockey</h1>
      <p>
        Choose a program to see its dates, fees, eligibility, and live
        availability.
      </p>
      <Link className="btn" href="/programs">
        Find a program
      </Link>
      <h2>Already registered?</h2>
      <p>Use the player portal to manage your registration.</p>
      <a className="btn" href="https://register.insideedgehockey.com">
        Player login
      </a>
    </section>
  );
}
