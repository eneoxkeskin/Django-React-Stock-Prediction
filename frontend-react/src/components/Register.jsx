// src/components/Register.jsx
import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegistration = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const userData = {
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password,
    };

    try {
      setLoading(true);

      const { data } = await axios.post(
        "http://127.0.0.1:8000/api/v1/register/",
        userData,
        { headers: { "Content-Type": "application/json" } }
      );

  
      const okMsg =
        data?.message ||
        data?.detail ||
        "Registration successful. Redirecting to Login…";
      setSuccess(okMsg);

      setForm({ username: "", email: "", password: "" });
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      const server =
        err?.response?.data ||
        err?.response?.data?.errors ||
        err?.response?.data?.detail ||
        err?.response?.data?.message;

      let msg = "Registration failed. Please check your info.";
      if (typeof server === "string") msg = server;
      if (server && typeof server === "object") {
        const firstKey = Object.keys(server)[0];
        const firstVal = Array.isArray(server[firstKey])
          ? server[firstKey][0]
          : server[firstKey];
        msg = String(firstVal || msg);
      }

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-160px)] bg-gray-900 flex items-center justify-center px-4">
      <section className="w-full max-w-md bg-gray-800/90 p-8 rounded-2xl shadow-lg">
        <h2 className="text-2xl font-bold text-white text-center">Create account</h2>

        <form onSubmit={handleRegistration} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              value={form.username}
              onChange={handleChange}
              className="w-full rounded-lg bg-gray-900 border border-gray-700 px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="johndoe"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={form.email}
              onChange={handleChange}
              className="w-full rounded-lg bg-gray-900 border border-gray-700 px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={handleChange}
              className="w-full rounded-lg bg-gray-900 border border-gray-700 px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="text-sm text-red-400 bg-red-900/30 border border-red-800 rounded-md px-3 py-2">
              {error}
            </p>
          )}
          {success && (
            <p className="text-sm text-emerald-300 bg-emerald-900/30 border border-emerald-800 rounded-md px-3 py-2">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-cyan-500 hover:bg-cyan-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium py-2.5 transition"
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="mt-4 text-sm text-gray-400 text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-cyan-400 hover:text-cyan-300">
            Login
          </Link>
        </p>
      </section>
    </main>
  );
}
