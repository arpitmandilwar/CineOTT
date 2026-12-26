import TitleCard from "./TitleCard.jsx";

export default function TitleRow({ heading, titles }) {
  return (
    <section className="mt-14">
      <h2 className="mb-6 flex items-center gap-3 text-2xl font-bold sm:text-3xl">
        <span className="h-7 w-1.5 rounded-full bg-gradient-to-b from-flame to-gold" />
        {heading}
      </h2>
      {titles.length === 0 ? (
        <p className="text-muted">Nothing published yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {titles.map((title) => (
            <TitleCard key={title._id} title={title} />
          ))}
        </div>
      )}
    </section>
  );
}