import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  UserRound,
  MapPin,
  Plus,
  PencilLine,
  Trash2,
  Star,
  ChevronRight,
} from "lucide-react";
import Layout from "../components/Layout";

export default function Addresses() {
  const navigate = useNavigate();
  const [savedAddresses, setSavedAddresses] = useState([]);

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  const loadAddresses = () => {
    try {
      const all = JSON.parse(localStorage.getItem("savedAddresses") || "[]");
      if (!user?.id) {
        setSavedAddresses([]);
        return;
      }
      const filtered = all.filter((item) => item.userId === user.id);
      setSavedAddresses(filtered);
    } catch {
      setSavedAddresses([]);
    }
  };

  useEffect(() => {
    loadAddresses();
    window.addEventListener("storage", loadAddresses);
    return () => window.removeEventListener("storage", loadAddresses);
  }, [user?.id]);

  const formatAddress = (a) => {
    return [
      a.addressTitle,
      a.neighborhood,
      a.street,
      a.buildingNo ? `No: ${a.buildingNo}` : "",
      a.apartmentNo ? `Apt: ${a.apartmentNo}` : "",
      a.district,
      a.state,
      a.postalCode,
      a.country,
    ]
      .filter(Boolean)
      .join(", ");
  };

  const getPrimaryAddress = () => {
    if (savedAddresses.length === 0) return null;
    return savedAddresses.find((item) => item.isPrimary) || savedAddresses[0];
  };

  const handleSetPrimary = (id) => {
    try {
      const all = JSON.parse(localStorage.getItem("savedAddresses") || "[]");
      const updated = all.map((item) => {
        if (item.userId !== user.id) return item;
        return {
          ...item,
          isPrimary: String(item.id) === String(id),
        };
      });

      localStorage.setItem("savedAddresses", JSON.stringify(updated));
      loadAddresses();
    } catch {}
  };

  const handleDelete = (id) => {
    try {
      const all = JSON.parse(localStorage.getItem("savedAddresses") || "[]");
      const deleting = all.find((item) => String(item.id) === String(id));
      let updated = all.filter((item) => String(item.id) !== String(id));

      if (deleting?.isPrimary) {
        const remainingForUser = updated.filter(
          (item) => item.userId === user.id,
        );
        if (remainingForUser.length > 0) {
          const newPrimaryId = remainingForUser[0].id;
          updated = updated.map((item) =>
            item.userId === user.id
              ? { ...item, isPrimary: String(item.id) === String(newPrimaryId) }
              : item,
          );
        }
      }

      localStorage.setItem("savedAddresses", JSON.stringify(updated));
      loadAddresses();
    } catch {}
  };

  if (!user) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#f7f4ee] dark:bg-[#0b0b0c]">
          <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-4">
            <div className="w-full rounded-[32px] border border-black/8 bg-white/95 p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]">
              <h1 className="text-3xl font-semibold tracking-[-0.04em] text-black dark:text-white">
                Please log in first
              </h1>
              <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                Sign in to manage your saved addresses.
              </p>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="mt-6 inline-flex h-11 items-center justify-center rounded-2xl bg-black px-6 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const primaryAddress = getPrimaryAddress();

  return (
    <Layout>
      <div className="min-h-screen bg-[#f7f4ee] dark:bg-[#0b0b0c]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="overflow-hidden rounded-[34px] border border-black/8 bg-[linear-gradient(135deg,rgba(255,255,255,0.98)_0%,rgba(245,242,236,0.98)_55%,rgba(239,234,227,0.98)_100%)] shadow-[0_24px_70px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[linear-gradient(135deg,rgba(18,18,20,1)_0%,rgba(12,12,14,1)_100%)]"
          >
            <div className="grid grid-cols-1 gap-8 px-5 py-6 sm:px-7 sm:py-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-10">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-[11px] uppercase tracking-[0.24em] text-neutral-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
                  <MapPin className="h-4 w-4" />
                  Address Book
                </div>

                <h1 className="mt-5 text-[2.2rem] font-semibold leading-[0.95] tracking-[-0.05em] text-black dark:text-white sm:text-[3rem] lg:text-[3.8rem]">
                  Addresses
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-7 text-neutral-600 dark:text-neutral-300 sm:text-base">
                  Manage your delivery addresses, choose a default one, and keep
                  checkout fast and accurate.
                </p>
              </div>

              <div className="flex items-end">
                <div className="w-full rounded-[28px] border border-black/8 bg-white/82 p-5 shadow-[0_12px_30px_rgba(0,0,0,0.03)] dark:border-white/10 dark:bg-white/[0.04]">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                      <UserRound className="h-7 w-7 text-black dark:text-white" />
                    </div>

                    <div className="min-w-0">
                      <h2 className="truncate text-[1.7rem] font-semibold tracking-[-0.04em] text-black dark:text-white">
                        {user.name}
                      </h2>
                      <p className="truncate text-sm text-neutral-500 dark:text-neutral-400">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => navigate("/profile")}
                      className="inline-flex h-11 flex-1 items-center justify-center rounded-2xl border border-black/10 bg-white px-5 text-sm font-medium text-black transition hover:bg-black/5 dark:border-white/10 dark:bg-[#151618] dark:text-white dark:hover:bg-white/5"
                    >
                      Back to Profile
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate("/addresses/new")}
                      className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-black px-5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
                    >
                      <Plus className="h-4 w-4" />
                      Add New Address
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.02fr_0.98fr]">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.04 }}
              className="rounded-[32px] border border-black/8 bg-white/95 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#111214] sm:p-6"
            >
              <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-[1.45rem] font-semibold tracking-[-0.03em] text-black dark:text-white">
                    Address Book
                  </h3>
                  <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                    {savedAddresses.length} saved{" "}
                    {savedAddresses.length === 1 ? "address" : "addresses"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/addresses/new")}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-black/10 bg-white px-4 text-sm font-medium text-black transition hover:bg-black/5 dark:border-white/10 dark:bg-[#151618] dark:text-white dark:hover:bg-white/5"
                >
                  <Plus className="h-4 w-4" />
                  Add New
                </button>
              </div>

              {savedAddresses.length === 0 ? (
                <div className="rounded-[24px] border border-dashed border-black/10 bg-[#faf9f7] px-5 py-10 text-center dark:border-white/10 dark:bg-[#151618]">
                  <p className="text-base font-medium text-black dark:text-white">
                    No saved address yet
                  </p>
                  <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                    Add your first delivery address to speed up checkout.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/addresses/new")}
                    className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-black px-5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
                  >
                    <Plus className="h-4 w-4" />
                    Add Address
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {savedAddresses.map((a, i) => {
                    const isPrimary =
                      Boolean(a.isPrimary) ||
                      (!savedAddresses.some((x) => x.isPrimary) && i === 0);

                    return (
                      <div
                        key={a.id || i}
                        className="rounded-[24px] border border-black/8 bg-[linear-gradient(180deg,#ffffff_0%,#fbfaf8_100%)] p-5 shadow-[0_8px_24px_rgba(0,0,0,0.025)] dark:border-white/10 dark:bg-[#151618]"
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-lg font-semibold tracking-[-0.02em] text-black dark:text-white">
                                {a.addressTitle || "Address"}
                              </h4>

                              {isPrimary ? (
                                <span className="inline-flex items-center gap-1 rounded-full border border-black/10 px-3 py-1 text-xs font-medium dark:border-white/10">
                                  <Star className="h-3.5 w-3.5" />
                                  Primary
                                </span>
                              ) : (
                                <span className="inline-flex items-center rounded-full border border-black/10 px-3 py-1 text-xs font-medium text-neutral-600 dark:border-white/10 dark:text-neutral-300">
                                  Saved
                                </span>
                              )}
                            </div>

                            <p className="mt-3 text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                              {formatAddress(a)}
                            </p>
                          </div>

                          <div className="flex shrink-0 flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/addresses/edit/${a.id}`)
                              }
                              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-black/10 bg-white px-4 text-sm font-medium text-black transition hover:bg-black/5 dark:border-white/10 dark:bg-[#1a1b1d] dark:text-white dark:hover:bg-white/5"
                            >
                              <PencilLine className="h-4 w-4" />
                              Edit
                            </button>

                            {!isPrimary ? (
                              <button
                                type="button"
                                onClick={() => handleSetPrimary(a.id)}
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-black/10 bg-white px-4 text-sm font-medium text-black transition hover:bg-black/5 dark:border-white/10 dark:bg-[#1a1b1d] dark:text-white dark:hover:bg-white/5"
                              >
                                <Star className="h-4 w-4" />
                                Set Primary
                              </button>
                            ) : null}

                            <button
                              type="button"
                              onClick={() => handleDelete(a.id)}
                              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-medium text-red-600 transition hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/15"
                            >
                              <Trash2 className="h-4 w-4" />
                              Delete
                            </button>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-col gap-3 border-t border-black/8 pt-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
                          <div className="text-sm text-neutral-500 dark:text-neutral-400">
                            {a.fullName || user.name || "Customer"} •{" "}
                            {a.phone || "+90"}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSetPrimary(a.id)}
                            className="inline-flex items-center gap-1 text-sm font-medium text-black transition hover:opacity-70 dark:text-white"
                          >
                            {isPrimary
                              ? "Selected for checkout"
                              : "Use this address"}
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08 }}
              className="space-y-6"
            >
              {primaryAddress ? (
                <div className="rounded-[32px] border border-black/8 bg-white/95 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#111214] sm:p-6">
                  <div className="mb-5 flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                      <MapPin className="h-5 w-5 text-black dark:text-white" />
                    </div>

                    <div>
                      <h3 className="text-[1.45rem] font-semibold tracking-[-0.03em] text-black dark:text-white">
                        Primary Delivery Address
                      </h3>
                      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        This address will be prioritized during checkout.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-[24px] border border-black/8 bg-[linear-gradient(180deg,#ffffff_0%,#fbfaf8_100%)] p-5 dark:border-white/10 dark:bg-[#151618]">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h4 className="text-lg font-semibold tracking-[-0.02em] text-black dark:text-white">
                        {primaryAddress.addressTitle || "Primary Address"}
                      </h4>

                      <span className="inline-flex items-center gap-1 rounded-full border border-black/10 px-3 py-1 text-xs font-medium dark:border-white/10">
                        <Star className="h-3.5 w-3.5" />
                        Default
                      </span>
                    </div>

                    <p className="mt-4 text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                      {formatAddress(primaryAddress)}
                    </p>

                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-black/8 bg-white px-4 py-4 dark:border-white/10 dark:bg-[#111214]">
                        <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-500 dark:text-neutral-400">
                          Recipient
                        </p>
                        <p className="mt-2 text-sm font-medium text-black dark:text-white">
                          {primaryAddress.fullName || user.name}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-black/8 bg-white px-4 py-4 dark:border-white/10 dark:bg-[#111214]">
                        <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-500 dark:text-neutral-400">
                          Contact
                        </p>
                        <p className="mt-2 text-sm font-medium text-black dark:text-white">
                          {primaryAddress.phone || "+90"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/addresses/edit/${primaryAddress.id}`)
                        }
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl border border-black/10 bg-white px-5 text-sm font-medium text-black transition hover:bg-black/5 dark:border-white/10 dark:bg-[#111214] dark:text-white dark:hover:bg-white/5"
                      >
                        <PencilLine className="h-4 w-4" />
                        Edit Primary Address
                      </button>

                      <button
                        type="button"
                        onClick={() => navigate("/checkout")}
                        className="inline-flex h-11 flex-1 items-center justify-center rounded-2xl bg-black px-5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
                      >
                        Continue to Checkout
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
// import { useMemo } from "react";
// import { useNavigate } from "react-router-dom";
// import { motion } from "framer-motion";
// import { UserRound, MapPin, Plus, ChevronRight } from "lucide-react";
// import Layout from "../components/Layout";

// export default function Addresses() {
//   const navigate = useNavigate();

//   const user = useMemo(() => {
//     try {
//       return JSON.parse(localStorage.getItem("user") || "null");
//     } catch {
//       return null;
//     }
//   }, []);

//   const savedAddresses = useMemo(() => {
//     try {
//       const all = JSON.parse(localStorage.getItem("savedAddresses") || "[]");
//       if (!user?.id) return [];
//       return all.filter((item) => item.userId === user.id);
//     } catch {
//       return [];
//     }
//   }, [user?.id]);

//   const formatAddress = (a) => {
//     return [
//       a.addressTitle,
//       a.neighborhood,
//       a.street,
//       a.buildingNo ? `No: ${a.buildingNo}` : "",
//       a.apartmentNo ? `Apt: ${a.apartmentNo}` : "",
//       a.district,
//       a.state,
//       a.postalCode,
//       a.country,
//     ]
//       .filter(Boolean)
//       .join(", ");
//   };

//   if (!user) {
//     return (
//       <Layout>
//         <div className="min-h-screen flex items-center justify-center">
//           <p>Please login first.</p>
//         </div>
//       </Layout>
//     );
//   }

//   const primaryAddress = savedAddresses[0];

//   return (
//     <Layout>
//       <div className="min-h-screen bg-[#f7f4ee] dark:bg-[#0b0b0c]">
//         <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
//           {/* HEADER */}
//           <motion.div
//             initial={{ opacity: 0, y: 15 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="mb-6 rounded-[32px] border border-black/8 bg-white/95 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#111]"
//           >
//             <h1 className="text-[2.5rem] font-semibold tracking-[-0.05em] text-black dark:text-white">
//               Addresses
//             </h1>
//             <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
//               Manage your delivery addresses and keep checkout fast.
//             </p>
//           </motion.div>

//           <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
//             {/* LEFT */}
//             <div className="space-y-6">
//               {/* USER CARD */}
//               <div className="rounded-[28px] border border-black/8 bg-white/95 p-6 shadow-[0_16px_40px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#111]">
//                 <div className="flex items-center gap-4">
//                   <div className="h-16 w-16 flex items-center justify-center rounded-full border border-black/10 dark:border-white/10">
//                     <UserRound />
//                   </div>

//                   <div>
//                     <h2 className="text-lg font-semibold text-black dark:text-white">
//                       {user.name}
//                     </h2>
//                     <p className="text-sm text-neutral-500">{user.email}</p>
//                   </div>
//                 </div>

//                 <div className="mt-5 flex gap-3">
//                   <button
//                     onClick={() => navigate("/profile")}
//                     className="flex-1 h-10 rounded-xl border border-black/10 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/5"
//                   >
//                     Back to Profile
//                   </button>

//                   <button
//                     onClick={() => navigate("/checkout")}
//                     className="flex-1 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black"
//                   >
//                     Checkout
//                   </button>
//                 </div>
//               </div>

//               {/* ADDRESS BOOK */}
//               <div className="rounded-[28px] border border-black/8 bg-white/95 p-6 shadow-[0_16px_40px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#111]">
//                 <div className="flex items-center justify-between mb-4">
//                   <h3 className="text-lg font-semibold">Address Book</h3>

//                   <button
//                     onClick={() => navigate("/addresses/new")}
//                     className="flex items-center gap-2 text-sm border px-3 py-1.5 rounded-xl"
//                   >
//                     <Plus className="h-4 w-4" />
//                     Add New
//                   </button>
//                 </div>

//                 {savedAddresses.length === 0 ? (
//                   <p className="text-sm text-neutral-500">
//                     No saved address yet.
//                   </p>
//                 ) : (
//                   <div className="space-y-4">
//                     {savedAddresses.map((a, i) => (
//                       <div
//                         key={i}
//                         className="rounded-[20px] border border-black/8 p-4 hover:shadow-md transition dark:border-white/10"
//                       >
//                         <div className="flex justify-between items-center">
//                           <h4 className="text-sm font-semibold">
//                             {a.addressTitle}
//                           </h4>

//                           <span className="text-xs border px-2 py-1 rounded-full">
//                             {i === 0 ? "Primary" : "Saved"}
//                           </span>
//                         </div>

//                         <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
//                           {formatAddress(a)}
//                         </p>

//                         <div className="mt-3 flex justify-between items-center text-sm">
//                           <span>
//                             {user.name} • {a.phone}
//                           </span>

//                           <button className="flex items-center gap-1 hover:underline">
//                             Use
//                             <ChevronRight className="h-4 w-4" />
//                           </button>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             </div>

//             {/* RIGHT */}
//             <div className="space-y-6">
//               {/* PRIMARY ADDRESS */}
//               {primaryAddress && (
//                 <div className="rounded-[28px] border border-black/8 bg-white/95 p-6 shadow-[0_16px_40px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#111]">
//                   <h3 className="text-lg font-semibold mb-2">
//                     Primary Delivery Address
//                   </h3>

//                   <p className="text-sm text-neutral-500 mb-4">
//                     This address will be used during checkout.
//                   </p>

//                   <div className="rounded-xl border p-4 dark:border-white/10">
//                     <p className="font-semibold mb-2">
//                       {primaryAddress.addressTitle}
//                     </p>

//                     <p className="text-sm text-neutral-600 dark:text-neutral-300">
//                       {formatAddress(primaryAddress)}
//                     </p>

//                     <div className="mt-4 grid grid-cols-2 gap-3">
//                       <div className="border rounded-xl p-3 text-sm">
//                         {user.name}
//                       </div>

//                       <div className="border rounded-xl p-3 text-sm">
//                         {primaryAddress.phone}
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </Layout>
//   );
// }
