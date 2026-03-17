import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Heart, ShoppingBag, Trash2 } from "lucide-react";
import Layout from "../components/Layout";
import { useAppContext } from "../context/AppContext";
import { getGuestId, getStoredUser } from "../utils/cartHelpers";
import menProducts from "../data/menProducts";

const categories = [
  { key: "all", en: "All", tr: "Tümü" },
  { key: "jackets", en: "Jackets", tr: "Ceket" },
  { key: "polo", en: "Polo", tr: "Polo" },
  { key: "tshirts", en: "T-Shirts", tr: "Tişört" },
  { key: "trousers", en: "Trousers", tr: "Pantolon" },
  { key: "shoes", en: "Shoes", tr: "Ayakkabı" },
];

const clothSizes = ["S", "M", "L", "XL"];
const shoeSizes = ["40", "41", "42", "43", "44"];

export default function FavoritesPage() {
  const navigate = useNavigate();
  const { language } = useAppContext();

  const [favoriteIds, setFavoriteIds] = useState([]);
  const [selectedVariantMap, setSelectedVariantMap] = useState({});
  const [selectedSizeMap, setSelectedSizeMap] = useState({});
  const [quantityMap, setQuantityMap] = useState({});

  const labels = {
    en: {
      badge: "Saved Items",
      title: "Favorites",
      subtitle: "All the pieces you liked are collected here for quick access.",
      emptyTitle: "No favorites yet",
      emptyDesc:
        "Tap the heart icon on any product to save it here and revisit it later.",
      startShopping: "Explore Collection",
      continueShopping: "Continue Shopping",
      remove: "Remove",
      clearAll: "Clear All",
      add: "Add",
      viewDetails: "View Details",
      size: "Size",
      quantity: "Quantity",
      color: "Color",
      chooseSize: "Choose a size",
      currency: "$",
      favoritesCleared: "Favorites cleared",
    },
    tr: {
      badge: "Kaydedilen Ürünler",
      title: "Favorites",
      subtitle:
        "Beğendiğin tüm ürünler burada toplanır ve daha sonra kolayca ulaşabilirsin.",
      emptyTitle: "Henüz favori yok",
      emptyDesc:
        "Herhangi bir üründe kalp ikonuna tıklayarak buraya kaydedebilirsin.",
      startShopping: "Koleksiyonu Keşfet",
      continueShopping: "Alışverişe Devam Et",
      remove: "Kaldır",
      clearAll: "Tümünü Temizle",
      add: "Ekle",
      viewDetails: "Detayları Gör",
      size: "Beden",
      quantity: "Adet",
      color: "Renk",
      chooseSize: "Bir beden seçin",
      currency: "$",
      favoritesCleared: "Favoriler temizlendi",
    },
  };

  const ui = labels[language] || labels.en;

  const getFavoritesKey = () => {
    const storedUser = getStoredUser?.();
    return storedUser?.id
      ? `favorites_${storedUser.id}`
      : `favorites_guest_${getGuestId?.() || "default"}`;
  };

  const loadFavorites = () => {
    try {
      const key = getFavoritesKey();
      const storedIds = JSON.parse(localStorage.getItem(key) || "[]");
      setFavoriteIds(Array.isArray(storedIds) ? storedIds : []);
    } catch {
      setFavoriteIds([]);
    }
  };

  useEffect(() => {
    loadFavorites();

    const defaults = {};
    menProducts.forEach((product) => {
      if (product.variants?.length) {
        defaults[product.id] = product.variants[0].color;
      }
    });
    setSelectedVariantMap(defaults);

    const onFavoritesUpdated = () => loadFavorites();
    window.addEventListener("favoritesUpdated", onFavoritesUpdated);
    window.addEventListener("storage", onFavoritesUpdated);

    return () => {
      window.removeEventListener("favoritesUpdated", onFavoritesUpdated);
      window.removeEventListener("storage", onFavoritesUpdated);
    };
  }, []);

  const favoriteProducts = useMemo(() => {
    return menProducts.filter((product) => favoriteIds.includes(product.id));
  }, [favoriteIds]);

  const categoryLabel = (item) => (language === "tr" ? item.tr : item.en);

  const getSizeOptions = (product) => {
    return product.category === "shoes" ? shoeSizes : clothSizes;
  };

  const getActiveVariant = (product) => {
    if (!product?.variants || product.variants.length === 0) return null;

    const selectedColor = selectedVariantMap[product.id];
    return (
      product.variants.find((variant) => variant.color === selectedColor) ||
      product.variants[0]
    );
  };

  const handleVariantChange = (productId, color) => {
    setSelectedVariantMap((prev) => ({
      ...prev,
      [productId]: color,
    }));
  };

  const handleCardSizeChange = (productId, size) => {
    setSelectedSizeMap((prev) => ({
      ...prev,
      [productId]: size,
    }));
  };

  const handleCardQuantityChange = (productId, qty) => {
    setQuantityMap((prev) => ({
      ...prev,
      [productId]: Math.max(1, qty),
    }));
  };

  const getCardQuantity = (productId) => quantityMap[productId] || 1;

  const getColorClass = (color) => {
    if (color === "black") return "bg-black";
    if (color === "white") return "bg-white border border-black/15";
    if (color === "gray") return "bg-gray-400";
    if (color === "red") return "bg-red-500";
    if (color === "blue") return "bg-blue-600";
    if (color === "green") return "bg-green-600";
    if (color === "brown") return "bg-amber-700";
    if (color === "beige") return "bg-stone-300";
    return "bg-neutral-300";
  };

  const saveFavoriteIds = (nextIds) => {
    const key = getFavoritesKey();
    localStorage.setItem(key, JSON.stringify(nextIds));
    setFavoriteIds(nextIds);
    window.dispatchEvent(new Event("favoritesUpdated"));
  };

  const handleRemoveFavorite = (productId) => {
    const nextIds = favoriteIds.filter((id) => id !== productId);
    saveFavoriteIds(nextIds);
  };

  const handleClearFavorites = () => {
    saveFavoriteIds([]);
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

  const handleAddToCart = (product) => {
    const chosenSize = selectedSizeMap[product.id];
    const qty = getCardQuantity(product.id);
    const activeVariant = getActiveVariant(product);

    if (!chosenSize) {
      alert(ui.chooseSize);
      return;
    }

    addToCartStorage({
      product,
      size: chosenSize,
      qty,
      selectedVariant: activeVariant,
    });
  };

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
                <Heart className="h-3.5 w-3.5" />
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

          {favoriteProducts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[30px] border border-black/8 bg-white/80 px-6 py-14 text-center shadow-[0_14px_36px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-white/[0.04]"
            >
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-white/5">
                <Heart className="h-7 w-7" />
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
            <>
              <div className="mb-5 flex items-center justify-between gap-3">
                <Link
                  to="/men"
                  className="inline-flex items-center gap-2 text-sm text-neutral-600 transition hover:text-black dark:text-neutral-300 dark:hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {ui.continueShopping}
                </Link>

                <button
                  type="button"
                  onClick={handleClearFavorites}
                  className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium text-neutral-800 transition hover:bg-black/5 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                >
                  <Trash2 className="h-4 w-4" />
                  {ui.clearAll}
                </button>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
                >
                  {favoriteProducts.map((product) => {
                    const activeVariant = getActiveVariant(product);
                    const displayImage = activeVariant?.image || product.image;
                    const sizeOptions = getSizeOptions(product);
                    const currentCardSize = selectedSizeMap[product.id] || "";
                    const currentQty = getCardQuantity(product.id);

                    return (
                      <article
                        key={product.id}
                        className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[26px] border border-black/8 bg-white/92 shadow-[0_14px_36px_rgba(0,0,0,0.05)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_48px_rgba(0,0,0,0.08)] dark:border-white/10 dark:bg-[#111214]/92"
                      >
                        <div className="relative overflow-hidden bg-[radial-gradient(circle_at_top,#f6f0e8_0%,#efe8df_55%,#e9e1d7_100%)] dark:bg-[#17181a]">
                          <img
                            src={displayImage}
                            alt={product.title}
                            className="h-[270px] w-full object-contain object-center p-5 sm:h-[290px] xl:h-[300px]"
                          />

                          <button
                            type="button"
                            onClick={() => handleRemoveFavorite(product.id)}
                            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/92 text-red-500 shadow-md backdrop-blur-md transition hover:scale-105 dark:bg-black/45"
                          >
                            <Heart className="h-5 w-5 fill-current" />
                          </button>
                        </div>

                        <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
                          <div className="mb-3 flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[11px] uppercase tracking-[0.24em] text-neutral-500 dark:text-neutral-400">
                                {categoryLabel(
                                  categories.find(
                                    (item) => item.key === product.category,
                                  ) || categories[0],
                                )}
                              </p>

                              <h3 className="mt-1 truncate text-xl font-semibold tracking-[-0.03em] text-neutral-950 dark:text-white">
                                {product.title}
                              </h3>
                            </div>

                            <span className="shrink-0 rounded-full bg-black px-3 py-1.5 text-sm font-medium text-white dark:bg-white dark:text-black">
                              {ui.currency}
                              {product.price}
                            </span>
                          </div>

                          <p className="mb-4 line-clamp-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
                            {product.description}
                          </p>

                          {product.variants?.length > 0 && (
                            <div className="mb-4">
                              <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                                {ui.color}
                              </p>

                              <div className="flex flex-wrap items-center gap-2">
                                {product.variants.map((variant) => {
                                  const isActive =
                                    (selectedVariantMap[product.id] ||
                                      product.variants[0].color) ===
                                    variant.color;

                                  return (
                                    <button
                                      key={variant.color}
                                      type="button"
                                      onClick={() =>
                                        handleVariantChange(
                                          product.id,
                                          variant.color,
                                        )
                                      }
                                      className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                                        isActive
                                          ? "scale-105 border-black shadow-sm dark:border-white"
                                          : "border-black/10 hover:border-black/25 dark:border-white/10 dark:hover:border-white/25"
                                      }`}
                                    >
                                      <span
                                        className={`h-4 w-4 rounded-full ${getColorClass(
                                          variant.color,
                                        )}`}
                                      />
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          <div className="mb-5 grid grid-cols-1 gap-3">
                            <div>
                              <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                                {ui.size}
                              </label>

                              <div className="flex flex-wrap gap-2">
                                {sizeOptions.map((size) => {
                                  const active = currentCardSize === size;

                                  return (
                                    <button
                                      key={size}
                                      type="button"
                                      onClick={() =>
                                        handleCardSizeChange(product.id, size)
                                      }
                                      className={`inline-flex h-11 min-w-[52px] items-center justify-center rounded-2xl border px-4 text-sm font-medium transition ${
                                        active
                                          ? "border-black bg-black text-white shadow-[0_8px_20px_rgba(0,0,0,0.12)] dark:border-white dark:bg-white dark:text-black"
                                          : "border-black/10 bg-white text-neutral-800 hover:border-black/25 hover:bg-black/[0.03] dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:hover:border-white/25 dark:hover:bg-white/5"
                                      }`}
                                    >
                                      {size}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div>
                              <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                                {ui.quantity}
                              </label>

                              <div className="flex items-center overflow-hidden rounded-2xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCardQuantityChange(
                                      product.id,
                                      Math.max(1, currentQty - 1),
                                    )
                                  }
                                  className="flex h-[46px] w-12 items-center justify-center text-xl text-neutral-700 transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
                                >
                                  −
                                </button>

                                <div className="flex-1 text-center text-sm font-semibold">
                                  {currentQty}
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCardQuantityChange(
                                      product.id,
                                      currentQty + 1,
                                    )
                                  }
                                  className="flex h-[46px] w-12 items-center justify-center text-xl text-neutral-700 transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="mt-auto grid grid-cols-2 gap-3">
                            <button
                              type="button"
                              onClick={() => handleAddToCart(product)}
                              className="inline-flex items-center justify-center rounded-2xl bg-black px-4 py-3.5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
                            >
                              {ui.add}
                            </button>

                            <button
                              type="button"
                              onClick={() => navigate(`/men`)}
                              className="inline-flex items-center justify-center rounded-2xl border border-black/10 bg-white px-4 py-3.5 text-sm font-medium text-neutral-900 transition hover:bg-black/5 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:hover:bg-white/5"
                            >
                              {ui.viewDetails}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
