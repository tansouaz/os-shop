import CheckoutFormPage from "../components/CheckoutFormPage";

export default function GuestCheckout() {
  return <CheckoutFormPage mode="guest" />;
}
// import { useEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { motion } from "framer-motion";
// import Layout from "../components/Layout";
// import { useAppContext } from "../context/AppContext";
// import { State, City } from "country-state-city";

// const TURKEY_COUNTRY_CODE = "TR";

// export default function Checkout() {
//   const navigate = useNavigate();
//   const { language } = useAppContext();

//   const user = JSON.parse(localStorage.getItem("user") || "null");
//   const cartItems = JSON.parse(localStorage.getItem("cart") || "[]");

//   const labels = {
//     en: {
//       badge: "Checkout",
//       title: "Complete Your Order",
//       subtitle:
//         "Fill in your shipping details carefully and review your order before placing it.",
//       customerInfo: "Customer Information",
//       shippingInfo: "Shipping Address",
//       orderSummary: "Order Summary",
//       fullName: "Full Name",
//       email: "Email",
//       phone: "Phone Number",
//       country: "Country",
//       state: "City / Province",
//       district: "District",
//       postalCode: "Postal Code",
//       neighborhood: "Neighborhood",
//       street: "Street",
//       buildingNo: "Building No",
//       apartmentNo: "Apartment No",
//       addressTitle: "Address Title",
//       addressDescription: "Address Description",
//       countryFixed: "Turkey",
//       selectState: "Select city / province",
//       selectDistrict: "Select district",
//       addressTitlePlaceholder: "Home / Work / Office",
//       addressDescriptionPlaceholder:
//         "Add delivery notes, floor, entrance, nearby landmark...",
//       subtotal: "Subtotal",
//       shipping: "Shipping",
//       total: "Total",
//       free: "Free",
//       placeOrder: "Place Order",
//       requiredError: "Please fill in all required fields.",
//       emptyCart: "Your cart is empty.",
//       phoneHint: "Phone starts with +90",
//       productInfo: "size",
//     },
//     tr: {
//       badge: "Ödeme",
//       title: "Siparişini Tamamla",
//       subtitle:
//         "Teslimat bilgilerini dikkatlice doldur ve siparişini vermeden önce özetini kontrol et.",
//       customerInfo: "Müşteri Bilgileri",
//       shippingInfo: "Teslimat Adresi",
//       orderSummary: "Sipariş Özeti",
//       fullName: "Ad Soyad",
//       email: "E-posta",
//       phone: "Telefon Numarası",
//       country: "Ülke",
//       state: "İl",
//       district: "İlçe",
//       postalCode: "Posta Kodu",
//       neighborhood: "Mahalle",
//       street: "Cadde / Sokak",
//       buildingNo: "Bina No",
//       apartmentNo: "Daire No",
//       addressTitle: "Adres Başlığı",
//       addressDescription: "Adres Tarifi",
//       countryFixed: "Türkiye",
//       selectState: "İl seçiniz",
//       selectDistrict: "İlçe seçiniz",
//       addressTitlePlaceholder: "Ev / İş / Ofis",
//       addressDescriptionPlaceholder:
//         "Teslimat notu, kat, giriş, yakın bir nokta ekleyin...",
//       subtotal: "Ara Toplam",
//       shipping: "Kargo",
//       total: "Toplam",
//       free: "Ücretsiz",
//       placeOrder: "Siparişi Tamamla",
//       requiredError: "Lütfen zorunlu alanları doldurun.",
//       emptyCart: "Sepetin boş.",
//       phoneHint: "Telefon +90 ile başlar",
//       productInfo: "beden",
//     },
//   };

//   const ui = labels[language] || labels.en;

//   const turkeyStates = useMemo(
//     () => State.getStatesOfCountry(TURKEY_COUNTRY_CODE),
//     [],
//   );
//   const [selectedStateCode, setSelectedStateCode] = useState("");
//   const [selectedDistrict, setSelectedDistrict] = useState("");

