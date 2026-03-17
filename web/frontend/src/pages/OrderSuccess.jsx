import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Copy, PackageCheck, Truck } from "lucide-react";
import Layout from "../components/Layout";
import { useAppContext } from "../context/AppContext";

export default function OrderSuccess() {
  const { language } = useAppContext();
  const location = useLocation();
  const navigate = useNavigate();
  const { orderNumber } = useParams();

  const [copied, setCopied] = useState("");

  const labels = {
    en: {
      badge: "Order Confirmed",
      title: "Your order has been placed",
      subtitle:
        "Thank you for your purchase. Your order was created successfully and is now being prepared.",
      orderNumber: "Order Number",
      trackingNumber: "Tracking Number",
      orderDate: "Order Date",
      customer: "Customer",
      shippingAddress: "Shipping Address",
      orderSummary: "Order Summary",
      total: "Total",
      continueShopping: "Continue Shopping",
      viewOrders: "View Orders",
      copied: "Copied",
      trackHint: "Save this tracking number for future order follow-up.",
      noOrder: "Order not found.",
      backHome: "Back Home",
      size: "size",
    },
    tr: {
      badge: "Sipariş Onaylandı",
      title: "Siparişiniz oluşturuldu",
      subtitle:
        "Satın alımınız için teşekkür ederiz. Siparişiniz başarıyla oluşturuldu ve hazırlanmaya alındı.",
      orderNumber: "Sipariş Numarası",
      trackingNumber: "Takip Numarası",
      orderDate: "Sipariş Tarihi",
      customer: "Müşteri",
      shippingAddress: "Teslimat Adresi",
      orderSummary: "Sipariş Özeti",
      total: "Toplam",
      continueShopping: "Alışverişe Devam Et",
      viewOrders: "Siparişlerim",
      copied: "Kopyalandı",
      trackHint: "İleride sipariş takibi için bu takip numarasını saklayın.",
      noOrder: "Sipariş bulunamadı.",
      backHome: "Ana Sayfa",
      size: "beden",
    },
  };

  const ui = labels[language] || labels.en;

  const fallbackOrder = useMemo(() => {
    const allOrders = JSON.parse(localStorage.getItem("orders") || "[]");
    return allOrders.find((item) => item.orderNumber === orderNumber) || null;
  }, [orderNumber]);

  const order = location.state?.order || fallbackOrder;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleCopy = async (value, type) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);
      setTimeout(() => setCopied(""), 1400);
    } catch {}
  };

  const formattedDate = order?.createdAt
    ? new Date(order.createdAt).toLocaleString(
        language === "tr" ? "tr-TR" : "en-US",
      )
    : "-";

  if (!order) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#f8f6f2] text-neutral-950 dark:bg-[#0b0b0c] dark:text-white">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
            <div className="rounded-[28px] border border-black/8 bg-white/92 p-8 text-center shadow-[0_14px_36px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/92">
              <h1 className="text-3xl font-semibold">{ui.noOrder}</h1>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="mt-6 inline-flex h-12 items-center justify-center rounded-2xl bg-black px-6 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
              >
                {ui.backHome}
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const fullAddress = [
    order.shippingAddress?.addressTitle,
    order.shippingAddress?.neighborhood,
    order.shippingAddress?.street,
    order.shippingAddress?.buildingNo
      ? `No: ${order.shippingAddress.buildingNo}`
      : "",
    order.shippingAddress?.apartmentNo
      ? `Daire: ${order.shippingAddress.apartmentNo}`
      : "",
    order.shippingAddress?.district,
    order.shippingAddress?.state,
    order.shippingAddress?.postalCode,
    order.shippingAddress?.country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Layout>
      <div className="min-h-screen bg-[#f8f6f2] text-neutral-950 dark:bg-[#0b0b0c] dark:text-white">
        <div className="mx-auto max-w-7xl px-4 pt-3 pb-10 sm:px-6 lg:px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="mb-6"
          >
            <div className="rounded-[34px] border border-black/8 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.96)_0%,rgba(248,246,242,0.98)_46%,rgba(240,236,229,0.92)_100%)] px-5 py-6 shadow-[0_20px_55px_rgba(0,0,0,0.035)] dark:border-white/10 dark:bg-[radial-gradient(circle_at_top_left,rgba(24,24,26,1)_0%,rgba(15,15,17,1)_50%,rgba(11,11,12,1)_100%)] sm:px-7 sm:py-8 lg:px-10 lg:py-10">
              <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-[11px] uppercase tracking-[0.28em] text-neutral-700 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                {ui.badge}
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
                <div>
                  <h1 className="text-4xl font-semibold leading-tight tracking-[-0.04em] sm:text-5xl lg:text-6xl">
                    {ui.title}
                  </h1>
                </div>

                <div>
                  <p className="max-w-xl text-sm leading-7 text-neutral-600 dark:text-neutral-300 sm:text-base">
                    {ui.subtitle}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-6">
              <div className="rounded-[28px] border border-black/8 bg-white/92 p-6 shadow-[0_14px_36px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/92">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-black/8 bg-white px-4 py-4 dark:border-white/10 dark:bg-[#18191b]">
                    <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                      {ui.orderNumber}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <p className="text-lg font-semibold">
                        {order.orderNumber}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopy(order.orderNumber, "order")}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/10 transition hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/5"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                    {copied === "order" && (
                      <p className="mt-2 text-xs text-green-600 dark:text-green-400">
                        {ui.copied}
                      </p>
                    )}
                  </div>

                  <div className="rounded-2xl border border-black/8 bg-white px-4 py-4 dark:border-white/10 dark:bg-[#18191b]">
                    <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                      {ui.trackingNumber}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <p className="text-lg font-semibold">
                        {order.trackingNumber}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(order.trackingNumber, "tracking")
                        }
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/10 transition hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/5"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                    {copied === "tracking" && (
                      <p className="mt-2 text-xs text-green-600 dark:text-green-400">
                        {ui.copied}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-black/8 bg-white px-4 py-4 dark:border-white/10 dark:bg-[#18191b]">
                  <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                    {ui.orderDate}
                  </p>
                  <p className="mt-2 text-base font-medium">{formattedDate}</p>
                  <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                    {ui.trackHint}
                  </p>
                </div>
              </div>

              <div className="rounded-[28px] border border-black/8 bg-white/92 p-6 shadow-[0_14px_36px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/92">
                <div className="flex items-center gap-3">
                  <PackageCheck className="h-5 w-5" />
                  <h2 className="text-2xl font-semibold">{ui.customer}</h2>
                </div>

                <div className="mt-5 space-y-2 text-sm">
                  <p className="font-medium">{order.customer?.fullName}</p>
                  <p className="text-neutral-600 dark:text-neutral-300">
                    {order.customer?.email}
                  </p>
                  <p className="text-neutral-600 dark:text-neutral-300">
                    {order.customer?.phone}
                  </p>
                </div>
              </div>

              <div className="rounded-[28px] border border-black/8 bg-white/92 p-6 shadow-[0_14px_36px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/92">
                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5" />
                  <h2 className="text-2xl font-semibold">
                    {ui.shippingAddress}
                  </h2>
                </div>

                <div className="mt-5 text-sm leading-7 text-neutral-700 dark:text-neutral-300">
                  {fullAddress}
                </div>
              </div>
            </div>

            <div>
              <div className="rounded-[30px] border border-black/8 bg-white/92 p-6 shadow-[0_14px_36px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/92 sm:p-7">
                <h2 className="text-2xl font-semibold tracking-[-0.03em]">
                  {ui.orderSummary}
                </h2>

                <div className="mt-6 space-y-4">
                  {order.items?.map((item, index) => (
                    <div
                      key={`${item.id}-${index}`}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <p className="font-medium">{item.title}</p>
                        <p className="text-neutral-500 dark:text-neutral-400">
                          {ui.size}: {item.size} × {item.quantity}
                        </p>
                      </div>

                      <span className="font-medium">
                        $
                        {(
                          Number(item.price || 0) * Number(item.quantity || 1)
                        ).toFixed(2)}
                      </span>
                    </div>
                  ))}

                  <div className="h-px bg-black/8 dark:bg-white/10" />

                  <div className="flex items-center justify-between">
                    <span className="text-base font-medium">{ui.total}</span>
                    <span className="text-2xl font-semibold tracking-[-0.03em]">
                      ${Number(order.total || 0).toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Link
                    to="/orders"
                    className="inline-flex h-12 items-center justify-center rounded-2xl bg-black px-5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
                  >
                    {ui.viewOrders}
                  </Link>

                  <Link
                    to="/men"
                    className="inline-flex h-12 items-center justify-center rounded-2xl border border-black/10 bg-white px-5 text-sm font-medium text-neutral-900 transition hover:bg-black/5 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:hover:bg-white/5"
                  >
                    {ui.continueShopping}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
