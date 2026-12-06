
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  LoaderCircle,
  Sparkles,
} from "lucide-react";

import api from "../../services/api";

export default function BookingForm() {
  const { serviceId } = useParams();
  const navigate = useNavigate();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    area: "",
    address: "",
    scheduledFor: "",
    notes: "",
  });

  // Load selected service
  useEffect(() => {
    const fetchService = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/services");

        const services =
          response.data.services ||
          response.data.data ||
          response.data;

        if (!Array.isArray(services)) {
          throw new Error("Unexpected services response from server.");
        }

        const selectedService = services.find(
          (item) => item._id === serviceId
        );

        if (!selectedService) {
          setError("Service not found or no longer available.");
          return;
        }

        setService(selectedService);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to load this service."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [serviceId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Local datetime value for the minimum selectable date
  const getMinimumDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());

    return now.toISOString().slice(0, 16);
  };

  // Submit booking
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!service) {
      setError("Please select a valid service.");
      return;
    }

    if (
      !form.area.trim() ||
      !form.address.trim() ||
      !form.scheduledFor
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const selectedDate = new Date(form.scheduledFor);

    if (
      Number.isNaN(selectedDate.getTime()) ||
      selectedDate <= new Date()
    ) {
      setError("Please select a future date and time.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post("/bookings", {
        serviceId,
        area: form.area.trim(),
        address: form.address.trim(),
        scheduledFor: selectedDate.toISOString(),
        notes: form.notes.trim(),
      });

      navigate("/customer/bookings", {
        state: {
          success: true,
          booking: response.data.booking,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Booking could not be submitted. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 bg-[#f7f8fc] text-slate-600">
        <LoaderCircle className="animate-spin" />
        Loading service...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-2xl">

        <Link
          to="/customer"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-violet-700 transition hover:text-violet-900"
        >
          <ArrowLeft size={18} />
          Back to services
        </Link>

        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-9">

          <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-violet-600">
            <Sparkles size={17} />
            Sahulat booking
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Book your service
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Provide your details to request a service from a local professional.
          </p>

          {service && (
            <div className="mt-7 rounded-2xl border border-violet-100 bg-violet-50 p-5">

              <p className="text-sm font-medium text-violet-600">
                Selected service
              </p>

              <h2 className="mt-2 text-xl font-bold text-slate-900">
                {service.serviceName}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {service.category}
              </p>

              <div className="mt-4 border-t border-violet-100 pt-4">
                <p className="text-xs text-violet-600">
                  Estimated price range
                </p>

                <p className="mt-1 text-2xl font-extrabold text-violet-700">
                  Rs. {Number(service.minPrice).toLocaleString("en-PK")}
                  {" - "}
                  Rs. {Number(service.maxPrice).toLocaleString("en-PK")}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Your initial booking quote will use the starting price.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-6 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">

            <div>
              <label
                htmlFor="area"
                className="mb-2 block text-sm font-semibold text-slate-800"
              >
                Your area *
              </label>

              <input
                id="area"
                name="area"
                type="text"
                value={form.area}
                onChange={handleChange}
                placeholder="e.g. Gulshan-e-Iqbal"
                required
                maxLength={100}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
              />
            </div>

            <div>
              <label
                htmlFor="address"
                className="mb-2 block text-sm font-semibold text-slate-800"
              >
                Complete service address *
              </label>

              <div className="relative">
                <MapPin
                  size={19}
                  className="absolute left-4 top-4 text-slate-400"
                />

                <textarea
                  id="address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="House number, street, building and nearby landmark"
                  required
                  maxLength={500}
                  rows={3}
                  className="w-full resize-y rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="scheduledFor"
                className="mb-2 block text-sm font-semibold text-slate-800"
              >
                Preferred date and time *
              </label>

              <div className="relative">
                <CalendarDays
                  size={19}
                  className="absolute left-4 top-4 text-slate-400"
                />

                <input
                  id="scheduledFor"
                  name="scheduledFor"
                  type="datetime-local"
                  value={form.scheduledFor}
                  onChange={handleChange}
                  min={getMinimumDateTime()}
                  required
                  className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="notes"
                className="mb-2 block text-sm font-semibold text-slate-800"
              >
                Additional notes
                <span className="ml-2 font-normal text-slate-400">
                  (Optional)
                </span>
              </label>

              <textarea
                id="notes"
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Share any additional information..."
                rows={3}
                maxLength={1000}
                className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !service}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 py-4 font-bold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Submitting booking...
                </>
              ) : (
                "Confirm booking"
              )}
            </button>

            <p className="text-center text-xs leading-5 text-slate-400">
              Your request will be sent to the Sahulat service marketplace.
            </p>

          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Sahulat · Everyday services, made easier
        </p>

      </div>
    </div>
  );
}
