import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import { useAppContext } from "../context/AppContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { language } = useAppContext();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const labels = {
    en: {
      badge: "Account Access",
      title: "Login",
      subtitle:
        "Sign in to access your account, favorites, and continue shopping seamlessly.",
      email: "Email",
      password: "Password",
      emailPlaceholder: "Enter your email",
      passwordPlaceholder: "Enter your password",
      submit: "Login",
      noAccount: "Don't have an account?",
      signup: "Sign Up",
      required: "Please fill in all fields.",
      invalid: "Invalid email or password.",
      generic: "Something went wrong. Please try again.",
    },
    tr: {
      badge: "Hesap Girişi",
      title: "Giriş Yap",
      subtitle:
        "Hesabına giriş yap, favorilerine eriş ve alışverişine sorunsuz devam et.",
      email: "E-posta",
      password: "Şifre",
      emailPlaceholder: "E-postanı gir",
      passwordPlaceholder: "Şifreni gir",
      submit: "Giriş Yap",
      noAccount: "Hesabın yok mu?",
      signup: "Kayıt Ol",
      required: "Lütfen tüm alanları doldur.",
      invalid: "E-posta veya şifre hatalı.",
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
    e.stopPropagation();
    setError("");

    const email = form.email.trim();
    const password = form.password;

    if (!email || !password) {
      setError(ui.required);
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("http://127.0.0.1:5001/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || ui.invalid);
        return;
      }

      localStorage.setItem("user", JSON.stringify(data));
      window.dispatchEvent(new Event("userUpdated"));
      window.dispatchEvent(new Event("cartUpdated"));

      navigate(location.state?.fromCheckout ? "/checkout" : "/men");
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

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
                noValidate
                autoComplete="off"
              >
                <input
                  type="text"
                  name="fake-username"
                  autoComplete="username"
                  className="hidden"
                  tabIndex={-1}
                />
                <input
                  type="password"
                  name="fake-password"
                  autoComplete="current-password"
                  className="hidden"
                  tabIndex={-1}
                />

                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                    {ui.email}
                  </label>
                  <input
                    type="text"
                    inputMode="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder={ui.emailPlaceholder}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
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
                {ui.noAccount}{" "}
                <Link
                  to="/signup"
                  className="font-medium text-black underline underline-offset-4 dark:text-white"
                >
                  {ui.signup}
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
