import { createContext, useContext, useMemo, useState, useEffect } from "react";

const ShopContext = createContext();

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() => {
    return JSON.parse(localStorage.getItem("cart")) || [];
  });

  const [favorites, setFavorites] = useState(() => {
    return JSON.parse(localStorage.getItem("favorites")) || [];
  });

  const [user, setUser] = useState(() => {
    return JSON.parse(localStorage.getItem("user")) || null;
  });

  const [addToCartModal, setAddToCartModal] = useState({
    open: false,
    product: null,
  });

  const [authModal, setAuthModal] = useState({
    open: false,
    mode: "login",
  });

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("user", JSON.stringify(user));
  }, [user]);

  const addToCart = ({ product, size, quantity }) => {
    if (!size || !quantity || quantity < 1) {
      alert("Please select size and quantity.");
      return false;
    }

    const existingIndex = cart.findIndex(
      (item) => item.id === product.id && item.size === size,
    );

    if (existingIndex !== -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += Number(quantity);
      setCart(updated);
    } else {
      setCart([
        ...cart,
        {
          id: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          size,
          quantity: Number(quantity),
        },
      ]);
    }

    setAddToCartModal({
      open: true,
      product,
    });

    return true;
  };

  const removeFromCart = (id, size) => {
    setCart((prev) =>
      prev.filter((item) => !(item.id === id && item.size === size)),
    );
  };

  const updateCartQty = (id, size, quantity) => {
    if (quantity < 1) return;
    setCart((prev) =>
      prev.map((item) =>
        item.id === id && item.size === size
          ? { ...item, quantity: Number(quantity) }
          : item,
      ),
    );
  };

  const toggleFavorite = (product) => {
    if (!user) {
      setAuthModal({ open: true, mode: "login" });
      return;
    }

    const exists = favorites.find((item) => item.id === product.id);
    if (exists) {
      setFavorites((prev) => prev.filter((item) => item.id !== product.id));
    } else {
      setFavorites((prev) => [...prev, product]);
    }
  };

  const isFavorite = (id) => favorites.some((item) => item.id === id);

  const login = (email) => {
    setUser({ email });
    setAuthModal({ open: false, mode: "login" });
  };

  const signup = (email) => {
    setUser({ email });
    setAuthModal({ open: false, mode: "signup" });
  };

  const logout = () => {
    setUser(null);
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const favoritesCount = favorites.length;

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );

  return (
    <ShopContext.Provider
      value={{
        cart,
        favorites,
        user,
        addToCart,
        removeFromCart,
        updateCartQty,
        toggleFavorite,
        isFavorite,
        login,
        signup,
        logout,
        cartCount,
        favoritesCount,
        cartTotal,
        addToCartModal,
        setAddToCartModal,
        authModal,
        setAuthModal,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  return useContext(ShopContext);
}
