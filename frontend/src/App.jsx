import { lazy, Suspense } from "react";
import { Routes, Route, Outlet } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import RouteSeo from "./components/RouteSeo.jsx";
import Skeletons from "./components/Skeletons.jsx";
import Home from "./pages/Home.jsx";

const Catalogue = lazy(() => import("./pages/Catalogue.jsx"));
const Details = lazy(() => import("./pages/Details.jsx"));
const Watchlist = lazy(() => import("./pages/Watchlist.jsx"));
const About = lazy(() => import("./pages/About.jsx"));
const Contact = lazy(() => import("./pages/Contact.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));
const Admin = lazy(() => import("./pages/admin/Admin.jsx"));

function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<div className="mx-auto max-w-6xl px-4"><Skeletons /></div>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <>
      <RouteSeo />
      <Routes>
        <Route path="/admin/*" element={<Suspense fallback={<div className="skeleton m-8 h-64" />}><Admin /></Suspense>} />
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/movies" element={<Catalogue key="movie" type="movie" />} />
          <Route path="/series" element={<Catalogue key="series" type="series" />} />
          <Route path="/search" element={<Catalogue key="search" />} />
          <Route path="/title/:slug" element={<Details />} />
          <Route path="/watchlist" element={<Watchlist />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}