import { useNavigate } from "react-router-dom";
import { useShop } from "../context/ShopContext";

export default function AddToCartModal() {
  const { addToCartModal, setAddToCartModal } = useShop();
  const navigate = useNavigate();

  if (!addToCartModal.open) return null;

  return (
    <div
      className="modal-overlay"
      onClick={() => setAddToCartModal({ open: false, product: null })}
    >
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <h3>Added to cart</h3>
        <p>Your item has been added successfully.</p>

        <div className="modal-actions">
          <button
            className="outline-btn"
            onClick={() => setAddToCartModal({ open: false, product: null })}
          >
            Continue Shopping
          </button>

          <button
            className="primary-btn"
            onClick={() => {
              setAddToCartModal({ open: false, product: null });
              navigate("/cart");
            }}
          >
            View Cart
          </button>
        </div>
      </div>
    </div>
  );
}
