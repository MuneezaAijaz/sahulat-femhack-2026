import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    role: "Customer"
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await register(form);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-5">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-3xl font-bold text-slate-900">Create account</h1>
        <p className="mt-2 text-slate-500">Join Sahulat today.</p>

        {error && <p className="mt-4 text-red-600">{error}</p>}

        {[
          ["fullName", "Full name"],
          ["email", "Email address"],
          ["phone", "Phone number"],
          ["password", "Password"]
        ].map(([key, label]) => (
          <input
            key={key}
            className="mt-4 w-full rounded-xl border p-3"
            type={key === "password" ? "password" : key === "email" ? "email" : "text"}
            placeholder={label}
            required
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          />
        ))}

        <select
          className="mt-4 w-full rounded-xl border p-3"
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        >
          <option value="Customer">Customer</option>
          <option value="Provider">Provider</option>
        </select>

        <button disabled={loading} className="mt-6 w-full rounded-xl bg-indigo-600 p-3 font-semibold text-white">
          {loading ? "Creating account..." : "Create account"}
        </button>

        <p className="mt-5 text-center text-sm text-slate-600">
          Already registered? <Link className="font-semibold text-indigo-600" to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}