
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import api from "../../services/api";

const statusStyles = {
  Requested: "bg-amber-100 text-amber-700",
  Accepted: "bg-blue-100 text-blue-700",
  "On the way": "bg-indigo-100 text-indigo-700",
  "In Progress": "bg-violet-100 text-violet-700",
  Completed: "bg-emerald-100 text-emerald-700",
  Cancelled: "bg-red-100 text-red-700",
};

export default function MyBookings() {
  const location = useLocation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await api.get("/bookings/my");
        setBookings(response.data.bookings || response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load bookings.");
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  return (
    <div className="min-h-screen bg-[#f7f8fc] px-5 py-10">
      <div className="mx-auto max-w-5xl">
        <Link to="/customer" className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700">
          <ArrowLeft size={18} /> Explore services
        </Link>

        <h1 className="mt-6 text-3xl font-extrabold">My bookings</h1>
        <p className="mt-2 text-slate-500">Track your service requests and their progress.</p>

        {location.state?.success && (
          <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-emerald-800">
            Your booking request was submitted successfully!
            {location.state.booking?.trackingNumber && (
              <p className="mt-1 font-bold">
                Tracking number: {location.state.booking.trackingNumber}
              </p>
            )}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center gap-3 py-16 text-slate-500">
            <LoaderCircle className="animate-spin" /> Loading bookings...
          </div>
        ) : error ? (
          <div className="mt-8 rounded-xl bg-red-50 p-5 text-red-700">{error}</div>
        ) : bookings.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white p-12 text-center">
            <h2 className="text-xl font-bold">No bookings yet</h2>
            <p className="mt-2 text-slate-500">Your service requests will appear here.</p>
            <Link to="/customer" className="mt-5 inline-block rounded-xl bg-violet-700 px-5 py-3 font-semibold text-white">
              Browse services
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {bookings.map((booking) => (
              <article key={booking._id} className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold">
                      {booking.service?.name || booking.service?.title || "Service booking"}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {booking.trackingNumber}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyles[booking.status] || "bg-slate-100 text-slate-700"}`}>
                    {booking.status}
                  </span>
                </div>

                <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                  <p><strong>Area:</strong> {booking.area}</p>
                  <p><strong>Price:</strong> Rs. {Number(booking.quotedPrice || 0).toLocaleString("en-PK")}</p>
                  <p><strong>Scheduled:</strong> {new Date(booking.scheduledFor).toLocaleString()}</p>
                  <p><strong>Address:</strong> {booking.address}</p>
                </div>

                {Array.isArray(booking.statusHistory) && (
                  <div className="mt-5 border-t pt-4">
                    <p className="mb-3 text-sm font-bold">Booking history</p>
                    <div className="space-y-2">
                      {booking.statusHistory.map((item, index) => (
                        <div key={index} className="flex flex-wrap justify-between gap-2 text-sm">
                          <span className="font-medium">{item.status}</span>
                          <span className="text-slate-400">
                            {new Date(item.changedAt).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
