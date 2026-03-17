import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import Layout from "../components/Layout";
import { useAppContext } from "../context/AppContext";
import CheckoutAuthModal from "../components/CheckoutAuthModal";

export default function Cart() {
  const navigate = useNavigate();
  const { language } = useAppContext();

  const [cartItems, setCartItems] = useState([]);

  const [isCheckoutAuthOpen, setIsCheckoutAuthOpen] = useState(false);

  const getStoredUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  };

  const handleCheckoutClick = () => {
    const user = getStoredUser();

    if (user?.id) {
      navigate("/checkout");
      return;
    }

    setIsCheckoutAuthOpen(true);
  };

  const handleGuestCheckout = () => {
    setIsCheckoutAuthOpen(false);
    navigate("/checkout/guest");
  };

  const handleLoginCheckout = () => {
    setIsCheckoutAuthOpen(false);
    navigate("/login", { state: { fromCheckout: true } });
  };

  const labels = {
    en: {
      badge: "Shopping Bag",
      title: "Your Cart",
      subtitle:
        "Review your selected items, update quantities, and continue to checkout.",
      emptyTitle: "Your cart is empty",
      emptyDesc:
        "Looks like you haven’t added anything yet. Explore the collection and build your perfect cart.",
      continueShopping: "Continue Shopping",
      startShopping: "Start Shopping",
      size: "Size",
      quantity: "Quantity",
      color: "Color",
      summary: "Order Summary",
      subtotal: "Subtotal",
      shipping: "Shipping",
      total: "Total",
      free: "Free",
      clearCart: "Clear Cart",
      checkout: "Proceed to Checkout",
      remove: "Remove",
      cartUpdated: "Cart updated",
      currency: "$",
    },
    tr: {
      badge: "Alışveriş Çantası",
      title: "Sepetim",
      subtitle:
        "Seçtiğin ürünleri gözden geçir, adetleri güncelle ve ödeme adımına geç.",
      emptyTitle: "Sepetin boş",
      emptyDesc:
        "Henüz ürün eklemedin. Koleksiyonu keşfet ve sepetini oluşturmaya başla.",
      continueShopping: "Alışverişe Devam Et",
      startShopping: "Alışverişe Başla",
      size: "Beden",
      quantity: "Adet",
      color: "Renk",
      summary: "Sipariş Özeti",
      subtotal: "Ara Toplam",
      shipping: "Kargo",
      total: "Toplam",
      free: "Ücretsiz",
      clearCart: "Sepeti Temizle",
      checkout: "Ödemeye Geç",
      remove: "Kaldır",
      cartUpdated: "Sepet güncellendi",
      currency: "$",
    },
  };

  const ui = labels[language] || labels.en;

  const readCart = () => {
    try {
      const stored = JSON.parse(localStorage.getItem("cart") || "[]");
      if (Array.isArray(stored)) {
        setCartItems(stored);
      } else {
        setCartItems([]);
      }
    } catch {
      setCartItems([]);
    }
  };

  useEffect(() => {
    readCart();

    const onCartUpdated = () => readCart();
    window.addEventListener("cartUpdated", onCartUpdated);

    return () => {
      window.removeEventListener("cartUpdated", onCartUpdated);
    };
  }, []);

  const parsePrice = (priceValue) => {
    if (typeof priceValue === "number") return priceValue;

    if (typeof priceValue === "string") {
      const cleaned = priceValue.replace(/[^\d.]/g, "");
      const parsed = Number(cleaned);
      return Number.isNaN(parsed) ? 0 : parsed;
    }

    return 0;
  };

  const saveCart = (nextCart) => {
    localStorage.setItem("cart", JSON.stringify(nextCart));
    setCartItems(nextCart);
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const handleIncrease = (index) => {
    const nextCart = [...cartItems];
    nextCart[index] = {
      ...nextCart[index],
      quantity: Number(nextCart[index].quantity || 1) + 1,
    };
    saveCart(nextCart);
  };

  const handleDecrease = (index) => {
    const nextCart = [...cartItems];
    const currentQty = Number(nextCart[index].quantity || 1);

    if (currentQty <= 1) {
      nextCart.splice(index, 1);
    } else {
      nextCart[index] = {
        ...nextCart[index],
        quantity: currentQty - 1,
      };
    }

    saveCart(nextCart);
  };

  const handleRemove = (index) => {
    const nextCart = [...cartItems];
    nextCart.splice(index, 1);
    saveCart(nextCart);
  };

  const handleClearCart = () => {
    saveCart([]);
  };

  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => {
      return sum + parsePrice(item.price) * Number(item.quantity || 1);
    }, 0);
  }, [cartItems]);

  const shipping = cartItems.length > 0 ? 0 : 0;
  const total = subtotal + shipping;

  const formatMoney = (value) => `${ui.currency}${value.toFixed(2)}`;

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
                <ShoppingBag className="h-3.5 w-3.5" />
                {ui.badge}
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
                <div>
                  <h1 className="text-4xl font-semibold leading-tight tracking-[-0.04em] text-neutral-950 dark:text-white sm:text-5xl lg:text-6xl">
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

          {cartItems.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[30px] border border-black/8 bg-white/80 px-6 py-14 text-center shadow-[0_14px_36px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-white/[0.04]"
            >
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-white/5">
                <ShoppingBag className="h-7 w-7" />
              </div>

              <h2 className="text-2xl font-semibold tracking-[-0.03em]">
                {ui.emptyTitle}
              </h2>

              <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                {ui.emptyDesc}
              </p>

              <div className="mt-7 flex justify-center">
                <Link
                  to="/men"
                  className="inline-flex items-center gap-2 rounded-2xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {ui.startShopping}
                </Link>
              </div>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_0.85fr]">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <Link
                    to="/men"
                    className="inline-flex items-center gap-2 text-sm text-neutral-600 transition hover:text-black dark:text-neutral-300 dark:hover:text-white"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    {ui.continueShopping}
                  </Link>

                  <button
                    type="button"
                    onClick={handleClearCart}
                    className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium text-neutral-800 transition hover:bg-black/5 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                  >
                    <Trash2 className="h-4 w-4" />
                    {ui.clearCart}
                  </button>
                </div>

                <AnimatePresence>
                  {cartItems.map((item, index) => (
                    <motion.article
                      key={`${item.id || item.product_id}-${item.size}-${item.color || "no-color"}-${index}`}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 12 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden rounded-[28px] border border-black/8 bg-white/92 shadow-[0_14px_36px_rgba(0,0,0,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-[#111214]/92"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-[220px_1fr]">
                        <div className="relative flex items-center justify-center bg-[radial-gradient(circle_at_top,#f6f0e8_0%,#efe8df_55%,#e9e1d7_100%)] p-6 dark:bg-[#17181a]">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-[220px] w-full object-contain object-center"
                          />
                        </div>

                        <div className="flex flex-col p-5 sm:p-6">
                          <div className="mb-4 flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              <p className="mb-1 text-[11px] uppercase tracking-[0.24em] text-neutral-500 dark:text-neutral-400">
                                {item.category || "Product"}
                              </p>

                              <h3 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950 dark:text-white">
                                {item.title}
                              </h3>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemove(index)}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-neutral-700 transition hover:bg-black/5 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                              aria-label={ui.remove}
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mb-5 flex flex-wrap gap-2">
                            {item.size && (
                              <span className="inline-flex h-10 items-center rounded-2xl border border-black/10 bg-white px-4 text-sm font-medium text-neutral-800 dark:border-white/10 dark:bg-[#18191b] dark:text-white">
                                {ui.size}: {item.size}
                              </span>
                            )}

                            {item.color && (
                              <span className="inline-flex h-10 items-center rounded-2xl border border-black/10 bg-white px-4 text-sm font-medium text-neutral-800 dark:border-white/10 dark:bg-[#18191b] dark:text-white">
                                {ui.color}: {item.colorLabel || item.color}
                              </span>
                            )}
                          </div>

                          <div className="mt-auto flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                              <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                                {ui.quantity}
                              </p>

                              <div className="flex items-center overflow-hidden rounded-2xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                                <button
                                  type="button"
                                  onClick={() => handleDecrease(index)}
                                  className="flex h-[46px] w-12 items-center justify-center text-xl text-neutral-700 transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
                                >
                                  <Minus className="h-4 w-4" />
                                </button>

                                <div className="flex w-14 items-center justify-center text-sm font-semibold">
                                  {item.quantity}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleIncrease(index)}
                                  className="flex h-[46px] w-12 items-center justify-center text-xl text-neutral-700 transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
                                >
                                  <Plus className="h-4 w-4" />
                                </button>
                              </div>
                            </div>

                            <div className="text-left sm:text-right">
                              <p className="text-xs uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                                {ui.total}
                              </p>
                              <p className="mt-1 text-2xl font-semibold tracking-[-0.03em]">
                                {formatMoney(
                                  parsePrice(item.price) *
                                    Number(item.quantity || 1),
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>

              <div>
                <div className="sticky top-[110px] rounded-[30px] border border-black/8 bg-white/92 p-6 shadow-[0_14px_36px_rgba(0,0,0,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-[#111214]/92 sm:p-7">
                  <h2 className="text-2xl font-semibold tracking-[-0.03em]">
                    {ui.summary}
                  </h2>

                  <div className="mt-6 space-y-4">
                    <div className="flex items-center justify-between text-sm text-neutral-600 dark:text-neutral-300">
                      <span>{ui.subtotal}</span>
                      <span className="font-medium text-neutral-950 dark:text-white">
                        {formatMoney(subtotal)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm text-neutral-600 dark:text-neutral-300">
                      <span>{ui.shipping}</span>
                      <span className="font-medium text-neutral-950 dark:text-white">
                        {ui.free}
                      </span>
                    </div>

                    <div className="h-px bg-black/8 dark:bg-white/10" />

                    <div className="flex items-center justify-between">
                      <span className="text-base font-medium">{ui.total}</span>
                      <span className="text-2xl font-semibold tracking-[-0.03em]">
                        {formatMoney(total)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCheckoutClick}
                    className="mt-7 inline-flex w-full items-center justify-center rounded-2xl bg-black px-5 py-3.5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
                  >
                    {ui.checkout}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <CheckoutAuthModal
        isOpen={isCheckoutAuthOpen}
        onClose={() => setIsCheckoutAuthOpen(false)}
        onGuestCheckout={handleGuestCheckout}
        onLogin={handleLoginCheckout}
        language={language}
      />
    </Layout>
  );
}
// import Layout from "../components/Layout";

// export default function Cart() {
//   return (
//     <Layout>
//       <section className="mx-auto max-w-7xl px-6 py-16">
//         <h1 className="text-4xl font-semibold">Cart</h1>
//         <p className="mt-4 text-neutral-600">
//           Your cart items will appear here.
//         </p>
//       </section>
//     </Layout>
//   );
// }
