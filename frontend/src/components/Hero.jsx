import { Link } from "react-router-dom";

const posters = [
  { name: "Night Shift", style: "-rotate-12 translate-y-6 from-red-800 to-slate-950" },
  { name: "The Last Signal", style: "z-10 -mx-10 from-rose-600 to-purple-950" },
  { name: "Orbit City", style: "rotate-12 translate-y-6 from-cyan-600 to-indigo-950" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,107,74,0.3),transparent_45%),radial-gradient(circle_at_10%_90%,rgba(99,102,241,0.25),transparent_45%)]" />
      <div className="relative mx-auto grid min-h-[75vh] max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2">
        <div className="animate-rise">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            Watch smarter
          </p>
          <h1 className="text-4xl font-extrabold leading-tight sm:text-6xl">
            Every story deserves{" "}
            <span className="bg-gradient-to-r from-flame to-gold bg-clip-text text-transparent">
              a verdict.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Discover movies and web series, check the ratings, and pick what to watch tonight.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/movies" className="btn-primary">Explore Movies</Link>
            <Link to="/series" className="btn-ghost">Browse Series</Link>
          </div>
        </div>
        <div className="hidden justify-center lg:flex" aria-hidden="true">
          {posters.map((p) => (
            <div key={p.name} className={`flex h-72 w-48 items-end rounded-2xl border border-white/15 bg-gradient-to-b p-4 shadow-2xl transition duration-500 hover:-translate-y-3 ${p.style}`}>
              <span className="font-display text-xl font-bold">{p.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}