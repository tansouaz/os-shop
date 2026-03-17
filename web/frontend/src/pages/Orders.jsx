import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Package, ChevronRight, Search } from "lucide-react";
import Layout from "../components/Layout";
import { useAppContext } from "../context/AppContext";

export default function Orders() {
  const { language } = useAppContext();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lookupOrderNumber, setLookupOrderNumber] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");

  const storedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  const labels = {
    en: {
      badge: "My Orders",
      title: "Orders",
      subtitle:
        "Track your purchases, review order details, and follow shipment updates.",
      emptyTitle: "No orders yet.",
      emptySubtitle: "Once you place an order, it will appear here.",
      continueShopping: "Continue Shopping",
      orderNumber: "Order Number",
      trackingNumber: "Tracking Number",
      orderDate: "Order Date",
      status: "Status",
      payment: "Payment",
      total: "Total",
      loading: "Loading orders...",
      size: "size",
      qty: "qty",
      view: "View",
      guestLookupTitle: "Find your order",
      guestLookupSubtitle:
        "If you checked out without signing in, enter your order number to view your order.",
      orderNumberPlaceholder: "Enter order number",
      findOrder: "Find Order",
      orderNotFound: "Order not found.",
      loginOrGuest: "Sign in or enter your order number.",
    },
    tr: {
      badge: "Siparişlerim",
      title: "Siparişler",
      subtitle:
        "Satın alımlarını takip et, sipariş detaylarını görüntüle ve gönderi durumunu izle.",
      emptyTitle: "Henüz siparişin yok.",
      emptySubtitle: "Bir sipariş verdiğinde burada görünecek.",
      continueShopping: "Alışverişe Devam Et",
      orderNumber: "Sipariş Numarası",
      trackingNumber: "Takip Numarası",
      orderDate: "Sipariş Tarihi",
      status: "Durum",
      payment: "Ödeme",
      total: "Toplam",
      loading: "Siparişler yükleniyor...",
      size: "beden",
      qty: "adet",
      view: "Görüntüle",
      guestLookupTitle: "Siparişini bul",
      guestLookupSubtitle:
        "Giriş yapmadan sipariş verdiysen sipariş numaranı girerek siparişini görüntüleyebilirsin.",
      orderNumberPlaceholder: "Sipariş numarasını gir",
      findOrder: "Siparişi Bul",
      orderNotFound: "Sipariş bulunamadı.",
      loginOrGuest: "Giriş yap veya sipariş numaranı gir.",
    },
  };

  const ui = labels[language] || labels.en;

  useEffect(() => {
    const fetchOrders = async () => {
      if (!storedUser?.id) {
        setOrders([]);
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `http://127.0.0.1:5001/api/orders?user_id=${storedUser.id}`,
        );
        const data = await response.json();

        if (response.ok) {
          setOrders(Array.isArray(data) ? data : []);
        } else {
          setOrders([]);
        }
      } catch (error) {
        console.error("Failed to fetch orders:", error);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [storedUser?.id]);

  const handleLookupOrder = async () => {
    const value = lookupOrderNumber.trim();

    if (!value) {
      setLookupError(ui.orderNotFound);
      return;
    }

    setLookupLoading(true);
    setLookupError("");

    try {
      const response = await fetch(
        `http://127.0.0.1:5001/api/orders/lookup?order_number=${encodeURIComponent(value)}`,
      );
      const data = await response.json();

      if (!response.ok) {
        setOrders([]);
        setLookupError(data.error || ui.orderNotFound);
        return;
      }

      setOrders([data]);
      setLookupError("");
    } catch (error) {
      console.error("Order lookup failed:", error);
      setOrders([]);
      setLookupError(ui.orderNotFound);
    } finally {
      setLookupLoading(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return "-";
    try {
      return new Date(value).toLocaleString(
        language === "tr" ? "tr-TR" : "en-US",
      );
    } catch {
      return value;
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#f8f6f2] text-neutral-950 dark:bg-[#0b0b0c] dark:text-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
            <div className="rounded-[28px] border border-black/8 bg-white/92 p-8 text-center shadow-[0_14px_36px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/92">
              <p className="text-lg font-medium">{ui.loading}</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const showLookupOnly = !storedUser?.id;

  if (showLookupOnly && orders.length === 0) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#f8f6f2] text-neutral-950 dark:bg-[#0b0b0c] dark:text-white">
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
            <div className="rounded-[34px] border border-black/8 bg-white/92 p-8 shadow-[0_14px_36px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/92">
              <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-[11px] uppercase tracking-[0.28em] text-neutral-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
                <Package className="h-4 w-4" />
                {ui.badge}
              </div>

              <h1 className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
                {ui.guestLookupTitle}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-neutral-600 dark:text-neutral-300 sm:text-base">
                {ui.guestLookupSubtitle}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <input
                  value={lookupOrderNumber}
                  onChange={(e) => setLookupOrderNumber(e.target.value)}
                  placeholder={ui.orderNumberPlaceholder}
                  className="h-12 flex-1 rounded-2xl border border-black/10 bg-white px-4 text-sm text-neutral-900 outline-none transition focus:border-black/25 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:focus:border-white/25"
                />

                <button
                  type="button"
                  onClick={handleLookupOrder}
                  disabled={lookupLoading}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-black px-6 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60 dark:bg-white dark:text-black"
                >
                  <Search className="h-4 w-4" />
                  {lookupLoading ? ui.loading : ui.findOrder}
                </button>
              </div>

              {lookupError ? (
                <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
                  {lookupError}
                </div>
              ) : (
                <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
                  {ui.loginOrGuest}
                </p>
              )}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!orders.length) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#f8f6f2] text-neutral-950 dark:bg-[#0b0b0c] dark:text-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
            <div className="rounded-[28px] border border-black/8 bg-white/92 p-8 text-center shadow-[0_14px_36px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/92">
              <h1 className="text-3xl font-semibold">{ui.emptyTitle}</h1>
              <p className="mt-3 text-neutral-600 dark:text-neutral-300">
                {ui.emptySubtitle}
              </p>
              <Link
                to="/men"
                className="mt-6 inline-flex h-12 items-center justify-center rounded-2xl bg-black px-6 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
              >
                {ui.continueShopping}
              </Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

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
                <Package className="h-4 w-4" />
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

          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-[28px] border border-black/8 bg-white/92 p-6 shadow-[0_14px_36px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/92"
              >
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                  <div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl border border-black/8 bg-white px-4 py-4 dark:border-white/10 dark:bg-[#18191b]">
                        <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                          {ui.orderNumber}
                        </p>
                        <p className="mt-2 text-lg font-semibold">
                          {order.order_number}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-black/8 bg-white px-4 py-4 dark:border-white/10 dark:bg-[#18191b]">
                        <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                          {ui.trackingNumber}
                        </p>
                        <p className="mt-2 text-lg font-semibold">
                          {order.tracking_number}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-black/8 bg-white px-4 py-4 dark:border-white/10 dark:bg-[#18191b]">
                        <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                          {ui.orderDate}
                        </p>
                        <p className="mt-2 text-base font-medium">
                          {formatDate(order.created_at)}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-black/8 bg-white px-4 py-4 dark:border-white/10 dark:bg-[#18191b]">
                        <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                          {ui.status}
                        </p>
                        <p className="mt-2 text-base font-medium capitalize">
                          {order.order_status}
                        </p>
                        <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
                          {ui.payment}: {order.payment_status}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[24px] border border-black/8 bg-white px-5 py-5 dark:border-white/10 dark:bg-[#18191b]">
                    <div className="space-y-4">
                      {order.items?.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-4 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="font-medium">{item.product_name}</p>
                            <p className="text-neutral-500 dark:text-neutral-400">
                              {ui.size}: {item.size} • {ui.qty}: {item.quantity}
                            </p>
                          </div>

                          <span className="shrink-0 font-medium">
                            ${Number(item.line_total || 0).toFixed(2)}
                          </span>
                        </div>
                      ))}

                      <div className="h-px bg-black/8 dark:bg-white/10" />

                      <div className="flex items-center justify-between">
                        <span className="text-base font-medium">
                          {ui.total}
                        </span>
                        <span className="text-2xl font-semibold tracking-[-0.03em]">
                          ${Number(order.total || 0).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* <div className="mt-5 flex justify-end">
                  <Link
                    to={`/order-success/${order.order_number}`}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-black/10 bg-white px-5 text-sm font-medium text-neutral-900 transition hover:bg-black/5 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:hover:bg-white/5"
                  >
                    {ui.view}
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div> */}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
