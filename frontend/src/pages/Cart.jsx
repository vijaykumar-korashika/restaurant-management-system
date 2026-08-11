import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import api from "../api/axios";

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, clearCart, totalItems, totalPrice } = useCart();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const navigate = useNavigate();

  const handlePlaceOrder = async () => {
    setError("");
    setPlacing(true);
    try {
      const res = await api.post("/api/orders/", {
        items: cart.map((i) => ({ menu_item_id: i.id, quantity: i.quantity })),
      });
      setConfirmedOrder(res.data);
      clearCart();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not place order.");
    } finally {
      setPlacing(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="cart-page">
        <div className="order-confirmed">
          <h2>Order placed 🎉</h2>
          <p>Order #{confirmedOrder.id} — status: <strong>{confirmedOrder.status}</strong></p>
          <div className="order-summary-box">
            {confirmedOrder.items.map((i) => (
              <div key={i.id} className="order-summary-row">
                <span>{i.item_name} × {i.quantity}</span>
                <span>₹{i.subtotal.toFixed(2)}</span>
              </div>
            ))}
            <div className="order-summary-total">
              <span>Total</span>
              <span>₹{confirmedOrder.total_price.toFixed(2)}</span>
            </div>
          </div>
          <button className="auth-submit" style={{ maxWidth: 200 }} onClick={() => navigate("/menu")}>
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="menu-hero">
        <span className="auth-eyebrow">Review & Confirm</span>
        <h1>Your Cart</h1>
        <p>{totalItems === 0 ? "Nothing here yet." : `${totalItems} item(s) in your cart`}</p>
      </div>

      {error && <div className="auth-alert">{error}</div>}

      {cart.length === 0 ? (
        <p className="menu-empty">Your cart is empty — go add some dishes from the menu.</p>
      ) : (
        <>
          <div className="cart-list">
            {cart.map((item) => (
              <div key={item.id} className="cart-row">
                <div className="cart-row-info">
                  <h3>{item.name}</h3>
                  <span>₹{item.price} each</span>
                </div>
                <div className="cart-row-qty">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                </div>
                <div className="cart-row-subtotal">₹{(item.price * item.quantity).toFixed(2)}</div>
                <button className="cart-row-remove" onClick={() => removeFromCart(item.id)}>✕</button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <div className="order-summary-row">
              <span>Items ({totalItems})</span>
              <span>₹{totalPrice.toFixed(2)}</span>
            </div>
            <div className="order-summary-total">
              <span>Total</span>
              <span>₹{totalPrice.toFixed(2)}</span>
            </div>
            <button className="auth-submit" onClick={handlePlaceOrder} disabled={placing}>
              {placing ? "Placing order…" : "Place order"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}