export default function Skeletons() {
  return (
    <div role="status" className="mt-12">
      <span className="sr-only">Loading titles</span>
      <div className="skeleton mb-5 h-8 w-52" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i}>
            <div className="skeleton aspect-[2/3]" />
            <div className="skeleton mt-3 h-4 w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
}