//   const districts = useMemo(() => {
//     if (!selectedStateCode) return [];
//     return City.getCitiesOfState(TURKEY_COUNTRY_CODE, selectedStateCode);
//   }, [selectedStateCode]);

//   const selectedStateObject = turkeyStates.find(
//     (item) => item.isoCode === selectedStateCode,
//   );

//   const [form, setForm] = useState({
//     fullName: user?.name || "",
//     email: user?.email || "",
//     phone: "+90",
//     postalCode: "",
//     neighborhood: "",
//     street: "",
//     buildingNo: "",
//     apartmentNo: "",
//     addressTitle: "",
//     addressDescription: "",
//   });

//   useEffect(() => {
//     if (user?.name || user?.email) {
//       setForm((prev) => ({
//         ...prev,
//         fullName: user?.name || prev.fullName,
//         email: user?.email || prev.email,
//       }));
//     }
//   }, [user]);

//   const subtotal = useMemo(() => {
//     return cartItems.reduce((sum, item) => {
//       return sum + Number(item.price || 0) * Number(item.quantity || 1);
//     }, 0);
//   }, [cartItems]);

//   const total = subtotal;

//   const handleChange = (e) => {
//     const { name, value } = e.target;

//     if (name === "phone") {
//       let nextValue = value;
//       if (!nextValue.startsWith("+90")) {
//         nextValue = "+90" + nextValue.replace(/^\+?90?/, "");
//       }
//       setForm((prev) => ({
//         ...prev,
//         [name]: nextValue,
//       }));
//       return;
//     }

//     setForm((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handleStateChange = (e) => {
//     setSelectedStateCode(e.target.value);
//     setSelectedDistrict("");
//   };

//   const validateForm = () => {
//     const requiredFields = [
//       form.fullName,
//       form.email,
//       form.phone,
//       selectedStateCode,
//       selectedDistrict,
//       form.postalCode,
//       form.neighborhood,
//       form.street,
//       form.buildingNo,
//       form.addressTitle,
//       form.addressDescription,
//     ];

//     return requiredFields.every((field) => String(field || "").trim() !== "");
//   };

//   const handlePlaceOrder = () => {
//     if (cartItems.length === 0) {
//       alert(ui.emptyCart);
//       return;
//     }

//     if (!validateForm()) {
//       alert(ui.requiredError);
//       return;
//     }

//     const orderPayload = {
//       id: Date.now(),
//       userId: user?.id || null,
//       customer: {
//         fullName: form.fullName,
//         email: form.email,
//         phone: form.phone,
//       },
//       shippingAddress: {
//         country: "Turkey",
//         state: selectedStateObject?.name || "",
//         district: selectedDistrict,
//         postalCode: form.postalCode,
//         neighborhood: form.neighborhood,
//         street: form.street,
//         buildingNo: form.buildingNo,
//         apartmentNo: form.apartmentNo,
//         addressTitle: form.addressTitle,
//         addressDescription: form.addressDescription,
//       },
//       items: cartItems,
//       total,
//       createdAt: new Date().toISOString(),
//       status: "pending",
//     };

//     const existingOrders = JSON.parse(localStorage.getItem("orders") || "[]");
//     localStorage.setItem(
//       "orders",
//       JSON.stringify([orderPayload, ...existingOrders]),
//     );

//     localStorage.setItem("cart", JSON.stringify([]));
//     window.dispatchEvent(new Event("cartUpdated"));

//     navigate("/orders");
//   };

//   const inputClass =
//     "h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm text-neutral-900 outline-none transition focus:border-black/25 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:focus:border-white/25";

//   const textareaClass =
//     "w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-black/25 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:focus:border-white/25";

//   const sectionClass =
//     "rounded-[28px] border border-black/8 bg-white/92 p-6 shadow-[0_14px_36px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/92";

