import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  UserRound,
  Mail,
  MapPin,
  LogOut,
  ShieldCheck,
  PencilLine,
  BadgeCheck,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";
import Layout from "../components/Layout";

export default function Profile() {
  const navigate = useNavigate();

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  const savedAddresses = useMemo(() => {
    try {
      const all = JSON.parse(localStorage.getItem("savedAddresses") || "[]");
      if (!user?.id) return [];
      return all.filter((item) => item.userId === user.id);
    } catch {
      return [];
    }
  }, [user?.id]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("userUpdated"));
    navigate("/login");
  };

  if (!user) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#f7f4ee] text-neutral-950 dark:bg-[#0b0b0c] dark:text-white">
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="rounded-[34px] border border-black/8 bg-white/92 p-8 text-center shadow-[0_24px_70px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/92 sm:p-10"
            >
              <h1 className="text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                You are not signed in.
              </h1>

              <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-neutral-600 dark:text-neutral-300 sm:text-base">
                Sign in to access your profile, saved addresses, and account
                details.
              </p>

              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="inline-flex h-12 min-w-[160px] items-center justify-center rounded-2xl bg-black px-6 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
                >
                  Login
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/signup")}
                  className="inline-flex h-12 min-w-[160px] items-center justify-center rounded-2xl border border-black/10 bg-white px-6 text-sm font-medium text-neutral-900 transition hover:bg-black/5 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:hover:bg-white/5"
                >
                  Create Account
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </Layout>
    );
  }

  const formatAddress = (address) => {
    if (!address) return "No saved address yet.";

    return [
      address.addressTitle,
      address.neighborhood,
      address.street,
      address.buildingNo ? `No: ${address.buildingNo}` : "",
      address.apartmentNo ? `Apt: ${address.apartmentNo}` : "",
      address.district,
      address.state,
      address.postalCode,
      address.country,
    ]
      .filter(Boolean)
      .join(", ");
  };

  return (
    <Layout>
      <div className="min-h-screen bg-[#f7f4ee] text-neutral-950 dark:bg-[#0b0b0c] dark:text-white">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-4 sm:px-6 lg:px-8">
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="mb-6"
          >
            <div className="overflow-hidden rounded-[34px] border border-black/8 bg-[linear-gradient(135deg,rgba(255,255,255,0.98)_0%,rgba(245,242,236,0.98)_45%,rgba(238,233,225,0.98)_100%)] shadow-[0_25px_70px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[linear-gradient(135deg,rgba(20,20,22,1)_0%,rgba(13,13,15,1)_55%,rgba(10,10,11,1)_100%)]">
              <div className="grid grid-cols-1 gap-8 px-5 py-7 sm:px-7 sm:py-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:px-10 lg:py-10">
                <div>
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/75 px-4 py-2 text-[11px] uppercase tracking-[0.28em] text-neutral-700 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
                    <UserRound className="h-4 w-4" />
                    My Account
                  </div>

                  <h1 className="max-w-4xl text-[2.2rem] font-semibold leading-[0.95] tracking-[-0.06em] sm:text-[3.2rem] lg:text-[4.5rem]">
                    Personal Information
                  </h1>
                </div>

                <div className="lg:pb-2">
                  <p className="max-w-xl text-sm leading-7 text-neutral-600 dark:text-neutral-300 sm:text-base">
                    Manage your personal details, saved addresses, and account
                    access from one place.
                  </p>
                </div>
              </div>
            </div>
          </motion.section>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[0.92fr_1.08fr]">
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.05 }}
                className="rounded-[30px] border border-black/8 bg-white/92 p-5 shadow-[0_16px_42px_rgba(0,0,0,0.045)] dark:border-white/10 dark:bg-[#111214]/92 sm:p-6"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-black/10 bg-[linear-gradient(180deg,#ffffff_0%,#f6f4ef_100%)] text-neutral-900 shadow-[0_8px_24px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#18191b] dark:text-white">
                    <UserRound className="h-9 w-9" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-[1.85rem] font-semibold tracking-[-0.04em] leading-none">
                        {user?.name || "User"}
                      </h2>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    </div>

                    <p className="mt-2 break-all text-sm text-neutral-500 dark:text-neutral-400">
                      {user?.email || "-"}
                    </p>

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-black/10 bg-white px-5 text-sm font-medium text-neutral-900 transition hover:bg-black/5 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:hover:bg-white/5"
                      >
                        <PencilLine className="h-4 w-4" />
                        Edit Profile
                      </button>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-black px-5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
                      >
                        <LogOut className="h-4 w-4" />
                        Log Out
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.08 }}
                className="rounded-[30px] border border-black/8 bg-white/92 p-5 shadow-[0_16px_42px_rgba(0,0,0,0.045)] dark:border-white/10 dark:bg-[#111214]/92 sm:p-6"
              >
                <div className="mb-5 flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>

                  <div>
                    <h3 className="text-[1.4rem] font-semibold tracking-[-0.03em]">
                      Account Status
                    </h3>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">
                      Your account is active and ready to use.
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden rounded-[24px] border border-black/8 bg-[linear-gradient(180deg,#ffffff_0%,#fbfaf8_100%)] dark:border-white/10 dark:bg-[#18191b]">
                  <div className="flex items-center justify-between gap-4 px-4 py-4">
                    <span className="text-sm text-neutral-500 dark:text-neutral-400">
                      Membership
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full bg-neutral-100 px-3 py-1 text-sm font-medium text-neutral-900 dark:bg-white/10 dark:text-white">
                      Active
                    </span>
                  </div>

                  <div className="h-px bg-black/8 dark:bg-white/10" />

                  <div className="flex items-center justify-between gap-4 px-4 py-4">
                    <span className="text-sm text-neutral-500 dark:text-neutral-400">
                      Email
                    </span>
                    <span className="max-w-[60%] truncate text-right text-sm font-medium sm:max-w-none">
                      {user?.email || "-"}
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.1 }}
                className="rounded-[30px] border border-black/8 bg-white/92 p-5 shadow-[0_16px_42px_rgba(0,0,0,0.045)] dark:border-white/10 dark:bg-[#111214]/92 sm:p-6"
              >
                <div className="mb-5 flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                    <UserRound className="h-5 w-5" />
                  </div>

                  <div>
                    <h3 className="text-[1.4rem] font-semibold tracking-[-0.03em]">
                      Personal Details
                    </h3>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">
                      Your basic account information.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-[24px] border border-black/8 bg-[linear-gradient(180deg,#ffffff_0%,#fbfaf8_100%)] px-4 py-4 dark:border-white/10 dark:bg-[#18191b]">
                    <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                      <UserRound className="h-4 w-4" />
                      <span className="text-[11px] uppercase tracking-[0.22em]">
                        Full Name
                      </span>
                    </div>

                    <p className="mt-4 text-lg font-semibold tracking-[-0.02em]">
                      {user?.name || "-"}
                    </p>
                  </div>

                  <div className="rounded-[24px] border border-black/8 bg-[linear-gradient(180deg,#ffffff_0%,#fbfaf8_100%)] px-4 py-4 dark:border-white/10 dark:bg-[#18191b]">
                    <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                      <Mail className="h-4 w-4" />
                      <span className="text-[11px] uppercase tracking-[0.22em]">
                        Email Address
                      </span>
                    </div>

                    <p className="mt-4 break-all text-lg font-semibold tracking-[-0.02em]">
                      {user?.email || "-"}
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.12 }}
                className="rounded-[30px] border border-black/8 bg-white/92 p-5 shadow-[0_16px_42px_rgba(0,0,0,0.045)] dark:border-white/10 dark:bg-[#111214]/92 sm:p-6"
              >
                <div className="mb-5 flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                    <MapPin className="h-5 w-5" />
                  </div>

                  <div>
                    <h3 className="text-[1.4rem] font-semibold tracking-[-0.03em]">
                      Saved Addresses
                    </h3>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">
                      Your delivery addresses will appear here.
                    </p>
                  </div>
                </div>

                {savedAddresses.length === 0 ? (
                  <div className="rounded-[24px] border border-dashed border-black/10 bg-[linear-gradient(180deg,#ffffff_0%,#fbfaf8_100%)] px-5 py-8 text-sm text-neutral-500 dark:border-white/10 dark:bg-[#18191b] dark:text-neutral-400">
                    No saved address yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {savedAddresses.map((address, index) => (
                      <div
                        key={`${address.userId}-${index}`}
                        className="rounded-[24px] border border-black/8 bg-[linear-gradient(180deg,#ffffff_0%,#fbfaf8_100%)] px-5 py-5 shadow-[0_6px_18px_rgba(0,0,0,0.02)] dark:border-white/10 dark:bg-[#18191b]"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-500 dark:text-neutral-400">
                              {address.addressTitle || "Address"}
                            </h4>
                          </div>

                          <span className="inline-flex w-fit items-center rounded-full border border-black/10 px-3 py-1 text-xs font-medium dark:border-white/10">
                            {index === 0 ? "Primary" : "Saved"}
                          </span>
                        </div>

                        <p className="mt-4 text-sm leading-7 text-neutral-700 dark:text-neutral-300">
                          {formatAddress(address)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => navigate("/checkout")}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-black/10 bg-white px-5 text-sm font-medium text-neutral-900 transition hover:bg-black/5 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:hover:bg-white/5"
                  >
                    Continue Shopping
                    <ChevronRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate("/addresses")}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-black px-5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
                  >
                    Manage Addresses
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
