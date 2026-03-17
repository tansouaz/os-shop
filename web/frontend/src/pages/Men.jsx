import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Layout from "../components/Layout";
import CartChoiceModal from "../components/CartChoiceModal";
import FavoriteLoginPrompt from "../components/FavoriteLoginPrompt";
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

export default function Men() {
  const { language } = useAppContext();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [favoriteMap, setFavoriteMap] = useState({});
  const [selectedVariantMap, setSelectedVariantMap] = useState({});
  const [modalSelectedVariant, setModalSelectedVariant] = useState(null);

  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [isFavoritePromptOpen, setIsFavoritePromptOpen] = useState(false);

  const [selectedSizeMap, setSelectedSizeMap] = useState({});
  const [quantityMap, setQuantityMap] = useState({});

  const [zoomStyle, setZoomStyle] = useState({
    transformOrigin: "center center",
    transform: "scale(1)",
  });
  const [isZooming, setIsZooming] = useState(false);

  const labels = {
    en: {
      pageBadge: "Men Collection",
      pageTitle: "Elevated Menswear",
      pageDesc:
        "Modern essentials, sharp outerwear, premium polos, refined trousers and everyday shoes.",
      add: "Add",
      viewDetails: "View Details",
      size: "Size",
      quantity: "Quantity",
      color: "Color",
      chooseSize: "Choose a size",
      addError: "Something went wrong while adding to cart",
      favoriteTitle: "Save to favorites?",
      favoriteDesc:
        "You need to log in or sign up to save this item to favorites.",
      currency: "$",
      close: "Close",
      zoom: "Zoom",
      noResults: "No products found for this filter.",
      continueShopping: "Continue Shopping",
      viewCart: "View Cart",
    },
    tr: {
      pageBadge: "Erkek Koleksiyonu",
      pageTitle: "Modern Erkek Giyim",
      pageDesc:
        "Modern parçalar, şık dış giyim, premium polo, zarif pantolon ve günlük ayakkabılar.",
      add: "Ekle",
      viewDetails: "Detayları Gör",
      size: "Beden",
      quantity: "Adet",
      color: "Renk",
      chooseSize: "Bir beden seçin",
      addError: "Sepete eklenirken bir hata oluştu",
      favoriteTitle: "Favorilere kaydetmek ister misin?",
      favoriteDesc:
        "Bu ürünü favorilere eklemek için giriş yapmalı veya kayıt olmalısın.",
      currency: "$",
      close: "Kapat",
      zoom: "Yakınlaştır",
      noResults: "Bu filtre için ürün bulunamadı.",
      continueShopping: "Alışverişe Devam Et",
      viewCart: "Sepeti Gör",
    },
  };

  const ui = labels[language] || labels.en;
  const searchTerm = (searchParams.get("search") || "").trim().toLowerCase();

  useEffect(() => {
    const categoryFromUrl = searchParams.get("category") || "all";
    const validCategories = categories.map((item) => item.key);

    if (validCategories.includes(categoryFromUrl)) {
      setActiveCategory(categoryFromUrl);
    } else {
      setActiveCategory("all");
    }
  }, [searchParams]);

  useEffect(() => {
    const storedUser = getStoredUser?.();
    const favoriteKey = storedUser?.id
      ? `favorites_${storedUser.id}`
      : `favorites_guest_${getGuestId?.() || "default"}`;

    const savedFavorites = JSON.parse(
      localStorage.getItem(favoriteKey) || "[]",
    );

    const mappedFavorites = savedFavorites.reduce((acc, item) => {
      acc[String(item)] = true;
      return acc;
    }, {});

    setFavoriteMap(mappedFavorites);
  }, []);

  useEffect(() => {
    const defaults = {};
    menProducts.forEach((product) => {
      if (product.variants?.length) {
        defaults[product.id] = product.variants[0].color;
      }
    });
    setSelectedVariantMap(defaults);
  }, []);

  const filteredProducts = useMemo(() => {
    let items = [...menProducts];

    if (activeCategory !== "all") {
      items = items.filter((item) => item.category === activeCategory);
    }

    if (searchTerm) {
      items = items.filter((item) => {
        const variantColors = (item.variants || [])
          .map((variant) => variant.color || "")
          .join(" ")
          .toLowerCase();

        return [item.title, item.description, item.category, variantColors]
          .join(" ")
          .toLowerCase()
          .includes(searchTerm);
      });
    }

    return items;
  }, [activeCategory, searchTerm]);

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

  const persistFavorites = (nextMap) => {
    const storedUser = getStoredUser?.();
    const favoriteKey = storedUser?.id
      ? `favorites_${storedUser.id}`
      : `favorites_guest_${getGuestId?.() || "default"}`;

    const sampleProductId = menProducts?.[0]?.id;
    const shouldUseNumberIds = typeof sampleProductId === "number";

    const favoriteIds = Object.keys(nextMap)
      .filter((id) => nextMap[id])
      .map((id) => (shouldUseNumberIds ? Number(id) : String(id)));

    localStorage.setItem(favoriteKey, JSON.stringify(favoriteIds));
    window.dispatchEvent(new Event("favoritesUpdated"));
  };

  const handleFavorite = (productId) => {
    const storedUser = getStoredUser?.();

    if (!storedUser?.id) {
      setIsFavoritePromptOpen(true);
      return;
    }

    const normalizedId = String(productId);

    setFavoriteMap((prev) => {
      const next = {
        ...prev,
        [normalizedId]: !prev[normalizedId],
      };

      persistFavorites(next);
      return next;
    });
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

  const openProduct = (product) => {
    setSelectedProduct(product);
    setSelectedSize(selectedSizeMap[product.id] || "");
    setQuantity(quantityMap[product.id] || 1);
    setIsDetailsOpen(true);

    if (product.variants?.length) {
      const selectedColor =
        selectedVariantMap[product.id] || product.variants[0].color;

      const variant =
        product.variants.find((item) => item.color === selectedColor) ||
        product.variants[0];

      setModalSelectedVariant(variant);
    } else {
      setModalSelectedVariant(null);
    }
  };

  const closeProduct = () => {
    setSelectedProduct(null);
    setSelectedSize("");
    setQuantity(1);
    setModalSelectedVariant(null);
    setIsDetailsOpen(false);
    setIsZooming(false);
    setZoomStyle({
      transformOrigin: "center center",
      transform: "scale(1)",
    });
  };

  const handleImageZoomMove = (e) => {
    const { left, top, width, height } =
      e.currentTarget.getBoundingClientRect();

    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;

    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: "scale(1.8)",
    });
  };

  const handleImageZoomEnter = () => setIsZooming(true);

  const handleImageZoomLeave = () => {
    setIsZooming(false);
    setZoomStyle({
      transformOrigin: "center center",
      transform: "scale(1)",
    });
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

    const ok = addToCartStorage({
      product,
      size: chosenSize,
      qty,
      selectedVariant: activeVariant,
    });

    if (!ok) {
      alert(ui.addError);
      return;
    }

    setIsCartModalOpen(true);
  };

  const handleConfirmAdd = () => {
    if (!selectedProduct) return;

    if (!selectedSize) {
      alert(ui.chooseSize);
      return;
    }

    const ok = addToCartStorage({
      product: selectedProduct,
      size: selectedSize,
      qty: quantity,
      selectedVariant: modalSelectedVariant,
    });

    if (!ok) {
      alert(ui.addError);
      return;
    }

    setSelectedSizeMap((prev) => ({
      ...prev,
      [selectedProduct.id]: selectedSize,
    }));

    setQuantityMap((prev) => ({
      ...prev,
      [selectedProduct.id]: quantity,
    }));

    if (modalSelectedVariant?.color) {
      setSelectedVariantMap((prev) => ({
        ...prev,
        [selectedProduct.id]: modalSelectedVariant.color,
      }));
    }

    setIsCartModalOpen(true);
    closeProduct();
  };

  const handleContinueShopping = () => {
    setIsCartModalOpen(false);
  };

  const handleViewCart = () => {
    setIsCartModalOpen(false);
    navigate("/cart");
  };

  const updateCategoryInUrl = (categoryKey) => {
    const next = new URLSearchParams(searchParams);

    if (categoryKey === "all") {
      next.delete("category");
    } else {
      next.set("category", categoryKey);
    }

    setSearchParams(next);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-[#f8f6f2] text-neutral-950 dark:bg-[#0b0b0c] dark:text-white">
        <div className="relative mx-auto max-w-7xl px-4 pt-2 pb-8 sm:px-6 lg:px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="mb-6"
          >
            <div className="rounded-[34px] border border-black/8 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.96)_0%,rgba(248,246,242,0.98)_46%,rgba(240,236,229,0.92)_100%)] px-5 py-6 shadow-[0_20px_55px_rgba(0,0,0,0.035)] dark:border-white/10 dark:bg-[radial-gradient(circle_at_top_left,rgba(24,24,26,1)_0%,rgba(15,15,17,1)_50%,rgba(11,11,12,1)_100%)] sm:px-7 sm:py-8 lg:px-10 lg:py-10">
              <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-[11px] uppercase tracking-[0.28em] text-neutral-700 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
                <span className="h-2 w-2 rounded-full bg-black dark:bg-white" />
                {ui.pageBadge}
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
                <div>
                  <h1 className="text-4xl font-semibold leading-tight tracking-[-0.04em] text-neutral-950 dark:text-white sm:text-5xl lg:text-6xl">
                    {ui.pageTitle}
                  </h1>
                </div>

                <div>
                  <p className="max-w-xl text-sm leading-7 text-neutral-600 dark:text-neutral-300 sm:text-base">
                    {ui.pageDesc}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="mb-6">
            <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <div className="inline-flex min-w-max items-center gap-3 rounded-full border border-black/8 bg-white/60 p-2 backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
                {categories.map((item) => {
                  const active = activeCategory === item.key;

                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setActiveCategory(item.key);
                        updateCategoryInUrl(item.key);
                      }}
                      className="relative shrink-0"
                    >
                      <span
                        className={`relative inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-medium transition-colors duration-200 ${
                          active
                            ? "text-white dark:text-black"
                            : "text-neutral-700 hover:text-black dark:text-neutral-200 dark:hover:text-white"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="men-filter-pill"
                            className="absolute inset-0 rounded-full bg-black shadow-[0_10px_24px_rgba(0,0,0,0.14)] dark:bg-white"
                            transition={{
                              type: "spring",
                              stiffness: 260,
                              damping: 28,
                            }}
                          />
                        )}

                        {!active && (
                          <span className="absolute inset-0 rounded-full border border-black/8 bg-white/85 transition-colors duration-200 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10" />
                        )}

                        <span className="relative z-10 whitespace-nowrap">
                          {categoryLabel(item)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeCategory}-${searchTerm}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
            >
              {filteredProducts.map((product) => {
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

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/[0.03] to-transparent dark:from-white/[0.03]" />

                      <button
                        type="button"
                        onClick={() => handleFavorite(product.id)}
                        className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/92 text-neutral-900 shadow-md backdrop-blur-md transition hover:scale-105 dark:bg-black/45 dark:text-white"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill={
                            favoriteMap[String(product.id)]
                              ? "currentColor"
                              : "none"
                          }
                          viewBox="0 0 24 24"
                          strokeWidth={1.8}
                          stroke="currentColor"
                          className={`h-5 w-5 transition ${
                            favoriteMap[String(product.id)]
                              ? "text-red-500"
                              : "text-neutral-800 dark:text-white"
                          }`}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m21 8.25c0-2.485-2.015-4.5-4.5-4.5-1.74 0-3.248.99-4 2.436-.752-1.446-2.26-2.436-4-2.436-2.485 0-4.5 2.015-4.5 4.5 0 7.22 8.5 11.25 8.5 11.25S21 15.47 21 8.25Z"
                          />
                        </svg>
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
                                  product.variants[0].color) === variant.color;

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
                                  aria-label={variant.color}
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
                          onClick={() => openProduct(product)}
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

          {filteredProducts.length === 0 && (
            <div className="rounded-[28px] border border-dashed border-black/10 bg-white/70 px-6 py-14 text-center text-neutral-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-neutral-300">
              {ui.noResults}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isDetailsOpen && selectedProduct && (
          <motion.div
            className="fixed inset-0 z-[120] flex items-end justify-center bg-black/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeProduct}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl overflow-hidden rounded-t-[28px] border border-black/10 bg-[#f8f6f2] shadow-2xl dark:border-white/10 dark:bg-[#111214] sm:rounded-[28px]"
            >
              <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr]">
                <div
                  className="relative overflow-hidden bg-[radial-gradient(circle_at_top,#f6f0e8_0%,#efe8df_55%,#e9e1d7_100%)] dark:bg-[#17181a]"
                  onMouseEnter={handleImageZoomEnter}
                  onMouseMove={handleImageZoomMove}
                  onMouseLeave={handleImageZoomLeave}
                >
                  <motion.img
                    src={modalSelectedVariant?.image || selectedProduct.image}
                    alt={selectedProduct.title}
                    animate={zoomStyle}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="h-[320px] w-full cursor-zoom-in object-contain object-center p-4 sm:h-[420px] lg:h-full"
                  />

                  <AnimatePresence>
                    {isZooming && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-black/70 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-white dark:bg-white/15"
                      >
                        {ui.zoom}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="space-y-5 p-5 sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.24em] text-neutral-500 dark:text-neutral-400">
                        {categoryLabel(
                          categories.find(
                            (item) => item.key === selectedProduct.category,
                          ) || categories[0],
                        )}
                      </p>

                      <h2 className="mt-2 text-3xl font-semibold text-neutral-950 dark:text-white">
                        {selectedProduct.title}
                      </h2>
                    </div>

                    <span className="rounded-full bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black">
                      {ui.currency}
                      {selectedProduct.price}
                    </span>
                  </div>

                  <p className="text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                    {selectedProduct.description}
                  </p>

                  {selectedProduct.variants?.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
                        {ui.color}
                      </p>

                      <div className="flex items-center gap-2">
                        {selectedProduct.variants.map((variant) => {
                          const isActive =
                            (modalSelectedVariant?.color ||
                              selectedProduct.variants[0].color) ===
                            variant.color;

                          return (
                            <motion.button
                              whileTap={{ scale: 0.94 }}
                              whileHover={{ y: -1 }}
                              key={variant.color}
                              type="button"
                              onClick={() => setModalSelectedVariant(variant)}
                              className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${
                                isActive
                                  ? "border-black shadow-sm dark:border-white"
                                  : "border-black/10 hover:border-black/25 dark:border-white/10 dark:hover:border-white/25"
                              }`}
                              aria-label={variant.color}
                            >
                              <span
                                className={`h-5 w-5 rounded-full ${getColorClass(
                                  variant.color,
                                )}`}
                              />
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-neutral-700 dark:text-neutral-200">
                        {ui.size}
                      </label>

                      <div className="flex flex-wrap gap-2">
                        {getSizeOptions(selectedProduct).map((size) => {
                          const active = selectedSize === size;

                          return (
                            <button
                              key={size}
                              type="button"
                              onClick={() => setSelectedSize(size)}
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
                      <label className="mb-2 block text-sm font-medium text-neutral-700 dark:text-neutral-200">
                        {ui.quantity}
                      </label>

                      <div className="flex items-center overflow-hidden rounded-2xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                        <button
                          type="button"
                          onClick={() =>
                            setQuantity((prev) => Math.max(1, prev - 1))
                          }
                          className="flex h-[48px] w-12 items-center justify-center text-xl text-neutral-700 transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
                        >
                          −
                        </button>

                        <div className="flex-1 text-center text-sm font-semibold">
                          {quantity}
                        </div>

                        <button
                          type="button"
                          onClick={() => setQuantity((prev) => prev + 1)}
                          className="flex h-[48px] w-12 items-center justify-center text-xl text-neutral-700 transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      whileHover={{ y: -2 }}
                      type="button"
                      onClick={handleConfirmAdd}
                      className="rounded-2xl bg-black px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
                    >
                      {ui.add}
                    </motion.button>

                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      whileHover={{ y: -2 }}
                      type="button"
                      onClick={closeProduct}
                      className="rounded-2xl border border-neutral-900/10 bg-white px-4 py-3 text-sm font-medium text-neutral-900 transition hover:bg-neutral-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                    >
                      {ui.close}
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
// import { useEffect, useMemo, useState } from "react";
// import { useNavigate, useSearchParams } from "react-router-dom";
// import { AnimatePresence, motion } from "framer-motion";
// import Layout from "../components/Layout";
// import CartChoiceModal from "../components/CartChoiceModal";
// import FavoriteLoginPrompt from "../components/FavoriteLoginPrompt";
// import { useAppContext } from "../context/AppContext";
// import { getGuestId, getStoredUser } from "../utils/cartHelpers";
// import menProducts from "../data/menProducts";

// const categories = [
//   { key: "all", en: "All", tr: "Tümü" },
//   { key: "jackets", en: "Jackets", tr: "Ceket" },
//   { key: "polo", en: "Polo", tr: "Polo" },
//   { key: "tshirts", en: "T-Shirts", tr: "Tişört" },
//   { key: "trousers", en: "Trousers", tr: "Pantolon" },
//   { key: "shoes", en: "Shoes", tr: "Ayakkabı" },
// ];

// const clothSizes = ["S", "M", "L", "XL"];
// const shoeSizes = ["40", "41", "42", "43", "44"];

// export default function Men() {
//   const { language } = useAppContext();
//   const navigate = useNavigate();
//   const [searchParams, setSearchParams] = useSearchParams();

//   const [activeCategory, setActiveCategory] = useState("all");
//   const [selectedProduct, setSelectedProduct] = useState(null);
//   const [isDetailsOpen, setIsDetailsOpen] = useState(false);

//   const [selectedSize, setSelectedSize] = useState("");
//   const [quantity, setQuantity] = useState(1);

//   const [favoriteMap, setFavoriteMap] = useState({});
//   const [selectedVariantMap, setSelectedVariantMap] = useState({});
//   const [modalSelectedVariant, setModalSelectedVariant] = useState(null);

//   const [isCartModalOpen, setIsCartModalOpen] = useState(false);
//   const [isFavoritePromptOpen, setIsFavoritePromptOpen] = useState(false);

//   const [selectedSizeMap, setSelectedSizeMap] = useState({});
//   const [quantityMap, setQuantityMap] = useState({});

//   const [zoomStyle, setZoomStyle] = useState({
//     transformOrigin: "center center",
//     transform: "scale(1)",
//   });
//   const [isZooming, setIsZooming] = useState(false);

//   const labels = {
//     en: {
//       pageBadge: "Men Collection",
//       pageTitle: "Elevated Menswear",
//       pageDesc:
//         "Modern essentials, sharp outerwear, premium polos, refined trousers and everyday shoes.",
//       add: "Add",
//       viewDetails: "View Details",
//       size: "Size",
//       quantity: "Quantity",
//       color: "Color",
//       chooseSize: "Choose a size",
//       addError: "Something went wrong while adding to cart",
//       favoriteTitle: "Save to favorites?",
//       favoriteDesc:
//         "You need to log in or sign up to save this item to favorites.",
//       currency: "$",
//       close: "Close",
//       zoom: "Zoom",
//       noResults: "No products found for this filter.",
//       continueShopping: "Continue Shopping",
//       viewCart: "View Cart",
//     },
//     tr: {
//       pageBadge: "Erkek Koleksiyonu",
//       pageTitle: "Modern Erkek Giyim",
//       pageDesc:
//         "Modern parçalar, şık dış giyim, premium polo, zarif pantolon ve günlük ayakkabılar.",
//       add: "Ekle",
//       viewDetails: "Detayları Gör",
//       size: "Beden",
//       quantity: "Adet",
//       color: "Renk",
//       chooseSize: "Bir beden seçin",
//       addError: "Sepete eklenirken bir hata oluştu",
//       favoriteTitle: "Favorilere kaydetmek ister misin?",
//       favoriteDesc:
//         "Bu ürünü favorilere eklemek için giriş yapmalı veya kayıt olmalısın.",
//       currency: "$",
//       close: "Kapat",
//       zoom: "Yakınlaştır",
//       noResults: "Bu filtre için ürün bulunamadı.",
//       continueShopping: "Alışverişe Devam Et",
//       viewCart: "Sepeti Gör",
//     },
//   };

//   const ui = labels[language] || labels.en;
//   const searchTerm = (searchParams.get("search") || "").trim().toLowerCase();

//   useEffect(() => {
//     const categoryFromUrl = searchParams.get("category") || "all";
//     const validCategories = categories.map((item) => item.key);

//     if (validCategories.includes(categoryFromUrl)) {
//       setActiveCategory(categoryFromUrl);
//     } else {
//       setActiveCategory("all");
//     }
//   }, [searchParams]);

//   useEffect(() => {
//     const storedUser = getStoredUser?.();
//     const favoriteKey = storedUser?.id
//       ? `favorites_${storedUser.id}`
//       : `favorites_guest_${getGuestId?.() || "default"}`;

//     const savedFavorites = JSON.parse(
//       localStorage.getItem(favoriteKey) || "[]",
//     );

//     const mappedFavorites = savedFavorites.reduce((acc, item) => {
//       acc[item] = true;
//       return acc;
//     }, {});

//     setFavoriteMap(mappedFavorites);
//   }, []);

//   useEffect(() => {
//     const defaults = {};
//     menProducts.forEach((product) => {
//       if (product.variants?.length) {
//         defaults[product.id] = product.variants[0].color;
//       }
//     });
//     setSelectedVariantMap(defaults);
//   }, []);

//   const filteredProducts = useMemo(() => {
//     let items = [...menProducts];

//     if (activeCategory !== "all") {
//       items = items.filter((item) => item.category === activeCategory);
//     }

//     if (searchTerm) {
//       items = items.filter((item) => {
//         const variantColors = (item.variants || [])
//           .map((variant) => variant.color || "")
//           .join(" ")
//           .toLowerCase();

//         return [item.title, item.description, item.category, variantColors]
//           .join(" ")
//           .toLowerCase()
//           .includes(searchTerm);
//       });
//     }

//     return items;
//   }, [activeCategory, searchTerm]);

//   const categoryLabel = (item) => (language === "tr" ? item.tr : item.en);

//   const getSizeOptions = (product) => {
//     return product.category === "shoes" ? shoeSizes : clothSizes;
//   };

//   const getActiveVariant = (product) => {
//     if (!product?.variants || product.variants.length === 0) return null;

//     const selectedColor = selectedVariantMap[product.id];
//     return (
//       product.variants.find((variant) => variant.color === selectedColor) ||
//       product.variants[0]
//     );
//   };

//   const getColorClass = (color) => {
//     if (color === "black") return "bg-black";
//     if (color === "white") return "bg-white border border-black/15";
//     if (color === "gray") return "bg-gray-400";
//     if (color === "red") return "bg-red-500";
//     if (color === "blue") return "bg-blue-600";
//     if (color === "green") return "bg-green-600";
//     if (color === "brown") return "bg-amber-700";
//     if (color === "beige") return "bg-stone-300";
//     return "bg-neutral-300";
//   };

//   const persistFavorites = (nextMap) => {
//     const storedUser = getStoredUser?.();
//     const favoriteKey = storedUser?.id
//       ? `favorites_${storedUser.id}`
//       : `favorites_guest_${getGuestId?.() || "default"}`;

//     const favoriteIds = Object.keys(nextMap).filter((id) => nextMap[id]);

//     localStorage.setItem(favoriteKey, JSON.stringify(favoriteIds));
//     window.dispatchEvent(new Event("favoritesUpdated"));
//   };

//   const handleFavorite = (productId) => {
//     const storedUser = getStoredUser?.();

//     if (!storedUser?.id) {
//       setIsFavoritePromptOpen(true);
//       return;
//     }

//     setFavoriteMap((prev) => {
//       const next = {
//         ...prev,
//         [productId]: !prev[productId],
//       };

//       persistFavorites(next);
//       return next;
//     });
//   };

//   const handleVariantChange = (productId, color) => {
//     setSelectedVariantMap((prev) => ({
//       ...prev,
//       [productId]: color,
//     }));
//   };

//   const handleCardSizeChange = (productId, size) => {
//     setSelectedSizeMap((prev) => ({
//       ...prev,
//       [productId]: size,
//     }));
//   };

//   const handleCardQuantityChange = (productId, qty) => {
//     setQuantityMap((prev) => ({
//       ...prev,
//       [productId]: Math.max(1, qty),
//     }));
//   };

//   const getCardQuantity = (productId) => quantityMap[productId] || 1;

//   const openProduct = (product) => {
//     setSelectedProduct(product);
//     setSelectedSize(selectedSizeMap[product.id] || "");
//     setQuantity(quantityMap[product.id] || 1);
//     setIsDetailsOpen(true);

//     if (product.variants?.length) {
//       const selectedColor =
//         selectedVariantMap[product.id] || product.variants[0].color;

//       const variant =
//         product.variants.find((item) => item.color === selectedColor) ||
//         product.variants[0];

//       setModalSelectedVariant(variant);
//     } else {
//       setModalSelectedVariant(null);
//     }
//   };

//   const closeProduct = () => {
//     setSelectedProduct(null);
//     setSelectedSize("");
//     setQuantity(1);
//     setModalSelectedVariant(null);
//     setIsDetailsOpen(false);
//     setIsZooming(false);
//     setZoomStyle({
//       transformOrigin: "center center",
//       transform: "scale(1)",
//     });
//   };

//   const handleImageZoomMove = (e) => {
//     const { left, top, width, height } =
//       e.currentTarget.getBoundingClientRect();

//     const x = ((e.clientX - left) / width) * 100;
//     const y = ((e.clientY - top) / height) * 100;

//     setZoomStyle({
//       transformOrigin: `${x}% ${y}%`,
//       transform: "scale(1.8)",
//     });
//   };

//   const handleImageZoomEnter = () => setIsZooming(true);

//   const handleImageZoomLeave = () => {
//     setIsZooming(false);
//     setZoomStyle({
//       transformOrigin: "center center",
//       transform: "scale(1)",
//     });
//   };

//   const addToCartStorage = ({ product, size, qty, selectedVariant }) => {
//     try {
//       const existingCart = JSON.parse(localStorage.getItem("cart") || "[]");
//       const color = selectedVariant?.color || null;
//       const image = selectedVariant?.image || product.image;

//       const sameItemIndex = existingCart.findIndex(
//         (item) =>
//           item.id === product.id &&
//           item.size === size &&
//           (item.color || null) === color,
//       );

//       if (sameItemIndex > -1) {
//         existingCart[sameItemIndex].quantity += qty;
//       } else {
//         existingCart.push({
//           id: product.id,
//           title: product.title,
//           price: product.price,
//           image,
//           category: product.category,
//           size,
//           quantity: qty,
//           color,
//         });
//       }

//       localStorage.setItem("cart", JSON.stringify(existingCart));
//       window.dispatchEvent(new Event("cartUpdated"));
//       return true;
//     } catch {
//       return false;
//     }
//   };

//   const handleAddToCart = (product) => {
//     const chosenSize = selectedSizeMap[product.id];
//     const qty = getCardQuantity(product.id);
//     const activeVariant = getActiveVariant(product);

//     if (!chosenSize) {
//       alert(ui.chooseSize);
//       return;
//     }

//     const ok = addToCartStorage({
//       product,
//       size: chosenSize,
//       qty,
//       selectedVariant: activeVariant,
//     });

//     if (!ok) {
//       alert(ui.addError);
//       return;
//     }

//     setIsCartModalOpen(true);
//   };

//   const handleConfirmAdd = () => {
//     if (!selectedProduct) return;

//     if (!selectedSize) {
//       alert(ui.chooseSize);
//       return;
//     }

//     const ok = addToCartStorage({
//       product: selectedProduct,
//       size: selectedSize,
//       qty: quantity,
//       selectedVariant: modalSelectedVariant,
//     });

//     if (!ok) {
//       alert(ui.addError);
//       return;
//     }

//     setSelectedSizeMap((prev) => ({
//       ...prev,
//       [selectedProduct.id]: selectedSize,
//     }));

//     setQuantityMap((prev) => ({
//       ...prev,
//       [selectedProduct.id]: quantity,
//     }));

//     if (modalSelectedVariant?.color) {
//       setSelectedVariantMap((prev) => ({
//         ...prev,
//         [selectedProduct.id]: modalSelectedVariant.color,
//       }));
//     }

//     setIsCartModalOpen(true);
//     closeProduct();
//   };

//   const handleContinueShopping = () => {
//     setIsCartModalOpen(false);
//   };

//   const handleViewCart = () => {
//     setIsCartModalOpen(false);
//     navigate("/cart");
//   };

//   const updateCategoryInUrl = (categoryKey) => {
//     const next = new URLSearchParams(searchParams);

//     if (categoryKey === "all") {
//       next.delete("category");
//     } else {
//       next.set("category", categoryKey);
//     }

//     setSearchParams(next);
//   };

//   return (
//     <Layout>
//       <div className="min-h-screen bg-[#f8f6f2] text-neutral-950 dark:bg-[#0b0b0c] dark:text-white">
//         <div className="relative mx-auto max-w-7xl px-4 pt-2 pb-8 sm:px-6 lg:px-6">
//           <motion.div
//             initial={{ opacity: 0, y: 18 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.5, ease: "easeOut" }}
//             className="mb-6"
//           >
//             <div className="rounded-[34px] border border-black/8 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.96)_0%,rgba(248,246,242,0.98)_46%,rgba(240,236,229,0.92)_100%)] px-5 py-6 shadow-[0_20px_55px_rgba(0,0,0,0.035)] dark:border-white/10 dark:bg-[radial-gradient(circle_at_top_left,rgba(24,24,26,1)_0%,rgba(15,15,17,1)_50%,rgba(11,11,12,1)_100%)] sm:px-7 sm:py-8 lg:px-10 lg:py-10">
//               <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-[11px] uppercase tracking-[0.28em] text-neutral-700 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
//                 <span className="h-2 w-2 rounded-full bg-black dark:bg-white" />
//                 {ui.pageBadge}
//               </div>

//               <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
//                 <div>
//                   <h1 className="text-4xl font-semibold leading-tight tracking-[-0.04em] text-neutral-950 dark:text-white sm:text-5xl lg:text-6xl">
//                     {ui.pageTitle}
//                   </h1>
//                 </div>

//                 <div>
//                   <p className="max-w-xl text-sm leading-7 text-neutral-600 dark:text-neutral-300 sm:text-base">
//                     {ui.pageDesc}
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </motion.div>

//           <div className="mb-6">
//             <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
//               <div className="inline-flex min-w-max items-center gap-3 rounded-full border border-black/8 bg-white/60 p-2 backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
//                 {categories.map((item) => {
//                   const active = activeCategory === item.key;

//                   return (
//                     <button
//                       key={item.key}
//                       type="button"
//                       onClick={() => {
//                         setActiveCategory(item.key);
//                         updateCategoryInUrl(item.key);
//                       }}
//                       className="relative shrink-0"
//                     >
//                       <span
//                         className={`relative inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-medium transition-colors duration-200 ${
//                           active
//                             ? "text-white dark:text-black"
//                             : "text-neutral-700 hover:text-black dark:text-neutral-200 dark:hover:text-white"
//                         }`}
//                       >
//                         {active && (
//                           <motion.span
//                             layoutId="men-filter-pill"
//                             className="absolute inset-0 rounded-full bg-black shadow-[0_10px_24px_rgba(0,0,0,0.14)] dark:bg-white"
//                             transition={{
//                               type: "spring",
//                               stiffness: 260,
//                               damping: 28,
//                             }}
//                           />
//                         )}

//                         {!active && (
//                           <span className="absolute inset-0 rounded-full border border-black/8 bg-white/85 transition-colors duration-200 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10" />
//                         )}

//                         <span className="relative z-10 whitespace-nowrap">
//                           {categoryLabel(item)}
//                         </span>
//                       </span>
//                     </button>
//                   );
//                 })}
//               </div>
//             </div>
//           </div>

//           <AnimatePresence mode="wait">
//             <motion.div
//               key={`${activeCategory}-${searchTerm}`}
//               initial={{ opacity: 0, y: 8 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: 8 }}
//               transition={{ duration: 0.22, ease: "easeOut" }}
//               className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
//             >
//               {filteredProducts.map((product) => {
//                 const activeVariant = getActiveVariant(product);
//                 const displayImage = activeVariant?.image || product.image;
//                 const sizeOptions = getSizeOptions(product);
//                 const currentCardSize = selectedSizeMap[product.id] || "";
//                 const currentQty = getCardQuantity(product.id);

//                 return (
//                   <article
//                     key={product.id}
//                     className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[26px] border border-black/8 bg-white/92 shadow-[0_14px_36px_rgba(0,0,0,0.05)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_48px_rgba(0,0,0,0.08)] dark:border-white/10 dark:bg-[#111214]/92"
//                   >
//                     <div className="relative overflow-hidden bg-[radial-gradient(circle_at_top,#f6f0e8_0%,#efe8df_55%,#e9e1d7_100%)] dark:bg-[#17181a]">
//                       <img
//                         src={displayImage}
//                         alt={product.title}
//                         className="h-[270px] w-full object-contain object-center p-5 sm:h-[290px] xl:h-[300px]"
//                       />

//                       <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/[0.03] to-transparent dark:from-white/[0.03]" />

//                       <button
//                         type="button"
//                         onClick={() => handleFavorite(product.id)}
//                         className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/92 text-neutral-900 shadow-md backdrop-blur-md transition hover:scale-105 dark:bg-black/45 dark:text-white"
//                       >
//                         <svg
//                           xmlns="http://www.w3.org/2000/svg"
//                           fill={
//                             favoriteMap[product.id] ? "currentColor" : "none"
//                           }
//                           viewBox="0 0 24 24"
//                           strokeWidth={1.8}
//                           stroke="currentColor"
//                           className={`h-5 w-5 transition ${
//                             favoriteMap[product.id]
//                               ? "text-red-500"
//                               : "text-neutral-800 dark:text-white"
//                           }`}
//                         >
//                           <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             d="m21 8.25c0-2.485-2.015-4.5-4.5-4.5-1.74 0-3.248.99-4 2.436-.752-1.446-2.26-2.436-4-2.436-2.485 0-4.5 2.015-4.5 4.5 0 7.22 8.5 11.25 8.5 11.25S21 15.47 21 8.25Z"
//                           />
//                         </svg>
//                       </button>
//                     </div>

//                     <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
//                       <div className="mb-3 flex items-start justify-between gap-3">
//                         <div className="min-w-0">
//                           <p className="text-[11px] uppercase tracking-[0.24em] text-neutral-500 dark:text-neutral-400">
//                             {categoryLabel(
//                               categories.find(
//                                 (item) => item.key === product.category,
//                               ) || categories[0],
//                             )}
//                           </p>

//                           <h3 className="mt-1 truncate text-xl font-semibold tracking-[-0.03em] text-neutral-950 dark:text-white">
//                             {product.title}
//                           </h3>
//                         </div>

//                         <span className="shrink-0 rounded-full bg-black px-3 py-1.5 text-sm font-medium text-white dark:bg-white dark:text-black">
//                           {ui.currency}
//                           {product.price}
//                         </span>
//                       </div>

//                       <p className="mb-4 line-clamp-2 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
//                         {product.description}
//                       </p>

//                       {product.variants?.length > 0 && (
//                         <div className="mb-4">
//                           <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
//                             {ui.color}
//                           </p>

//                           <div className="flex flex-wrap items-center gap-2">
//                             {product.variants.map((variant) => {
//                               const isActive =
//                                 (selectedVariantMap[product.id] ||
//                                   product.variants[0].color) === variant.color;

//                               return (
//                                 <button
//                                   key={variant.color}
//                                   type="button"
//                                   onClick={() =>
//                                     handleVariantChange(
//                                       product.id,
//                                       variant.color,
//                                     )
//                                   }
//                                   className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
//                                     isActive
//                                       ? "scale-105 border-black shadow-sm dark:border-white"
//                                       : "border-black/10 hover:border-black/25 dark:border-white/10 dark:hover:border-white/25"
//                                   }`}
//                                   aria-label={variant.color}
//                                 >
//                                   <span
//                                     className={`h-4 w-4 rounded-full ${getColorClass(
//                                       variant.color,
//                                     )}`}
//                                   />
//                                 </button>
//                               );
//                             })}
//                           </div>
//                         </div>
//                       )}

//                       <div className="mb-5 grid grid-cols-1 gap-3">
//                         <div>
//                           <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
//                             {ui.size}
//                           </label>

//                           <div className="flex flex-wrap gap-2">
//                             {sizeOptions.map((size) => {
//                               const active = currentCardSize === size;

//                               return (
//                                 <button
//                                   key={size}
//                                   type="button"
//                                   onClick={() =>
//                                     handleCardSizeChange(product.id, size)
//                                   }
//                                   className={`inline-flex h-11 min-w-[52px] items-center justify-center rounded-2xl border px-4 text-sm font-medium transition ${
//                                     active
//                                       ? "border-black bg-black text-white shadow-[0_8px_20px_rgba(0,0,0,0.12)] dark:border-white dark:bg-white dark:text-black"
//                                       : "border-black/10 bg-white text-neutral-800 hover:border-black/25 hover:bg-black/[0.03] dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:hover:border-white/25 dark:hover:bg-white/5"
//                                   }`}
//                                 >
//                                   {size}
//                                 </button>
//                               );
//                             })}
//                           </div>
//                         </div>

//                         <div>
//                           <label className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
//                             {ui.quantity}
//                           </label>

//                           <div className="flex items-center overflow-hidden rounded-2xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
//                             <button
//                               type="button"
//                               onClick={() =>
//                                 handleCardQuantityChange(
//                                   product.id,
//                                   Math.max(1, currentQty - 1),
//                                 )
//                               }
//                               className="flex h-[46px] w-12 items-center justify-center text-xl text-neutral-700 transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
//                             >
//                               −
//                             </button>

//                             <div className="flex-1 text-center text-sm font-semibold">
//                               {currentQty}
//                             </div>

//                             <button
//                               type="button"
//                               onClick={() =>
//                                 handleCardQuantityChange(
//                                   product.id,
//                                   currentQty + 1,
//                                 )
//                               }
//                               className="flex h-[46px] w-12 items-center justify-center text-xl text-neutral-700 transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
//                             >
//                               +
//                             </button>
//                           </div>
//                         </div>
//                       </div>

//                       <div className="mt-auto grid grid-cols-2 gap-3">
//                         <button
//                           type="button"
//                           onClick={() => handleAddToCart(product)}
//                           className="inline-flex items-center justify-center rounded-2xl bg-black px-4 py-3.5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
//                         >
//                           {ui.add}
//                         </button>

//                         <button
//                           type="button"
//                           onClick={() => openProduct(product)}
//                           className="inline-flex items-center justify-center rounded-2xl border border-black/10 bg-white px-4 py-3.5 text-sm font-medium text-neutral-900 transition hover:bg-black/5 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:hover:bg-white/5"
//                         >
//                           {ui.viewDetails}
//                         </button>
//                       </div>
//                     </div>
//                   </article>
//                 );
//               })}
//             </motion.div>
//           </AnimatePresence>

//           {filteredProducts.length === 0 && (
//             <div className="rounded-[28px] border border-dashed border-black/10 bg-white/70 px-6 py-14 text-center text-neutral-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-neutral-300">
//               {ui.noResults}
//             </div>
//           )}
//         </div>
//       </div>

//       <AnimatePresence>
//         {isDetailsOpen && selectedProduct && (
//           <motion.div
//             className="fixed inset-0 z-[120] flex items-end justify-center bg-black/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             onClick={closeProduct}
//           >
//             <motion.div
//               initial={{ opacity: 0, y: 20, scale: 0.98 }}
//               animate={{ opacity: 1, y: 0, scale: 1 }}
//               exit={{ opacity: 0, y: 20, scale: 0.98 }}
//               transition={{ duration: 0.25 }}
//               onClick={(e) => e.stopPropagation()}
//               className="w-full max-w-4xl overflow-hidden rounded-t-[28px] border border-black/10 bg-[#f8f6f2] shadow-2xl dark:border-white/10 dark:bg-[#111214] sm:rounded-[28px]"
//             >
//               <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr]">
//                 <div
//                   className="relative overflow-hidden bg-[radial-gradient(circle_at_top,#f6f0e8_0%,#efe8df_55%,#e9e1d7_100%)] dark:bg-[#17181a]"
//                   onMouseEnter={handleImageZoomEnter}
//                   onMouseMove={handleImageZoomMove}
//                   onMouseLeave={handleImageZoomLeave}
//                 >
//                   <motion.img
//                     src={modalSelectedVariant?.image || selectedProduct.image}
//                     alt={selectedProduct.title}
//                     animate={zoomStyle}
//                     transition={{ duration: 0.18, ease: "easeOut" }}
//                     className="h-[320px] w-full cursor-zoom-in object-contain object-center p-4 sm:h-[420px] lg:h-full"
//                   />

//                   <AnimatePresence>
//                     {isZooming && (
//                       <motion.div
//                         initial={{ opacity: 0 }}
//                         animate={{ opacity: 1 }}
//                         exit={{ opacity: 0 }}
//                         className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-black/70 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-white dark:bg-white/15"
//                       >
//                         {ui.zoom}
//                       </motion.div>
//                     )}
//                   </AnimatePresence>
//                 </div>

//                 <div className="space-y-5 p-5 sm:p-7">
//                   <div className="flex items-start justify-between gap-4">
//                     <div>
//                       <p className="text-[11px] uppercase tracking-[0.24em] text-neutral-500 dark:text-neutral-400">
//                         {categoryLabel(
//                           categories.find(
//                             (item) => item.key === selectedProduct.category,
//                           ) || categories[0],
//                         )}
//                       </p>

//                       <h2 className="mt-2 text-3xl font-semibold text-neutral-950 dark:text-white">
//                         {selectedProduct.title}
//                       </h2>
//                     </div>

//                     <span className="rounded-full bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black">
//                       {ui.currency}
//                       {selectedProduct.price}
//                     </span>
//                   </div>

//                   <p className="text-sm leading-7 text-neutral-600 dark:text-neutral-300">
//                     {selectedProduct.description}
//                   </p>

//                   {selectedProduct.variants?.length > 0 && (
//                     <div className="space-y-2">
//                       <p className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
//                         {ui.color}
//                       </p>

//                       <div className="flex items-center gap-2">
//                         {selectedProduct.variants.map((variant) => {
//                           const isActive =
//                             (modalSelectedVariant?.color ||
//                               selectedProduct.variants[0].color) ===
//                             variant.color;

//                           return (
//                             <motion.button
//                               whileTap={{ scale: 0.94 }}
//                               whileHover={{ y: -1 }}
//                               key={variant.color}
//                               type="button"
//                               onClick={() => setModalSelectedVariant(variant)}
//                               className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${
//                                 isActive
//                                   ? "border-black shadow-sm dark:border-white"
//                                   : "border-black/10 hover:border-black/25 dark:border-white/10 dark:hover:border-white/25"
//                               }`}
//                               aria-label={variant.color}
//                             >
//                               <span
//                                 className={`h-5 w-5 rounded-full ${getColorClass(
//                                   variant.color,
//                                 )}`}
//                               />
//                             </motion.button>
//                           );
//                         })}
//                       </div>
//                     </div>
//                   )}

//                   <div className="space-y-4">
//                     <div>
//                       <label className="mb-2 block text-sm font-medium text-neutral-700 dark:text-neutral-200">
//                         {ui.size}
//                       </label>

//                       <div className="flex flex-wrap gap-2">
//                         {getSizeOptions(selectedProduct).map((size) => {
//                           const active = selectedSize === size;

//                           return (
//                             <button
//                               key={size}
//                               type="button"
//                               onClick={() => setSelectedSize(size)}
//                               className={`inline-flex h-11 min-w-[52px] items-center justify-center rounded-2xl border px-4 text-sm font-medium transition ${
//                                 active
//                                   ? "border-black bg-black text-white shadow-[0_8px_20px_rgba(0,0,0,0.12)] dark:border-white dark:bg-white dark:text-black"
//                                   : "border-black/10 bg-white text-neutral-800 hover:border-black/25 hover:bg-black/[0.03] dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:hover:border-white/25 dark:hover:bg-white/5"
//                               }`}
//                             >
//                               {size}
//                             </button>
//                           );
//                         })}
//                       </div>
//                     </div>

//                     <div>
//                       <label className="mb-2 block text-sm font-medium text-neutral-700 dark:text-neutral-200">
//                         {ui.quantity}
//                       </label>

//                       <div className="flex items-center overflow-hidden rounded-2xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
//                         <button
//                           type="button"
//                           onClick={() =>
//                             setQuantity((prev) => Math.max(1, prev - 1))
//                           }
//                           className="flex h-[48px] w-12 items-center justify-center text-xl text-neutral-700 transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
//                         >
//                           −
//                         </button>

//                         <div className="flex-1 text-center text-sm font-semibold">
//                           {quantity}
//                         </div>

//                         <button
//                           type="button"
//                           onClick={() => setQuantity((prev) => prev + 1)}
//                           className="flex h-[48px] w-12 items-center justify-center text-xl text-neutral-700 transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
//                         >
//                           +
//                         </button>
//                       </div>
//                     </div>
//                   </div>

//                   <div className="grid grid-cols-2 gap-3 pt-2">
//                     <motion.button
//                       whileTap={{ scale: 0.97 }}
//                       whileHover={{ y: -2 }}
//                       type="button"
//                       onClick={handleConfirmAdd}
//                       className="rounded-2xl bg-black px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
//                     >
//                       {ui.add}
//                     </motion.button>

//                     <motion.button
//                       whileTap={{ scale: 0.97 }}
//                       whileHover={{ y: -2 }}
//                       type="button"
//                       onClick={closeProduct}
//                       className="rounded-2xl border border-neutral-900/10 bg-white px-4 py-3 text-sm font-medium text-neutral-900 transition hover:bg-neutral-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
//                     >
//                       {ui.close}
//                     </motion.button>
//                   </div>
//                 </div>
//               </div>
//             </motion.div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       <CartChoiceModal
//         isOpen={isCartModalOpen}
//         onClose={() => setIsCartModalOpen(false)}
//         onContinueShopping={handleContinueShopping}
//         onViewCart={handleViewCart}
//       />

//       <FavoriteLoginPrompt
//         isOpen={isFavoritePromptOpen}
//         onClose={() => setIsFavoritePromptOpen(false)}
//         title={ui.favoriteTitle}
//         description={ui.favoriteDesc}
//       />
//     </Layout>
//   );
// }