//   return (
//     <Layout>
//       <div className="min-h-screen bg-[#f8f6f2] text-neutral-950 dark:bg-[#0b0b0c] dark:text-white">
//         <div className="mx-auto max-w-7xl px-4 pt-3 pb-10 sm:px-6 lg:px-6">
//           <motion.div
//             initial={{ opacity: 0, y: 18 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.45, ease: "easeOut" }}
//             className="mb-6"
//           >
//             <div className="rounded-[34px] border border-black/8 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.96)_0%,rgba(248,246,242,0.98)_46%,rgba(240,236,229,0.92)_100%)] px-5 py-6 shadow-[0_20px_55px_rgba(0,0,0,0.035)] dark:border-white/10 dark:bg-[radial-gradient(circle_at_top_left,rgba(24,24,26,1)_0%,rgba(15,15,17,1)_50%,rgba(11,11,12,1)_100%)] sm:px-7 sm:py-8 lg:px-10 lg:py-10">
//               <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-[11px] uppercase tracking-[0.28em] text-neutral-700 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
//                 {ui.badge}
//               </div>

//               <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
//                 <h1 className="text-4xl font-semibold leading-tight tracking-[-0.04em] sm:text-5xl lg:text-6xl">
//                   {ui.title}
//                 </h1>

//                 <p className="max-w-xl text-sm leading-7 text-neutral-600 dark:text-neutral-300 sm:text-base">
//                   {ui.subtitle}
//                 </p>
//               </div>
//             </div>
//           </motion.div>

//           <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_0.85fr]">
//             <div className="space-y-6">
//               <div className={sectionClass}>
//                 <h2 className="text-2xl font-semibold">{ui.customerInfo}</h2>

//                 <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
//                   <input
//                     name="fullName"
//                     value={form.fullName}
//                     onChange={handleChange}
//                     placeholder={ui.fullName}
//                     className={inputClass}
//                   />

//                   <input
//                     name="email"
//                     value={form.email}
//                     onChange={handleChange}
//                     placeholder={ui.email}
//                     className={inputClass}
//                   />

//                   <div className="sm:col-span-2">
//                     <input
//                       name="phone"
//                       value={form.phone}
//                       onChange={handleChange}
//                       placeholder={ui.phone}
//                       className={inputClass}
//                     />
//                     <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
//                       {ui.phoneHint}
//                     </p>
//                   </div>
//                 </div>
//               </div>

//               <div className={sectionClass}>
//                 <h2 className="text-2xl font-semibold">{ui.shippingInfo}</h2>

//                 <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
//                   <div>
//                     <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
//                       {ui.country}
//                     </label>
//                     <input
//                       value={ui.countryFixed}
//                       disabled
//                       className={`${inputClass} cursor-not-allowed bg-neutral-100 dark:bg-[#202124]`}
//                     />
//                   </div>

//                   <div>
//                     <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
//                       {ui.state}
//                     </label>
//                     <select
//                       value={selectedStateCode}
//                       onChange={handleStateChange}
//                       className={inputClass}
//                     >
//                       <option value="">{ui.selectState}</option>
//                       {turkeyStates.map((item) => (
//                         <option key={item.isoCode} value={item.isoCode}>
//                           {item.name}
//                         </option>
//                       ))}
//                     </select>
//                   </div>

//                   <div>
//                     <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
//                       {ui.district}
//                     </label>
//                     <select
//                       value={selectedDistrict}
//                       onChange={(e) => setSelectedDistrict(e.target.value)}
//                       className={inputClass}
//                       disabled={!selectedStateCode}
//                     >
//                       <option value="">{ui.selectDistrict}</option>
//                       {districts.map((item) => (
//                         <option key={item.name} value={item.name}>
//                           {item.name}
//                         </option>
//                       ))}
//                     </select>
//                   </div>

//                   <div>
//                     <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
//                       {ui.postalCode}
//                     </label>
//                     <input
//                       name="postalCode"
//                       value={form.postalCode}
//                       onChange={handleChange}
//                       placeholder={ui.postalCode}
//                       className={inputClass}
//                     />
//                   </div>

