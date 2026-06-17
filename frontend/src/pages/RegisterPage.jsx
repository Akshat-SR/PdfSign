import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import { apiRequest } from "../lib/api";
import { useAuth } from "../context/AuthContext";

function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await apiRequest("/api/auth/register", {
        method: "POST",
        body: form,
      });
      login(response);
      navigate("/app", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Register"
      subtitle="Create a PdfSign account to upload documents, place signatures, and send public signing links."
      asideLink={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-sky-300 hover:text-sky-200">
            Login here
          </Link>
        </>
      }>
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Full name">
          <input
            required
            value={form.name}
            onChange={event =>
              setForm(current => ({ ...current, name: event.target.value }))
            }
            className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-sky-400/60"
            placeholder="Name"
          />
        </FormField>
        <FormField label="Email">
          <input
            required
            type="email"
            value={form.email}
            onChange={event =>
              setForm(current => ({ ...current, email: event.target.value }))
            }
            className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-sky-400/60"
            placeholder="Email"
          />
        </FormField>
        <FormField label="Password" hint="Use at least 8 characters.">
          <input
            required
            type="password"
            value={form.password}
            onChange={event =>
              setForm(current => ({ ...current, password: event.target.value }))
            }
            className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-sky-400/60"
            placeholder="Password"
          />
        </FormField>
        {error ? (
          <div className="rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        ) : null}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-white px-4 py-3 font-medium text-slate-950 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400">
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}

export default RegisterPage;
