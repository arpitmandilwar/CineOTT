const email = import.meta.env.VITE_CONTACT_EMAIL;

export default function Contact() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10">
      <h1 className="text-4xl font-extrabold">Contact</h1>
      {email ? (
        <>
          <p className="mt-6">Questions or suggestions about a review? Send an email.</p>
          <a href={`mailto:${email}`} className="btn-primary mt-4 inline-block break-all">{email}</a>
        </>
      ) : (
        <p className="mt-6 text-muted">Contact details are coming soon.</p>
      )}
    </div>
  );
}