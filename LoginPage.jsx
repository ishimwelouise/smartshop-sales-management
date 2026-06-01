import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function LoginPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const validate = () => {
    const errors = {};
    if (!form.username.trim()) errors.username = "Username is required.";
    else if (form.username.trim().length < 3) {
      errors.username = "Username must be at least 3 characters.";
    }
    if (!form.password) errors.password = "Password is required.";
    else if (form.password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!validate()) return;
    try {
      if (mode === "register") {
        await api.post("/auth/register", form);
        setMode("login");
        setMessage("Registration successful. Please login.");
        setForm({ username: "", password: "" });
        return;
      }

      const { data } = await api.post("/auth/login", form);
      localStorage.setItem("smartshop_user", JSON.stringify(data.user));
      localStorage.setItem("smartshop_token", data.token);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-50 px-4 py-8">
      <form
        onSubmit={submit}
        className="w-full max-w-md border border-brand-100 bg-white p-6 text-brand-900 shadow-sm md:p-8"
      >
        <h1 className="border-l-4 border-accent-500 pl-3 text-2xl font-bold">
          {mode === "login" ? "Student Project Login" : "Student Project Register"}
        </h1>
        {/* <p className="mt-1 text-sm text-gray-600">
          SmartShop LTD Sales System ({mode === "login" ? "Sign In" : "Create Account"})
        </p> */}
        <div className="mt-4 space-y-3">
          <input
            className="w-full border border-brand-100 p-2.5"
            placeholder="Username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
          {fieldErrors.username && (
            <p className="text-sm text-red-600">{fieldErrors.username}</p>
          )}
          <input
            className="w-full border border-brand-100 p-2.5"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          {fieldErrors.password && (
            <p className="text-sm text-red-600">{fieldErrors.password}</p>
          )}
        </div>
        {message && <p className="mt-3 text-sm text-green-700">{message}</p>}
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          className="mt-5 w-full border border-brand-800 bg-brand-800 px-4 py-2.5 font-semibold text-white"
        >
          {mode === "login" ? "Sign In" : "Create Account"}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
            setMessage("");
          }}
          className="mt-3 w-full border border-brand-800 px-4 py-2.5 font-semibold text-brand-800"
        >
          {mode === "login"
            ? "Need an account? Register"
            : "Already have an account? Login"}
        </button>
      </form>
    </div>
  );
}

export default LoginPage;
