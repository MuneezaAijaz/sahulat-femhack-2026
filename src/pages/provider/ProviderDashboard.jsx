
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  RefreshCw,
  MapPin,
  CalendarDays,
  CheckCircle2,
  Clock,
  LoaderCircle,
  LogOut,
  ArrowRight,
} from "lucide-react";
import api from "../../services/api";

const statusStyles = {
  Requested: "bg-amber-100 text-amber-700",
  Accepted: "bg-blue-100 text-blue-700",
  "On the way": "bg-indigo-100 text-indigo-700",
  "In Progress": "bg-violet-100 text-violet-700",
  Completed: "bg-emerald-100 text-emerald-700",
  Cancelled: "bg-red-100 text-red-700",
};

const nextStatus = {
  Accepted: "On the way",
  "On the way": "In Progress",
  "In Progress": "Completed",
};

export default function ProviderDashboard() {
  const [available, setAvailable] = useState([]);
  const [assigned, setAssigned] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [activeTab, setActiveTab] = useState("available");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [availableResponse, assignedResponse] = await Promise.all([
        api.get("/bookings/available"),
        api.get("/bookings/provider"),
      ]);

      setAvailable(availableResponse.data.bookings || []);
      setAssigned(assignedResponse.data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load provider bookings. Check your verification status."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const acceptBooking = async (bookingId) => {
    try {
      setBusyId(bookingId);
      setError("");
      setNotice("");

      await api.patch(`/bookings/${bookingId}/accept`);

      setNotice("Booking accepted successfully!");
      await fetchBookings();
      setActiveTab("assigned");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not accept this booking."
      );
    } finally {
      setBusyId("");
    }
  };

  const updateStatus = async (bookingId, status) => {
    try {
      setBusyId(bookingId);
      setError("");
      setNotice("");

      await api.patch(`/bookings/${bookingId}/status`, {
        status,
        note: `Provider updated status to ${status}`,
      });

      setNotice(`Booking updated to ${status}.`);
      await fetchBookings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update booking status."
      );
    } finally {
      setBusyId("");
    }
  };

  const logout = () => {
    localStorage.removeItem("sahulat_token");
    window.location.href = "/login";
  };

  const BookingCard = ({ booking, isAvailable = false }) => {
    const next = nextStatus[booking.status];

    return (
      <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              {booking.service?.serviceName || "Service booking"}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {booking.trackingNumber}
            </p>
          </div>

          <span className={`rounded-full px-3 py-1 text-xs font-bold ${
            statusStyles[booking.status] || "bg-slate-100 text-slate-700"
          }`}>
            {booking.status}
          </span>
        </div>

        <div className="mt-5 grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
          <div className="flex items-start gap-2">
            <MapPin size={17} className="mt-0.5 shrink-0 text-violet-600" />
            <div>
              <p className="font-semibold text-slate-800">{booking.area}</p>
              <p className="mt-1">{booking.address}</p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <CalendarDays size={17} className="mt-0.5 shrink-0 text-violet-600" />
            <p>{new Date(booking.scheduledFor).toLocaleString()}</p>
          </div>
        </div>

        {booking.customer && (
          <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">
            <p className="font-semibold text-slate-800">
              Customer: {booking.customer.fullName || "Customer"}
            </p>
            {booking.customer.email && (
              <p className="mt-1 text-slate-500">{booking.customer.email}</p>
            )}
          </div>
        )}

        {booking.notes && (
          <p className="mt-4 text-sm text-slate-500">
            <strong>Notes:</strong> {booking.notes}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs text-slate-400">Booking quote</p>
            <p className="text-xl font-extrabold text-violet-700">
              Rs. {Number(booking.quotedPrice || 0).toLocaleString("en-PK")}
            </p>
          </div>

          {isAvailable ? (
            <button
              onClick={() => acceptBooking(booking._id)}
              disabled={busyId === booking._id}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white hover:bg-violet-800 disabled:opacity-60"
            >
              {busyId === booking._id ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <CheckCircle2 size={17} />
              )}
              Accept job
            </button>
          ) : next ? (
            <button
              onClick={() => updateStatus(booking._id, next)}
              disabled={busyId === booking._id}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white hover:bg-violet-800 disabled:opacity-60"
            >
              {busyId === booking._id ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <ArrowRight size={17} />
              )}
              Mark {next}
            </button>
          ) : (
            <span className="text-sm font-semibold text-emerald-700">
              Job finished
            </span>
          )}
        </div>
      </article>
    );
  };

  const completedCount = assigned.filter(
    (booking) => booking.status === "Completed"
  ).length;

  const activeCount = assigned.filter(
    (booking) =>
      ["Accepted", "On the way", "In Progress"].includes(booking.status)
  ).length;

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-800">
      <header className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/provider" className="text-2xl font-extrabold text-violet-700">
            Sahulat<span className="text-slate-800">.</span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchBookings}
              className="rounded-xl bg-violet-50 p-3 text-violet-700 hover:bg-violet-100"
              title="Refresh bookings"
            >
              <RefreshCw size={18} />
            </button>

            <button
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold hover:bg-slate-200"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-9">
        <section className="rounded-3xl bg-gradient-to-br from-violet-700 to-indigo-600 p-7 text-white md:p-10">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white/15 p-3">
              <BriefcaseBusiness size={28} />
            </div>
            <div>
              <p className="text-sm text-violet-100">Provider workspace</p>
              <h1 className="text-3xl font-extrabold">Your jobs, organized.</h1>
            </div>
          </div>

          <p className="mt-4 max-w-xl text-sm leading-6 text-violet-100">
            Discover customer requests, accept jobs and keep customers updated as you complete their services.
          </p>
        </section>

        <section className="mt-7 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Available requests</p>
            <p className="mt-2 text-3xl font-extrabold text-violet-700">
              {available.length}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Active jobs</p>
            <p className="mt-2 text-3xl font-extrabold text-blue-600">
              {activeCount}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Completed jobs</p>
            <p className="mt-2 text-3xl font-extrabold text-emerald-600">
              {completedCount}
            </p>
          </div>
        </section>

        {error && (
          <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {notice && (
          <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
            {notice}
          </div>
        )}

        <section className="mt-9">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-violet-600">WORKSPACE</p>
              <h2 className="mt-1 text-2xl font-extrabold">Manage your jobs</h2>
            </div>

            <div className="flex gap-2 rounded-xl bg-white p-1">
              <button
                onClick={() => setActiveTab("available")}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                  activeTab === "available"
                    ? "bg-violet-700 text-white"
                    : "text-slate-600"
                }`}
              >
                Available ({available.length})
              </button>

              <button
                onClick={() => setActiveTab("assigned")}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                  activeTab === "assigned"
                    ? "bg-violet-700 text-white"
                    : "text-slate-600"
                }`}
              >
                My jobs ({assigned.length})
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center gap-3 py-16 text-slate-500">
              <LoaderCircle className="animate-spin" />
              Loading jobs...
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {activeTab === "available" ? (
                available.length ? (
                  available.map((booking) => (
                    <BookingCard key={booking._id} booking={booking} isAvailable />
                  ))
                ) : (
                  <div className="rounded-2xl bg-white p-10 text-center">
                    <Clock className="mx-auto text-slate-300" size={36} />
                    <h3 className="mt-4 font-bold">No available requests</h3>
                    <p className="mt-2 text-sm text-slate-500">
                      New customer requests will appear here.
                    </p>
                  </div>
                )
              ) : assigned.length ? (
                assigned.map((booking) => (
                  <BookingCard key={booking._id} booking={booking} />
                ))
              ) : (
                <div className="rounded-2xl bg-white p-10 text-center">
                  <BriefcaseBusiness className="mx-auto text-slate-300" size={36} />
                  <h3 className="mt-4 font-bold">No assigned jobs yet</h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Accept an available request to get started.
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
