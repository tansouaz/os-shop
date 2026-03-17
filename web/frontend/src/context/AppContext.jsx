import { createContext, useContext, useEffect, useMemo, useState } from "react";

const AppContext = createContext(null);

const translations = {
  en: {
    home: "Home",
    menu: "Menu",
    cart: "Cart",
    favorite: "Favorite",
    account: "Account",
    login: "Login",
    signup: "Sign Up",
    men: "Men",
    jackets: "Jackets",
    poloTshirts: "Polo T-Shirts",
    tshirts: "T-Shirts",
    trousers: "Trousers",
    shoes: "Shoes",
    heroBadge: "New Collection",
    heroTitle1: "Timeless Style",
    heroTitle2: "Modern Essentials",
    heroDesc: "Minimal pieces designed for everyday wear.",
    primaryCta: "Shop Men",
    secondaryCta: "Create Account",
  },
  tr: {
    home: "Home",
    menu: "Menu",
    cart: "Sepet",
    favorite: "Favori",
    account: "Hesap",
    login: "Giriş",
    signup: "Kayıt Ol",
    men: "Erkek",
    jackets: "Ceket",
    poloTshirts: "Polo Tişört",
    tshirts: "Tişört",
    trousers: "Pantolon",
    shoes: "Ayakkabı",
    heroBadge: "Yeni Koleksiyon",
    heroTitle1: "Zamansız Stil",
    heroTitle2: "Modern Parçalar",
    heroDesc: "Günlük kullanım için tasarlanmış minimal parçalar.",
    primaryCta: "Erkeklere Git",
    secondaryCta: "Hesap Oluştur",
  },
};

export function AppProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("language") || "en";
  });

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "light";
  });
  useEffect(() => {
    const rawUser = localStorage.getItem("user");

    let parsedUser = null;

    try {
      parsedUser = rawUser ? JSON.parse(rawUser) : null;
    } catch {
      parsedUser = null;
    }

    if (!parsedUser || !parsedUser.id) {
      localStorage.removeItem("cart");
      window.dispatchEvent(new Event("cartUpdated"));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem("theme", theme);

    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  // مهم: اگر کاربر لاگین نباشد، با هر refresh سبد پاک شود
  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      localStorage.removeItem("cart");
      window.dispatchEvent(new Event("cartUpdated"));
    }
  }, []);

  const t = translations[language] || translations.en;

  const value = useMemo(() => {
    return {
      language,
      setLanguage,
      theme,
      setTheme,
      t,
    };
  }, [language, theme, t]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useAppContext must be used inside AppProvider");
  }

  return context;
}
// import { createContext, useContext, useEffect, useMemo, useState } from "react";

// const AppContext = createContext(null);

// const translations = {
//   en: {
//     home: "Home",
//     menu: "Menu",
//     cart: "Cart",
//     favorite: "Favorite",
//     account: "Account",
//     login: "Login",
//     signup: "Sign Up",
//     men: "Men",
//     jackets: "Jackets",
//     poloTshirts: "Polo T-Shirts",
//     tshirts: "T-Shirts",
//     trousers: "Trousers",
//     shoes: "Shoes",

//     heroBadge: "New Collection",
//     heroTitle1: "Timeless Style",
//     heroTitle2: "Modern Essentials",
//     heroDesc: "Minimal pieces designed for everyday wear.",
//     primaryCta: "Shop Men",
//     secondaryCta: "Create Account",
//   },
//   tr: {
//     home: "Home",
//     menu: "Menu",
//     cart: "Sepet",
//     favorite: "Favori",
//     account: "Hesap",
//     login: "Giriş",
//     signup: "Kayıt Ol",
//     men: "Erkek",
//     jackets: "Ceket",
//     poloTshirts: "Polo Tişört",
//     tshirts: "Tişört",
//     trousers: "Pantolon",
//     shoes: "Ayakkabı",

//     heroBadge: "Yeni Koleksiyon",
//     heroTitle1: "Zamansız Stil",
//     heroTitle2: "Modern Parçalar",
//     heroDesc: "Günlük kullanım için tasarlanmış minimal parçalar.",
//     primaryCta: "Erkeklere Git",
//     secondaryCta: "Hesap Oluştur",
//   },
// };

// export function AppProvider({ children }) {
//   const [language, setLanguage] = useState(() => {
//     return localStorage.getItem("language") || "en";
//   });

//   const [theme, setTheme] = useState(() => {
//     return localStorage.getItem("theme") || "light";
//   });

//   useEffect(() => {
//     localStorage.setItem("language", language);
//   }, [language]);

//   useEffect(() => {
//     localStorage.setItem("theme", theme);

//     if (theme === "dark") {
//       document.documentElement.classList.add("dark");
//     } else {
//       document.documentElement.classList.remove("dark");
//     }
//   }, [theme]);

//   const t = translations[language] || translations.en;

//   const value = useMemo(() => {
//     return {
//       language,
//       setLanguage,
//       theme,
//       setTheme,
//       t,
//     };
//   }, [language, theme, t]);
//   useEffect(() => {
//     const user = localStorage.getItem("user");

//     if (!user) {
//       localStorage.removeItem("cart");
//       window.dispatchEvent(new Event("cartUpdated"));
//     }
//   }, []);

//   return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
// }

// export function useAppContext() {
//   const context = useContext(AppContext);

//   if (!context) {
//     throw new Error("useAppContext must be used inside AppProvider");
//   }

//   return context;
// }
