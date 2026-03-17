import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Layout from "../components/Layout";
import { useAppContext } from "../context/AppContext";
import CartChoiceModal from "../components/CartChoiceModal";
import FavoriteLoginPrompt from "../components/FavoriteLoginPrompt";
import { getGuestId, getStoredUser } from "../utils/cartHelpers";
import menProducts from "../data/menProducts";

const clothSizes = ["S", "M", "L", "XL"];

export default function Home() {
  const { t, language } = useAppContext();
  const navigate = useNavigate();

  const storedUser = useMemo(() => getStoredUser?.(), []);
  const isLoggedIn = Boolean(storedUser?.id);

  const heroProduct = useMemo(() => {
    return menProducts?.[0] || null;
  }, []);

  const heroVariant = useMemo(() => {
    if (!heroProduct?.variants?.length) return null;
    return heroProduct.variants[0];
  }, [heroProduct]);

  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [isFavoritePromptOpen, setIsFavoritePromptOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState("S");
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);

  const labels = {
    en: {
      men: "Men",
      newArrivals: "New Arrivals",
      bestSellers: "Best Sellers",
      essentials: "Essentials",
      newArrival: "New Arrival",
      addToCart: "Add",
      viewDetails: "View Details",
      osEdit: "OS Edit",
      addError: "Something went wrong while adding to cart",
      chooseSize: "Choose a size",
      chooseQuantity: "Choose quantity",
      sizeLabel: "Size",
      quantityLabel: "Quantity",
      favoriteTitle: "Save to favorites?",
      favoriteDesc:
        "You need to log in or sign up to save this item to favorites.",
      createAccount: "Create Account",
      welcomeBack: "Welcome Back",
      shopMen: "Shop Men",
      currency: "$",
    },
    tr: {
      men: "Erkek",
      newArrivals: "Yeni Gelenler",
      bestSellers: "Çok Satanlar",
      essentials: "Temel Parçalar",
      newArrival: "Yeni Ürün",
      addToCart: "Ekle",
      viewDetails: "Detayları Gör",
      osEdit: "OS Edit",
      addError: "Sepete eklenirken bir hata oluştu",
      chooseSize: "Bir beden seçin",
      chooseQuantity: "Adet seçin",
      sizeLabel: "Beden",
      quantityLabel: "Adet",
      favoriteTitle: "Favorilere kaydetmek ister misin?",
      favoriteDesc:
        "Bu ürünü favorilere eklemek için giriş yapmalı veya kayıt olmalısın.",
      createAccount: "Hesap Oluştur",
      welcomeBack: "Tekrar Hoş Geldin",
      shopMen: "Erkek Koleksiyonu",
      currency: "$",
    },
  };

  const ui = labels[language] || labels.en;

  useEffect(() => {
    const currentUser = getStoredUser?.();
    const favoriteKey = currentUser?.id
      ? `favorites_${currentUser.id}`
      : `favorites_guest_${getGuestId?.() || "default"}`;

    const savedFavorites = JSON.parse(
      localStorage.getItem(favoriteKey) || "[]",
    );
    const heroId = heroProduct?.id;

    if (heroId == null) return;

    const normalizedSaved = savedFavorites.map((item) => String(item));
    setIsFavorite(normalizedSaved.includes(String(heroId)));
  }, [heroProduct?.id]);

  const fadeUp = {
    hidden: { opacity: 0, y: 28 },
    show: (delay = 0) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        delay,
        ease: [0.22, 1, 0.36, 1],
      },
    }),
  };

  const persistFavoriteState = (nextValue) => {
    const currentUser = getStoredUser?.();
    const favoriteKey = currentUser?.id
      ? `favorites_${currentUser.id}`
      : `favorites_guest_${getGuestId?.() || "default"}`;

    const savedFavorites = JSON.parse(
      localStorage.getItem(favoriteKey) || "[]",
    );
    const heroId = heroProduct?.id;
    if (heroId == null) return;

    const setIds = new Set(savedFavorites.map((item) => String(item)));

    if (nextValue) {
      setIds.add(String(heroId));
    } else {
      setIds.delete(String(heroId));
    }

    const shouldUseNumberIds = typeof heroId === "number";
    const favoriteIds = Array.from(setIds).map((id) =>
      shouldUseNumberIds ? Number(id) : String(id),
    );

    localStorage.setItem(favoriteKey, JSON.stringify(favoriteIds));
    window.dispatchEvent(new Event("favoritesUpdated"));
  };

  const addToCartStorage = ({ product, size, qty, selectedVariant }) => {
    try {
      const existingCart = JSON.parse(localStorage.getItem("cart") || "[]");
      const color = selectedVariant?.color || null;
      const image = selectedVariant?.image || product.image;

      const sameItemIndex = existingCart.findIndex(
        (item) =>
          item.id === product.id &&
          item.size === size &&
          (item.color || null) === color,
      );

      if (sameItemIndex > -1) {
        existingCart[sameItemIndex].quantity += qty;
      } else {
        existingCart.push({
          id: product.id,
          title: product.title,
          price: product.price,
          image,
          category: product.category,
          size,
          quantity: qty,
          color,
        });
      }

      localStorage.setItem("cart", JSON.stringify(existingCart));
      window.dispatchEvent(new Event("cartUpdated"));
      return true;
    } catch {
      return false;
    }
  };

  const handleAddToCart = () => {
    if (!heroProduct) return;

    if (!selectedSize) {
      alert(ui.chooseSize);
      return;
    }

    if (!quantity || quantity < 1) {
      alert(ui.chooseQuantity);
      return;
    }

    const ok = addToCartStorage({
      product: heroProduct,
      size: selectedSize,
      qty: quantity,
      selectedVariant: heroVariant,
    });

    if (!ok) {
      alert(ui.addError);
      return;
    }

    setIsCartModalOpen(true);
  };

  const handleContinueShopping = () => {
    setIsCartModalOpen(false);
  };

  const handleViewCart = () => {
    setIsCartModalOpen(false);
    navigate("/cart");
  };

  const handleFavoriteClick = () => {
    const currentUser = getStoredUser?.();

    if (!currentUser || !currentUser.id) {
      setIsFavoritePromptOpen(true);
      return;
    }

    setIsFavorite((prev) => {
      const next = !prev;
      persistFavoriteState(next);
      return next;
    });
  };

  const handleViewDetails = () => {
    if (!heroProduct) {
      navigate("/men");
      return;
    }

    navigate(`/men?category=${heroProduct.category || "all"}`);
  };

  if (!heroProduct) {
    return (
      <Layout>
        <section className="min-h-[calc(100vh-88px)] bg-[#f8f6f2] dark:bg-[#0b0b0c]">
          <div className="mx-auto max-w-7xl px-6 py-20 text-center">
            <p className="text-neutral-600 dark:text-neutral-300">
              No product found.
            </p>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="relative overflow-hidden">
        <motion.div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/background.png')" }}
          animate={{
            scale: [1.04, 1.08, 1.05],
            x: [0, -12, 8, 0],
            y: [0, 10, -8, 0],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <motion.div
          className="absolute inset-0 bg-white/40 dark:bg-black/55"
          animate={{ opacity: [0.42, 0.5, 0.42] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#f8f6f2]/95 via-[#f8f6f2]/80 to-[#f8f6f2]/35 dark:from-[#0b0b0c]/95 dark:via-[#0b0b0c]/80 dark:to-[#0b0b0c]/40" />

        <motion.div
          className="pointer-events-none absolute -left-20 top-16 h-64 w-64 rounded-full bg-white/35 blur-3xl dark:bg-white/5"
          animate={{
            x: [0, 26, 0],
            y: [0, -18, 0],
            scale: [1, 1.12, 1],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <motion.div
          className="pointer-events-none absolute right-10 top-20 h-80 w-80 rounded-full bg-stone-200/35 blur-3xl dark:bg-white/5"
          animate={{
            x: [0, -24, 0],
            y: [0, 18, 0],
            scale: [1, 1.08, 1],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <motion.div
          className="pointer-events-none absolute bottom-0 left-1/3 h-56 w-56 rounded-full bg-neutral-200/25 blur-3xl dark:bg-white/5"
          animate={{
            x: [0, 14, 0],
            y: [0, -16, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 13,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <motion.div
          className="pointer-events-none absolute inset-0 opacity-[0.12] dark:opacity-[0.08]"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.9), transparent 28%), radial-gradient(circle at 80% 30%, rgba(255,255,255,0.55), transparent 24%), radial-gradient(circle at 50% 80%, rgba(255,255,255,0.45), transparent 22%)",
          }}
          animate={{
            x: [0, 10, -8, 0],
            y: [0, -8, 10, 0],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <div className="relative mx-auto grid min-h-[calc(100vh-88px)] max-w-7xl grid-cols-1 items-center gap-8 px-6 py-6 lg:grid-cols-[0.95fr_0.86fr] lg:gap-10 xl:py-8">
          <div className="max-w-[610px]">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0.05}
              className="mb-4 inline-flex items-center gap-3 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.32em] text-neutral-700 backdrop-blur-md dark:border-white/10 dark:bg-white/5 dark:text-neutral-200"
            >
              <span className="h-2 w-2 rounded-full bg-black dark:bg-white" />
              {t.heroBadge}
            </motion.div>

            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0.14}
              className="mb-4 text-[54px] font-semibold leading-[0.92] tracking-[-0.05em] text-neutral-950 dark:text-white md:text-[72px] xl:text-[82px]"
            >
              {t.heroTitle1}
              <br />
              {t.heroTitle2}
            </motion.h1>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0.22}
              className="mb-6 max-w-lg text-[17px] leading-8 text-neutral-700 dark:text-neutral-300"
            >
              {t.heroDesc}
            </motion.p>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0.3}
              className="flex flex-wrap gap-3"
            >
              <Link
                to="/men"
                className="rounded-2xl bg-black px-7 py-3.5 text-sm font-medium text-white shadow-lg shadow-black/10 transition duration-300 hover:scale-[1.02] hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
              >
                {t.primaryCta}
              </Link>

              {!isLoggedIn ? (
                <Link
                  to="/signup"
                  className="rounded-2xl border border-neutral-900/10 bg-white/75 px-7 py-3.5 text-sm font-medium text-neutral-900 backdrop-blur-md transition duration-300 hover:scale-[1.02] hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                >
                  {ui.createAccount}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate("/profile")}
                  className="rounded-2xl border border-neutral-900/10 bg-white/75 px-7 py-3.5 text-sm font-medium text-neutral-900 backdrop-blur-md transition duration-300 hover:scale-[1.02] hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                >
                  {ui.welcomeBack}
                </button>
              )}
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0.38}
              className="mt-8 flex flex-wrap gap-3"
            >
              <span className="rounded-full border border-black/10 bg-white/75 px-4 py-2 text-sm text-neutral-700 backdrop-blur-md dark:border-white/10 dark:bg-white/5 dark:text-neutral-200">
                {ui.men}
              </span>
              <span className="rounded-full border border-black/10 bg-white/75 px-4 py-2 text-sm text-neutral-700 backdrop-blur-md dark:border-white/10 dark:bg-white/5 dark:text-neutral-200">
                {ui.newArrivals}
              </span>
              <span className="rounded-full border border-black/10 bg-white/75 px-4 py-2 text-sm text-neutral-700 backdrop-blur-md dark:border-white/10 dark:bg-white/5 dark:text-neutral-200">
                {ui.bestSellers}
              </span>
              <span className="rounded-full border border-black/10 bg-white/75 px-4 py-2 text-sm text-neutral-700 backdrop-blur-md dark:border-white/10 dark:bg-white/5 dark:text-neutral-200">
                {ui.essentials}
              </span>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 50, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{
              duration: 0.9,
              delay: 0.18,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative hidden lg:flex lg:justify-end"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-full max-w-[480px]"
            >
              <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-[30px] bg-black/5 blur-2xl dark:bg-white/5" />

              <div className="relative overflow-hidden rounded-[30px] border border-white/40 bg-white/82 shadow-[0_24px_80px_rgba(0,0,0,0.10)] backdrop-blur-2xl dark:border-white/10 dark:bg-[#111214]/90">
                <div className="relative">
                  <motion.img
                    src={heroVariant?.image || heroProduct.image}
                    alt={heroProduct.title}
                    className="h-[420px] w-full object-cover"
                    animate={{ scale: [1, 1.03, 1] }}
                    transition={{
                      duration: 10,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />

                  <div className="absolute left-5 top-5 rounded-full bg-white/90 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.22em] text-neutral-900 backdrop-blur-md dark:bg-black/40 dark:text-white">
                    {ui.osEdit}
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.92 }}
                    whileHover={{ scale: 1.06 }}
                    type="button"
                    onClick={handleFavoriteClick}
                    className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-md backdrop-blur-md transition dark:bg-black/40 dark:text-white"
                    aria-label="favorite"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill={isFavorite ? "currentColor" : "none"}
                      viewBox="0 0 24 24"
                      strokeWidth="1.8"
                      stroke="currentColor"
                      className={`h-5 w-5 ${
                        isFavorite
                          ? "text-black dark:text-white"
                          : "text-neutral-800 dark:text-white"
                      }`}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 8.25c0-2.485-2.015-4.5-4.5-4.5-1.74 0-3.249.99-4 2.436A4.48 4.48 0 008.5 3.75C6.015 3.75 4 5.765 4 8.25c0 7.22 8 11.25 8 11.25s8-4.03 8-11.25z"
                      />
                    </svg>
                  </motion.button>
                </div>

                <div className="space-y-4 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.25em] text-neutral-500 dark:text-neutral-400">
                        {ui.newArrival}
                      </p>
                      <h3 className="mt-2 text-[21px] font-semibold text-neutral-950 dark:text-white">
                        {heroProduct.title}
                      </h3>
                    </div>

                    <motion.span
                      animate={{ y: [0, -2, 0] }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="rounded-full bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
                    >
                      {ui.currency}
                      {heroProduct.price}
                    </motion.span>
                  </div>

                  <p className="text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                    {heroProduct.description}
                  </p>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                        {ui.sizeLabel}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {clothSizes.map((size) => {
                          const isActive = selectedSize === size;

                          return (
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              whileHover={{ y: -2 }}
                              key={size}
                              type="button"
                              onClick={() => setSelectedSize(size)}
                              className={`rounded-xl px-4 py-2 text-sm transition ${
                                isActive
                                  ? "bg-black text-white dark:bg-white dark:text-black"
                                  : "border border-neutral-300 bg-white text-neutral-800 hover:border-black hover:text-black dark:border-white/10 dark:bg-white/5 dark:text-neutral-200 dark:hover:border-white dark:hover:text-white"
                              }`}
                            >
                              {size}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                        {ui.quantityLabel}
                      </p>

                      <div className="flex items-center gap-2">
                        <motion.button
                          whileTap={{ scale: 0.92 }}
                          whileHover={{ y: -1 }}
                          type="button"
                          onClick={() =>
                            setQuantity((prev) => Math.max(1, prev - 1))
                          }
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-300 bg-white text-lg text-neutral-800 transition hover:border-black dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:border-white"
                        >
                          −
                        </motion.button>

                        <div className="flex h-10 w-16 items-center justify-center rounded-xl border border-neutral-300 bg-white text-center text-sm font-medium text-neutral-900 dark:border-white/10 dark:bg-white/5 dark:text-white">
                          {quantity}
                        </div>

                        <motion.button
                          whileTap={{ scale: 0.92 }}
                          whileHover={{ y: -1 }}
                          type="button"
                          onClick={() => setQuantity((prev) => prev + 1)}
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-300 bg-white text-lg text-neutral-800 transition hover:border-black dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:border-white"
                        >
                          +
                        </motion.button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      whileHover={{ y: -2 }}
                      type="button"
                      onClick={handleAddToCart}
                      className="rounded-2xl bg-black px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
                    >
                      {ui.addToCart}
                    </motion.button>

                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      whileHover={{ y: -2 }}
                      type="button"
                      onClick={handleViewDetails}
                      className="rounded-2xl border border-neutral-900/10 bg-white px-4 py-3 text-sm font-medium text-neutral-900 transition hover:bg-neutral-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                    >
                      {ui.viewDetails}
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <CartChoiceModal
        isOpen={isCartModalOpen}
        onClose={() => setIsCartModalOpen(false)}
        onContinueShopping={handleContinueShopping}
        onViewCart={handleViewCart}
      />

      <FavoriteLoginPrompt
        isOpen={isFavoritePromptOpen}
        onClose={() => setIsFavoritePromptOpen(false)}
        title={ui.favoriteTitle}
        description={ui.favoriteDesc}
      />
    </Layout>
  );
}
