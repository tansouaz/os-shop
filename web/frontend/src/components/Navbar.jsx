import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  Search,
  User,
  ShoppingBag,
  X,
  ChevronDown,
  Moon,
  SunMedium,
  LogOut,
  MapPin,
  Package,
  Heart,
  UserCircle2,
} from "lucide-react";
import { useAppContext } from "../context/AppContext";

export default function Navbar() {
  const { language, setLanguage, theme, setTheme } = useAppContext();
  const location = useLocation();
  const navigate = useNavigate();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const accountRef = useRef(null);

  const labels = {
    en: {
      hi: "Hi",
      login: "Login",
      signup: "Sign Up",
      orders: "Orders",
      favorites: "Favorites",
      personalInfo: "Personal Info",
      addresses: "Addresses",
      logout: "Logout",
      search: "Search",
      men: "Men",
    },
    tr: {
      hi: "Merhaba",
      login: "Giriş Yap",
      signup: "Kayıt Ol",
      orders: "Siparişler",
      favorites: "Favoriler",
      personalInfo: "Kişisel Bilgi",
      addresses: "Adresler",
      logout: "Çıkış Yap",
      search: "Ara",
      men: "Erkek",
    },
  };

  const ui = labels[language] || labels.en;

  const menuItems = useMemo(
    () => [
      { label: ui.men, path: "/men", key: "all" },
      { label: "Jackets", path: "/men?category=jackets", key: "jackets" },
      { label: "Polo", path: "/men?category=polo", key: "polo" },
      { label: "T-Shirts", path: "/men?category=tshirts", key: "tshirts" },
      { label: "Trousers", path: "/men?category=trousers", key: "trousers" },
      { label: "Shoes", path: "/men?category=shoes", key: "shoes" },
    ],
    [ui.men],
  );

  const syncCartCount = () => {
    try {
      const localCart = JSON.parse(localStorage.getItem("cart") || "[]");
      const total = localCart.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0,
      );
      setCartCount(total);
    } catch {
      setCartCount(0);
    }
  };

  const syncUser = () => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "null");
      setCurrentUser(storedUser);
    } catch {
      setCurrentUser(null);
    }
  };

  useEffect(() => {
    syncCartCount();
    syncUser();

    const handleUserUpdated = () => syncUser();
    const handleCartUpdated = () => syncCartCount();

    window.addEventListener("cartUpdated", handleCartUpdated);
    window.addEventListener("userUpdated", handleUserUpdated);
    window.addEventListener("storage", handleUserUpdated);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdated);
      window.removeEventListener("userUpdated", handleUserUpdated);
      window.removeEventListener("storage", handleUserUpdated);
    };
  }, []);

  useEffect(() => {
    syncUser();
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setIsAccountOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setIsAccountOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        setIsAccountOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const value = searchValue.trim();
    if (!value) return;

    navigate(`/men?search=${encodeURIComponent(value)}`);
    setSearchValue("");
    setIsMenuOpen(false);
  };

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "tr" : "en");
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setCurrentUser(null);
    setIsAccountOpen(false);
    setIsMenuOpen(false);
    window.dispatchEvent(new Event("userUpdated"));
    navigate("/");
  };

  const firstName =
    currentUser?.name?.trim()?.split(" ")[0] || currentUser?.email || "User";

  const accountMenuItems = currentUser
    ? [
        { label: ui.orders, path: "/orders", icon: Package },
        { label: ui.favorites, path: "/favorites", icon: Heart },
        { label: ui.personalInfo, path: "/profile", icon: UserCircle2 },
        { label: ui.addresses, path: "/addresses", icon: MapPin },
      ]
    : [{ label: ui.orders, path: "/orders", icon: Package }];

  const currentCategory = new URLSearchParams(location.search).get("category");

  const isMenuItemActive = (item) => {
    if (item.key === "all") {
      return location.pathname === "/men" && !currentCategory;
    }
    return location.pathname === "/men" && currentCategory === item.key;
  };

  return (
    <>
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className={`sticky top-0 z-[100] w-full border-b transition-all duration-300 ${
          isScrolled
            ? "border-black/10 bg-[#f7f4ee]/85 shadow-[0_14px_40px_rgba(0,0,0,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-black/80"
            : "border-black/8 bg-[#f7f4ee] dark:border-white/10 dark:bg-black"
        }`}
      >
        <div className="mx-auto grid h-[68px] max-w-[1720px] grid-cols-[44px_1fr_auto] items-center px-3 sm:h-[78px] sm:grid-cols-[56px_1fr_auto] sm:px-5 lg:h-[86px] lg:grid-cols-[64px_1fr_auto] lg:px-10">
          <div className="flex items-center justify-start">
            <motion.button
              whileTap={{ scale: 0.94 }}
              whileHover={{ opacity: 0.72 }}
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-black dark:text-white"
            >
              <Menu className="h-[24px] w-[24px] stroke-[1.8] sm:h-[26px] sm:w-[26px]" />
            </motion.button>
          </div>

          <div className="flex items-center justify-center">
            <Link
              to="/"
              className="select-none text-[26px] font-semibold tracking-[-0.09em] text-black transition-opacity duration-200 hover:opacity-85 dark:text-white sm:text-[30px] lg:text-[34px]"
            >
              OS
            </Link>
          </div>

          <div className="flex items-center justify-end gap-1.5 sm:gap-2.5 lg:gap-3">
            <form
              onSubmit={handleSearchSubmit}
              className="hidden items-center gap-2 border-b border-black/55 px-0.5 pb-1 dark:border-white/55 lg:flex"
            >
              <Search className="h-4 w-4 stroke-[1.8] text-black dark:text-white" />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder={ui.search}
                className="w-[140px] bg-transparent text-[14px] text-black outline-none placeholder:text-black/50 dark:text-white dark:placeholder:text-white/50 xl:w-[190px]"
              />
            </form>

            <motion.button
              whileTap={{ scale: 0.95 }}
              whileHover={{ y: -1 }}
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white/80 text-black transition-all duration-300 hover:border-black/20 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:border-white/20 sm:h-10 sm:w-10 lg:h-11 lg:w-11"
            >
              <motion.span
                key={theme}
                initial={{ rotate: -15, scale: 0.82, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                transition={{ duration: 0.22 }}
              >
                {theme === "dark" ? (
                  <SunMedium className="h-[16px] w-[16px] stroke-[2] sm:h-[17px] sm:w-[17px]" />
                ) : (
                  <Moon className="h-[16px] w-[16px] stroke-[2] sm:h-[17px] sm:w-[17px]" />
                )}
              </motion.span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              whileHover={{ y: -1 }}
              type="button"
              onClick={toggleLanguage}
              className="hidden h-10 min-w-[54px] items-center justify-center rounded-full border border-black/10 bg-white/70 px-3 text-[13px] font-medium text-black transition-all duration-300 hover:border-black/20 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:hover:border-white/20 sm:inline-flex lg:h-11 lg:min-w-[60px] lg:px-4 lg:text-[14px]"
            >
              {language === "en" ? "TR" : "EN"}
            </motion.button>

            <div ref={accountRef} className="relative hidden sm:block">
              <motion.button
                whileTap={{ scale: 0.96 }}
                whileHover={{ opacity: 0.72 }}
                type="button"
                onClick={() => setIsAccountOpen((prev) => !prev)}
                aria-label="Account"
                className="inline-flex h-10 items-center justify-center gap-1.5 px-1 text-black dark:text-white lg:gap-2"
              >
                <User className="h-[20px] w-[20px] stroke-[1.8] lg:h-[21px] lg:w-[21px]" />
                {currentUser && (
                  <span className="max-w-[110px] truncate text-[13px] font-medium lg:max-w-[130px] lg:text-[14px]">
                    {firstName}
                  </span>
                )}
                <ChevronDown className="h-[14px] w-[14px] stroke-[1.8]" />
              </motion.button>

              <AnimatePresence>
                {isAccountOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 top-[46px] min-w-[240px] overflow-hidden rounded-[22px] border border-black/10 bg-white/95 py-2 shadow-[0_22px_70px_rgba(0,0,0,0.12)] backdrop-blur-xl dark:border-white/10 dark:bg-[#111]/95"
                  >
                    {currentUser ? (
                      <>
                        <div className="border-b border-black/8 px-4 py-3 dark:border-white/10">
                          <p className="text-[12px] uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400">
                            {ui.hi}
                          </p>
                          <p className="mt-1 text-[15px] font-medium text-black dark:text-white">
                            {firstName}
                          </p>
                          <p className="truncate text-[13px] text-neutral-500 dark:text-neutral-400">
                            {currentUser.email}
                          </p>
                        </div>

                        <div className="py-1">
                          {accountMenuItems.map((item) => {
                            const Icon = item.icon;
                            return (
                              <Link
                                key={item.path}
                                to={item.path}
                                className="flex items-center gap-3 px-4 py-3 text-[14px] text-black transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
                              >
                                <Icon className="h-4 w-4" />
                                {item.label}
                              </Link>
                            );
                          })}
                        </div>

                        <div className="border-t border-black/8 pt-1 dark:border-white/10">
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 px-4 py-3 text-left text-[14px] text-black transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
                          >
                            <LogOut className="h-4 w-4" />
                            {ui.logout}
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <Link
                          to="/orders"
                          className="flex items-center gap-3 px-4 py-3 text-[14px] text-black transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
                        >
                          <Package className="h-4 w-4" />
                          {ui.orders}
                        </Link>
                        <Link
                          to="/login"
                          className="block px-4 py-3 text-[14px] text-black transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
                        >
                          {ui.login}
                        </Link>
                        <Link
                          to="/signup"
                          className="block px-4 py-3 text-[14px] text-black transition hover:bg-black/5 dark:text-white dark:hover:bg-white/5"
                        >
                          {ui.signup}
                        </Link>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.div
              whileTap={{ scale: 0.96 }}
              whileHover={{ opacity: 0.72 }}
            >
              <Link
                to="/cart"
                aria-label="Cart"
                className="relative inline-flex h-9 w-9 items-center justify-center text-black dark:text-white sm:h-10 sm:w-10"
              >
                <ShoppingBag className="h-[20px] w-[20px] stroke-[1.8] sm:h-[22px] sm:w-[22px]" />
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 inline-flex min-h-[17px] min-w-[17px] items-center justify-center rounded-full bg-black px-1 text-[9px] font-semibold text-white dark:bg-white dark:text-black sm:min-h-[18px] sm:min-w-[18px] sm:text-[10px]">
                    {cartCount}
                  </span>
                )}
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close menu backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 z-[109] bg-black/32 backdrop-blur-[3px]"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="fixed left-0 top-0 z-[110] flex h-full w-[88vw] max-w-[420px] flex-col overflow-y-auto border-r border-black/10 bg-[#f8f6f1]/98 px-4 pb-6 pt-4 shadow-[0_24px_80px_rgba(0,0,0,0.14)] backdrop-blur-xl dark:border-white/10 dark:bg-black/95 sm:w-[72vw] sm:px-6 sm:pb-8 sm:pt-6"
            >
              <div className="mb-6 flex items-center justify-between sm:mb-8">
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  whileHover={{ opacity: 0.72 }}
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-black dark:text-white"
                >
                  <X className="h-6 w-6 stroke-[1.8]" />
                </motion.button>

                <Link
                  to="/"
                  onClick={() => setIsMenuOpen(false)}
                  className="text-[26px] font-semibold tracking-[-0.09em] text-black dark:text-white sm:text-[30px]"
                >
                  OS
                </Link>

                <span className="w-10" />
              </div>

              <form
                onSubmit={handleSearchSubmit}
                className="mb-6 flex items-center gap-2 rounded-full border border-black/10 bg-white/85 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03] lg:hidden"
              >
                <Search className="h-4 w-4 stroke-[1.8] text-black/70 dark:text-white/70" />
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder={ui.search}
                  className="w-full bg-transparent text-[14px] text-black outline-none placeholder:text-black/45 dark:text-white dark:placeholder:text-white/45 sm:text-[15px]"
                />
              </form>

              <nav className="flex flex-1 flex-col">
                {menuItems.map((item, index) => {
                  const active = isMenuItemActive(item);

                  return (
                    <motion.button
                      key={item.path}
                      type="button"
                      initial={{ opacity: 0, x: -18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.24, delay: index * 0.04 }}
                      onClick={() => {
                        navigate(item.path);
                        setIsMenuOpen(false);
                      }}
                      className={`group flex items-center justify-between border-b py-4 text-left sm:py-5 ${
                        active
                          ? "border-black/18 dark:border-white/18"
                          : "border-black/8 dark:border-white/8"
                      }`}
                    >
                      <span
                        className={`text-[17px] font-medium tracking-[-0.02em] transition-all duration-300 sm:text-[19px] ${
                          active
                            ? "translate-x-1 text-black dark:text-white"
                            : "text-black/90 group-hover:translate-x-1 dark:text-white/90"
                        }`}
                      >
                        {item.label}
                      </span>

                      <span
                        className={`text-[18px] transition-all duration-300 ${
                          active
                            ? "translate-x-1 text-black dark:text-white"
                            : "text-black/30 group-hover:translate-x-1 group-hover:text-black dark:text-white/30 dark:group-hover:text-white"
                        }`}
                      >
                        →
                      </span>
                    </motion.button>
                  );
                })}
              </nav>

              <div className="mt-6 border-t border-black/10 pt-5 dark:border-white/10">
                <div className="mb-5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white/80 text-black dark:border-white/10 dark:bg-white/[0.04] dark:text-white sm:h-11 sm:w-11"
                  >
                    {theme === "dark" ? (
                      <SunMedium className="h-[16px] w-[16px] stroke-[2] sm:h-[17px] sm:w-[17px]" />
                    ) : (
                      <Moon className="h-[16px] w-[16px] stroke-[2] sm:h-[17px] sm:w-[17px]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={toggleLanguage}
                    className="inline-flex h-10 min-w-[60px] items-center justify-center rounded-full border border-black/10 bg-white/80 px-4 text-[13px] font-medium text-black dark:border-white/10 dark:bg-white/[0.04] dark:text-white sm:h-11 sm:min-w-[64px] sm:text-[14px]"
                  >
                    {language === "en" ? "TR" : "EN"}
                  </button>
                </div>

                {currentUser ? (
                  <>
                    <div className="mb-5 rounded-[22px] border border-black/10 bg-white/70 px-4 py-4 dark:border-white/10 dark:bg-white/[0.03]">
                      <p className="text-[12px] uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400">
                        {ui.hi}
                      </p>
                      <p className="mt-1 text-[15px] font-medium text-black dark:text-white sm:text-[16px]">
                        {firstName}
                      </p>
                      <p className="truncate text-[12px] text-neutral-500 dark:text-neutral-400 sm:text-[13px]">
                        {currentUser.email}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <Link
                        to="/orders"
                        onClick={() => setIsMenuOpen(false)}
                        className="block text-[14px] text-black underline underline-offset-4 dark:text-white"
                      >
                        {ui.orders}
                      </Link>
                      <Link
                        to="/favorites"
                        onClick={() => setIsMenuOpen(false)}
                        className="block text-[14px] text-black underline underline-offset-4 dark:text-white"
                      >
                        {ui.favorites}
                      </Link>
                      <Link
                        to="/profile"
                        onClick={() => setIsMenuOpen(false)}
                        className="block text-[14px] text-black underline underline-offset-4 dark:text-white"
                      >
                        {ui.personalInfo}
                      </Link>
                      <Link
                        to="/addresses"
                        onClick={() => setIsMenuOpen(false)}
                        className="block text-[14px] text-black underline underline-offset-4 dark:text-white"
                      >
                        {ui.addresses}
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="block text-[14px] text-black underline underline-offset-4 dark:text-white"
                      >
                        {ui.logout}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <Link
                      to="/orders"
                      onClick={() => setIsMenuOpen(false)}
                      className="block text-[14px] text-black underline underline-offset-4 dark:text-white"
                    >
                      {ui.orders}
                    </Link>

                    <div className="flex flex-wrap gap-4">
                      <Link
                        to="/login"
                        onClick={() => setIsMenuOpen(false)}
                        className="text-[14px] text-black underline underline-offset-4 dark:text-white"
                      >
                        {ui.login}
                      </Link>
                      <Link
                        to="/signup"
                        onClick={() => setIsMenuOpen(false)}
                        className="text-[14px] text-black underline underline-offset-4 dark:text-white"
                      >
                        {ui.signup}
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