//                   <div>
//                     <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
//                       {ui.neighborhood}
//                     </label>
//                     <input
//                       name="neighborhood"
//                       value={form.neighborhood}
//                       onChange={handleChange}
//                       placeholder={ui.neighborhood}
//                       className={inputClass}
//                     />
//                   </div>

//                   <div>
//                     <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
//                       {ui.street}
//                     </label>
//                     <input
//                       name="street"
//                       value={form.street}
//                       onChange={handleChange}
//                       placeholder={ui.street}
//                       className={inputClass}
//                     />
//                   </div>

//                   <div>
//                     <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
//                       {ui.buildingNo}
//                     </label>
//                     <input
//                       name="buildingNo"
//                       value={form.buildingNo}
//                       onChange={handleChange}
//                       placeholder={ui.buildingNo}
//                       className={inputClass}
//                     />
//                   </div>

//                   <div>
//                     <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
//                       {ui.apartmentNo}
//                     </label>
//                     <input
//                       name="apartmentNo"
//                       value={form.apartmentNo}
//                       onChange={handleChange}
//                       placeholder={ui.apartmentNo}
//                       className={inputClass}
//                     />
//                   </div>

//                   <div>
//                     <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
//                       {ui.addressTitle}
//                     </label>
//                     <input
//                       name="addressTitle"
//                       value={form.addressTitle}
//                       onChange={handleChange}
//                       placeholder={ui.addressTitlePlaceholder}
//                       className={inputClass}
//                     />
//                   </div>

//                   <div className="sm:col-span-2">
//                     <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
//                       {ui.addressDescription}
//                     </label>
//                     <textarea
//                       name="addressDescription"
//                       value={form.addressDescription}
//                       onChange={handleChange}
//                       placeholder={ui.addressDescriptionPlaceholder}
//                       className={`${textareaClass} min-h-[120px]`}
//                     />
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <div>
//               <div className="sticky top-[110px] rounded-[30px] border border-black/8 bg-white/92 p-6 shadow-[0_14px_36px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/92 sm:p-7">
//                 <h2 className="text-2xl font-semibold tracking-[-0.03em]">
//                   {ui.orderSummary}
//                 </h2>

//                 <div className="mt-6 space-y-4">
//                   {cartItems.map((item, index) => (
//                     <div
//                       key={`${item.id}-${index}`}
//                       className="flex items-center justify-between gap-3 text-sm"
//                     >
//                       <div>
//                         <p className="font-medium">{item.title}</p>
//                         <p className="text-neutral-500 dark:text-neutral-400">
//                           {ui.productInfo}: {item.size} × {item.quantity}
//                         </p>
//                       </div>

//                       <span className="font-medium">
//                         $
//                         {(
//                           Number(item.price || 0) * Number(item.quantity || 1)
//                         ).toFixed(2)}
//                       </span>
//                     </div>
//                   ))}

//                   <div className="h-px bg-black/8 dark:bg-white/10" />

//                   <div className="flex items-center justify-between text-sm text-neutral-600 dark:text-neutral-300">
//                     <span>{ui.subtotal}</span>
//                     <span className="font-medium text-neutral-950 dark:text-white">
//                       ${subtotal.toFixed(2)}
//                     </span>
//                   </div>

//                   <div className="flex items-center justify-between text-sm text-neutral-600 dark:text-neutral-300">
//                     <span>{ui.shipping}</span>
//                     <span className="font-medium text-neutral-950 dark:text-white">
//                       {ui.free}
//                     </span>
//                   </div>

//                   <div className="h-px bg-black/8 dark:bg-white/10" />

//                   <div className="flex items-center justify-between">
//                     <span className="text-base font-medium">{ui.total}</span>
//                     <span className="text-2xl font-semibold tracking-[-0.03em]">
//                       ${total.toFixed(2)}
//                     </span>
//                   </div>
//                 </div>

//                 <button
//                   type="button"
//                   onClick={handlePlaceOrder}
//                   className="mt-7 inline-flex w-full items-center justify-center rounded-2xl bg-black px-5 py-3.5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
//                 >
//                   {ui.placeOrder}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </Layout>
//   );
// }
