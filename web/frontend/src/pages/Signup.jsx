import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import { useAppContext } from "../context/AppContext";

export default function Signup() {
  const navigate = useNavigate();
  const { language } = useAppContext();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const labels = {
    en: {
      badge: "Create Account",
      title: "Sign Up",
      subtitle:
        "Create your account to save favorites, manage your profile, and continue shopping.",
      name: "Full Name",
      email: "Email",
      password: "Password",
      confirmPassword: "Confirm Password",
      namePlaceholder: "Enter your full name",
      emailPlaceholder: "Enter your email",
      passwordPlaceholder: "Create a password",
      confirmPasswordPlaceholder: "Repeat your password",
      submit: "Create Account",
      haveAccount: "Already have an account?",
      login: "Login",
      required: "Please fill in all fields.",
      mismatch: "Passwords do not match.",
      shortPassword: "Password must be at least 6 characters.",
      exists: "This email is already registered.",
      generic: "Something went wrong. Please try again.",
    },
    tr: {
      badge: "Hesap Oluştur",
      title: "Kayıt Ol",
      subtitle:
        "Favorilerini kaydetmek, profilini yönetmek ve alışverişine devam etmek için hesap oluştur.",
      name: "Ad Soyad",
      email: "E-posta",
      password: "Şifre",
      confirmPassword: "Şifre Tekrar",
      namePlaceholder: "Ad soyadını gir",
      emailPlaceholder: "E-postanı gir",
      passwordPlaceholder: "Bir şifre oluştur",
      confirmPasswordPlaceholder: "Şifreni tekrar gir",
      submit: "Hesap Oluştur",
      haveAccount: "Zaten hesabın var mı?",
      login: "Giriş Yap",
      required: "Lütfen tüm alanları doldur.",
      mismatch: "Şifreler eşleşmiyor.",
      shortPassword: "Şifre en az 6 karakter olmalı.",
      exists: "Bu e-posta zaten kayıtlı.",
      generic: "Bir hata oluştu. Lütfen tekrar dene.",
    },
  };

  const ui = labels[language] || labels.en;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password.trim() ||
      !form.confirmPassword.trim()
    ) {
      setError(ui.required);
      return;
    }

    if (form.password.length < 6) {
      setError(ui.shortPassword);
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError(ui.mismatch);
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("http://127.0.0.1:5001/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || ui.exists);
        return;
      }

      localStorage.setItem("user", JSON.stringify(data));
      window.dispatchEvent(new Event("userUpdated"));
      window.dispatchEvent(new Event("cartUpdated"));

      navigate("/men");
    } catch {
      setError(ui.generic);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-[#f8f6f2] text-neutral-950 dark:bg-[#0b0b0c] dark:text-white">
        <div className="mx-auto max-w-7xl px-4 pt-3 pb-10 sm:px-6 lg:px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="mx-auto max-w-2xl"
          >
            <div className="rounded-[34px] border border-black/8 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.96)_0%,rgba(248,246,242,0.98)_46%,rgba(240,236,229,0.92)_100%)] px-5 py-6 shadow-[0_20px_55px_rgba(0,0,0,0.035)] dark:border-white/10 dark:bg-[radial-gradient(circle_at_top_left,rgba(24,24,26,1)_0%,rgba(15,15,17,1)_50%,rgba(11,11,12,1)_100%)] sm:px-7 sm:py-8 lg:px-10 lg:py-10">
              <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-[11px] uppercase tracking-[0.28em] text-neutral-700 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
                <span className="h-2 w-2 rounded-full bg-black dark:bg-white" />
                {ui.badge}
              </div>

              <div className="mb-8">
                <h1 className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
                  {ui.title}
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-7 text-neutral-600 dark:text-neutral-300 sm:text-base">
                  {ui.subtitle}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                    {ui.name}
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder={ui.namePlaceholder}
                    autoComplete="name"
                    className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-black/25 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:focus:border-white/25"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                    {ui.email}
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder={ui.emailPlaceholder}
                    autoComplete="email"
                    className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-black/25 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:focus:border-white/25"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                    {ui.password}
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder={ui.passwordPlaceholder}
                    autoComplete="new-password"
                    className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-black/25 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:focus:border-white/25"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                    {ui.confirmPassword}
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder={ui.confirmPasswordPlaceholder}
                    autoComplete="new-password"
                    className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-black/25 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:focus:border-white/25"
                  />
                </div>

                {error && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-black px-5 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-black"
                >
                  {loading ? "..." : ui.submit}
                </button>
              </form>

              <div className="mt-6 text-sm text-neutral-600 dark:text-neutral-300">
                {ui.haveAccount}{" "}
                <Link
                  to="/login"
                  className="font-medium text-black underline underline-offset-4 dark:text-white"
                >
                  {ui.login}
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
