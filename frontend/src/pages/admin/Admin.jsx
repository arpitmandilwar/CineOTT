import { Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext.jsx";
import AdminLayout from "./AdminLayout.jsx";
import Login from "./Login.jsx";
import Dashboard from "./Dashboard.jsx";
import AdminList from "./AdminList.jsx";
import TitleForm from "./TitleForm.jsx";
import Reviews from "./Reviews.jsx";
import Settings from "./Settings.jsx";
import NotFound from "../NotFound.jsx";

function Protected() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!user) return <Navigate to="/admin/login" replace state={{ from: pathname }} />;
  return <AdminLayout />;
}

function AddTitle({ type }) {
  return (
    <>
      <div className="mb-6 flex gap-3 text-sm">
        <Link to="/admin/movies/add" className={type === "movie" ? "text-gold" : "text-muted"}>Movie</Link>
        <Link to="/admin/series/add" className={type === "series" ? "text-gold" : "text-muted"}>Web Series</Link>
      </div>
      <TitleForm key={type} type={type} />
    </>
  );
}

export default function Admin() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<Protected />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="movies" element={<AdminList key="movies" heading="Manage Movies" type="movie" />} />
          <Route path="movies/add" element={<AddTitle type="movie" />} />
          <Route path="movies/edit/:id" element={<TitleForm key="edit" />} />
          <Route path="series" element={<AdminList key="series" heading="Manage Web Series" type="series" />} />
          <Route path="series/add" element={<AddTitle type="series" />} />
          <Route path="drafts" element={<AdminList key="drafts" heading="Drafts" status="draft" />} />
          <Route path="published" element={<AdminList key="published" heading="Published Content" status="published" />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}