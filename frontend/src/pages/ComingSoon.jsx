import { Link } from "react-router-dom";

export default function ComingSoon({ title }) {
  return (
    <section className="animate-rise px-4 py-28 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">Coming soon</p>
      <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">{title}</h1>
      <p className="mt-4 text-muted">This section is still in production.</p>
      <Link to="/" className="btn-ghost mt-8">Back to Home</Link>
    </section>
  );
}