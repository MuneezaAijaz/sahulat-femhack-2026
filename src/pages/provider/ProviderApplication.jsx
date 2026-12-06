
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, BriefcaseBusiness, MapPin, CheckCircle2, X, Loader2 } from "lucide-react";
import api from "../../services/api";

const KARACHI_AREAS = [
  "Gulshan-e-Iqbal",
  "Gulistan-e-Johar",
  "North Nazimabad",
  "Federal B Area",
  "Nazimabad",
  "Clifton",
  "DHA",
  "PECHS",
  "Bahadurabad",
  "Saddar",
  "Malir",
  "Korangi",
  "Landhi",
  "Surjani Town",
  "North Karachi",
  "Scheme 33"
];

export default function ProviderApplication() {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedAreas, setSelectedAreas] = useState([]);
  const [experience, setExperience] = useState("0");
  const [documents, setDocuments] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await api.get("/services");

        const data =
          response.data.services ||
          response.data.data ||
          response.data;

        setServices(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load services."
        );
      } finally {
        setLoadingServices(false);
      }
    };

    fetchServices();
  }, []);

  const toggleService = (serviceId) => {
    setSelectedServices((previous) =>
      previous.includes(serviceId)
        ? previous.filter((id) => id !== serviceId)
        : [...previous, serviceId]
    );
  };

  const toggleArea = (area) => {
    setSelectedAreas((previous) =>
      previous.includes(area)
        ? previous.filter((item) => item !== area)
        : [...previous, area]
    );
  };

  const handleDocumentChange = (event) => {
    const selected = Array.from(event.target.files || []);

    if (selected.length > 3) {
      setError("You can upload a maximum of 3 documents.");
      event.target.value = "";
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png"
    ];

    const invalidFile = selected.find(
      (file) => !allowedTypes.includes(file.type)
    );

    if (invalidFile) {
      setError("Only PDF, JPG and PNG documents are allowed.");
      event.target.value = "";
      return;
    }

    const oversizedFile = selected.find(
      (file) => file.size > 5 * 1024 * 1024
    );

    if (oversizedFile) {
      setError("Each document must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setError("");
    setDocuments(selected);
  };

  const removeDocument = (index) => {
    setDocuments((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (selectedServices.length === 0) {
      setError("Please select at least one service.");
      return;
    }

    if (selectedAreas.length === 0) {
      setError("Please select at least one service area.");
      return;
    }

    if (documents.length === 0) {
      setError("Please upload at least one verification document.");
      return;
    }

    const formData = new FormData();

    formData.append("services", JSON.stringify(selectedServices));
    formData.append("areasServed", JSON.stringify(selectedAreas));
    formData.append("experience", experience);

    documents.forEach((file) => {
      formData.append("documents", file);
    });

    try {
      setSubmitting(true);

      await api.post("/providers/apply", formData);

      setSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Application submission failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-5">
        <div className="bg-white w-full max-w-lg rounded-3xl shadow-sm border border-slate-100 p-8 text-center">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center mb-5">
            <CheckCircle2 size={34} />
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Application submitted!
          </h1>

          <p className="text-slate-500 mt-3 leading-7">
            Your provider application has been submitted successfully.
            Your account is now registered as a provider, and your
            application is waiting for admin verification.
          </p>

          <div className="mt-6 p-4 rounded-xl bg-amber-50 text-amber-800 text-sm">
            <strong>Status: Pending Review</strong>
            <p className="mt-1">
              You will be able to access provider jobs after approval.
            </p>
          </div>

          <button
            onClick={() => window.location.assign("/")}
            className="w-full mt-6 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold py-3 transition"
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">

        <div className="mb-8">
          <button
            onClick={() => navigate("/customer")}
            className="text-sm text-purple-700 font-medium mb-5"
          >
            ← Back to Explore
          </button>

          <p className="text-sm font-semibold text-purple-700 uppercase tracking-wider">
            Join Sahulat
          </p>

          <h1 className="text-3xl font-bold text-slate-900 mt-2">
            Become a Service Provider
          </h1>

          <p className="text-slate-500 mt-2">
            Tell us about your services and the areas you cover.
            Our team will review your application.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-8 space-y-8"
        >

          {/* Services */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <BriefcaseBusiness className="text-purple-700" size={20} />
              <h2 className="text-lg font-bold text-slate-900">
                Services you provide
              </h2>
            </div>

            <p className="text-sm text-slate-500 mb-4">
              Select all services you are qualified to provide.
            </p>

            {loadingServices ? (
              <p className="text-sm text-slate-500">
                Loading services...
              </p>
            ) : services.length === 0 ? (
              <p className="text-sm text-red-500">
                No services found. Please check your service database.
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {services.map((service) => (
                  <label
                    key={service._id}
                    className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition ${
                      selectedServices.includes(service._id)
                        ? "border-purple-500 bg-purple-50"
                        : "border-slate-200 hover:border-purple-300"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedServices.includes(service._id)}
                      onChange={() => toggleService(service._id)}
                      className="accent-purple-700 w-4 h-4"
                    />

                    <span>
                      <span className="block text-sm font-semibold text-slate-800">
                        {service.serviceName}
                      </span>
                      <span className="block text-xs text-slate-500 mt-1">
                        {service.category}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </section>

          <hr className="border-slate-100" />

          {/* Areas */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="text-purple-700" size={20} />
              <h2 className="text-lg font-bold text-slate-900">
                Areas you serve
              </h2>
            </div>

            <p className="text-sm text-slate-500 mb-4">
              Select every area where you can provide services.
            </p>

            <div className="flex flex-wrap gap-2">
              {KARACHI_AREAS.map((area) => {
                const selected = selectedAreas.includes(area);

                return (
                  <button
                    type="button"
                    key={area}
                    onClick={() => toggleArea(area)}
                    className={`px-4 py-2 rounded-full text-sm border transition ${
                      selected
                        ? "bg-purple-700 text-white border-purple-700"
                        : "bg-white text-slate-600 border-slate-200 hover:border-purple-400"
                    }`}
                  >
                    {area}
                  </button>
                );
              })}
            </div>

            {selectedAreas.length > 0 && (
              <p className="text-xs text-purple-700 mt-3">
                {selectedAreas.length} area(s) selected
              </p>
            )}
          </section>

          <hr className="border-slate-100" />

          {/* Experience */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              Experience
            </h2>

            <p className="text-sm text-slate-500 mb-4">
              How many years of relevant experience do you have?
            </p>

            <input
              type="number"
              min="0"
              max="60"
              value={experience}
              onChange={(event) => setExperience(event.target.value)}
              className="w-full sm:w-48 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-200 focus:border-purple-500"
            />
          </section>

          <hr className="border-slate-100" />

          {/* Documents */}
          <section>
            <div className="flex items-center gap-2 mb-2">
              <Upload className="text-purple-700" size={20} />
              <h2 className="text-lg font-bold text-slate-900">
                Verification documents
              </h2>
            </div>

            <p className="text-sm text-slate-500 mb-4">
              Upload documents required for provider verification.
              Accepted formats: PDF, JPG and PNG. Maximum 5 MB each.
            </p>

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-purple-200 bg-purple-50/50 rounded-2xl p-8 cursor-pointer hover:bg-purple-50 transition">
              <Upload size={28} className="text-purple-700 mb-3" />

              <span className="font-semibold text-slate-800">
                Choose documents
              </span>

              <span className="text-xs text-slate-500 mt-1">
                Upload up to 3 files
              </span>

              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                multiple
                onChange={handleDocumentChange}
                className="hidden"
              />
            </label>

            {documents.length > 0 && (
              <div className="mt-4 space-y-2">
                {documents.map((file, index) => (
                  <div
                    key={`${file.name}-${index}`}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeDocument(index)}
                      className="text-slate-400 hover:text-red-500"
                      aria-label={`Remove ${file.name}`}
                    >
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || loadingServices}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-60 text-white font-semibold py-4 transition"
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Submitting application...
              </>
            ) : (
              "Submit Provider Application"
            )}
          </button>

          <p className="text-xs text-center text-slate-400">
            Your application will be reviewed by the Sahulat admin team.
          </p>

        </form>
      </div>
    </div>
  );
}
