
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search, Sparkles, Home, HeartPulse, Wrench,
  Scissors, ArrowRight, LoaderCircle, MapPin
} from "lucide-react";
import api from "../../services/api";

const categoryIcons = {
  "Home Services": Home,
  "Health": HeartPulse,
  "Repairs": Wrench,
  "Beauty": Scissors,
};

const CustomerDashboard = () => {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await api.get("/services");
        const data = response.data.services || response.data;
        setServices(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load services. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        services.map((service) => service.category).filter(Boolean)
      ),
    ];
  }, [services]);

  const filteredServices = services.filter((service) => {
    const name = service.name || service.title || "";
    const matchesSearch = name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      category === "All" || service.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-800">
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/customer" className="text-2xl font-extrabold tracking-tight text-violet-700">
            Sahulat<span className="text-slate-800">.</span>
          </Link>

          <nav className="flex items-center gap-5 text-sm font-medium">
            <Link to="/customer" className="text-violet-700">Explore</Link>
            <Link to="/customer/bookings" className="text-slate-600 hover:text-violet-700">
              My Bookings
            </Link>
            <button
              onClick={() => {
                localStorage.removeItem("sahulat_token");
                window.location.href = "/login";
              }}
              className="rounded-xl bg-slate-100 px-4 py-2 hover:bg-slate-200"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-700 to-indigo-600 px-7 py-12 text-white md:px-12">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm">
              <Sparkles size={16} />
              Everyday services, made easier
            </div>

            <h1 className="text-3xl font-bold leading-tight md:text-5xl">
              What do you need help with today?
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-6 text-violet-100 md:text-base">
              Discover trusted local professionals and book the services you need, all in one place.
            </p>

            <div className="mt-8 flex max-w-xl items-center gap-3 rounded-2xl bg-white p-2">
              <Search className="ml-3 shrink-0 text-slate-400" size={20} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for a service..."
                className="w-full bg-transparent py-2 text-sm text-slate-800 outline-none"
              />
            </div>
          </div>

          <div className="absolute -right-12 -top-20 h-72 w-72 rounded-full bg-white/10" />
          <div className="absolute -bottom-32 right-32 h-72 w-72 rounded-full bg-white/10" />
        </section>

        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-violet-600">EXPLORE</p>
              <h2 className="mt-1 text-2xl font-bold">Browse services</h2>
            </div>
            <span className="text-sm text-slate-500">
              {services.length} services available
            </span>
          </div>

          <div className="mb-7 flex gap-2 overflow-x-auto pb-2">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  category === item
                    ? "bg-violet-700 text-white"
                    : "bg-white text-slate-600 hover:bg-violet-50"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-20 text-slate-500">
              <LoaderCircle className="animate-spin" />
              Loading services...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-red-700">
              {error}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="rounded-2xl bg-white p-12 text-center">
              <Search className="mx-auto text-slate-300" size={35} />
              <h3 className="mt-4 font-bold">No services found</h3>
              <p className="mt-2 text-sm text-slate-500">
                Try another search or category.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((service) => {
                const Icon = categoryIcons[service.category] || Sparkles;

                return (
                  <article
                    key={service._id}
                    className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="flex items-start justify-between">
                      <div className="rounded-2xl bg-violet-50 p-3 text-violet-700">
                        <Icon size={25} />
                      </div>
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        Available
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-bold">
                      {service.name || service.title || "Service"}
                    </h3>

                    <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
                      {service.description || "Professional service from Sahulat."}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <div>
                        <p className="text-xs text-slate-400">Starting from</p>
                        <p className="mt-1 text-xl font-extrabold text-violet-700">
                          Rs. {Number(service.price || 0).toLocaleString("en-PK")}
                        </p>
                      </div>

                      <Link
                        to={`/customer/book/${service._id}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-800"
                      >
                        Book <ArrowRight size={16} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="mt-16 border-t border-slate-200 py-7 text-center text-sm text-slate-400">
          Sahulat · Everyday services, made easier
        </footer>
      </main>
    </div>
  );
};

export default CustomerDashboard;
