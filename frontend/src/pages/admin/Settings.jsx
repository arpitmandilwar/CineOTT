import { useAuth } from "./AuthContext.jsx";

export default function Settings() {
  const { user } = useAuth();

  return (
    <>
      <h1 className="text-3xl font-extrabold">Settings</h1>
      <div className="mt-8 max-w-xl space-y-4 rounded-2xl border border-line bg-surface p-6">
        <p><span className="block text-sm text-muted">Signed in as</span>{user.email}</p>
        <p><span className="block text-sm text-muted">Session ends</span>{new Date(user.expiresAt).toLocaleString("en-IN")}</p>
        <p className="text-sm text-muted">
          To change your email or password, update the backend environment variables and restart the server.
          Old sessions end automatically.
        </p>
      </div>
    </>
  );
}