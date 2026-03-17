import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Cart from "./pages/Cart";
import FavoritesPage from "./pages/FavoritesPage";
import Login from "./pages/Login";
import Men from "./pages/Men";
import Signup from "./pages/Signup";
import Orders from "./pages/Orders";
import Profile from "./pages/Profile";
import Addresses from "./pages/Addresses";
import Checkout from "./pages/Checkout";
import GuestCheckout from "./pages/GuestCheckout";
import OrderSuccess from "./pages/OrderSuccess";
import Payment from "./pages/Payment";
import AddressForm from "./pages/AddressForm";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/favorites" element={<FavoritesPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/men" element={<Men />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/addresses" element={<Addresses />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/checkout/guest" element={<GuestCheckout />} />
      <Route path="/order-success/:orderNumber" element={<OrderSuccess />} />
      <Route path="/payment" element={<Payment />} />{" "}
      <Route path="/addresses/new" element={<AddressForm />} />
      <Route path="/addresses/edit/:id" element={<AddressForm />} />
    </Routes>
  );
}
