import { useState } from "react";
import { useShop } from "../context/ShopContext";

export default function ProductCard({ product }) {
  const { addToCart, toggleFavorite, isFavorite } = useShop();
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  const handleAdd = () => {
    if (!selectedSize) {
      alert("Please select a size.");
      return;
    }

    if (!quantity || quantity < 1) {
      alert("Please select quantity.");
      return;
    }

    addToCart({
      product,
      size: selectedSize,
      quantity,
    });
  };

  return (
    <div className="product-card">
      <img src={product.image} alt={product.title} className="product-image" />

      <div className="product-info">
        <h3>{product.title}</h3>
        <p className="price">${product.price}</p>

        <div className="sizes">
          {product.sizes.map((size) => (
            <button
              key={size}
              className={`size-btn ${selectedSize === size ? "active" : ""}`}
              onClick={() => setSelectedSize(size)}
            >
              {size}
            </button>
          ))}
        </div>

        <div className="qty-row">
          <label>Qty:</label>
          <input
            type="number"
            min="1"
            value={quantity}
            className="qty-input"
            onChange={(e) => setQuantity(Number(e.target.value))}
          />
        </div>

        <div className="card-actions">
          <button className="primary-btn" onClick={handleAdd}>
            Add
          </button>

          <button
            className="outline-btn"
            onClick={() => toggleFavorite(product)}
          >
            {isFavorite(product.id) ? "♥ Favorited" : "♡ Favorite"}
          </button>
        </div>
      </div>
    </div>
  );
}
