import { useState } from "react";
import { useShop } from "../context/ShopContext";

export default function AuthModal() {
  const { authModal, setAuthModal, login, signup } = useShop();
  const [email, setEmail] = useState("");

  if (!authModal.open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.trim()) {
      alert("Please enter your email.");
      return;
    }

    if (authModal.mode === "login") {
      login(email);
    } else {
      signup(email);
    }

    setEmail("");
  };

  return (
    <div
      className="modal-overlay"
      onClick={() => setAuthModal({ open: false, mode: "login" })}
    >
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <h3>{authModal.mode === "login" ? "Login" : "Sign Up"}</h3>
        <p>You need an account to use favorites.</p>

        <form onSubmit={handleSubmit}>
          <input
            className="input"
            type="email"
            placeholder="Enter email..."
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button className="primary-btn full-btn" type="submit">
            {authModal.mode === "login" ? "Login" : "Create Account"}
          </button>
        </form>

        <div className="switch-auth">
          {authModal.mode === "login" ? (
            <p>
              No account?{" "}
              <button
                className="link-btn"
                onClick={() => setAuthModal({ open: true, mode: "signup" })}
              >
                Sign Up
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{" "}
              <button
                className="link-btn"
                onClick={() => setAuthModal({ open: true, mode: "login" })}
              >
                Login
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
