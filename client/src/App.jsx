import { useState } from "react";

const products = [
  { id: 1, name: "T-shirt", price: 499, emoji: "👕" },
  { id: 2, name: "Shoes", price: 1299, emoji: "👟" },
  { id: 3, name: "Backpack", price: 899, emoji: "🎒" },
  { id: 4, name: "Watch", price: 1599, emoji: "⌚" },
];

export default function App() {
  const [cart, setCart] = useState([]);

  function addToCart(product) {
    setCart((currentCart) => [...currentCart, product]);
  }

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <h1>🛍️ My Shop</h1>
        <div>Cart: {cart.length} items</div>
      </header>

      <h2>Products</h2>

      <section style={styles.products}>
        {products.map((product) => (
          <article key={product.id} style={styles.card}>
            <div style={styles.emoji}>{product.emoji}</div>
            <h3>{product.name}</h3>
            <p>₹{product.price}</p>
            <button onClick={() => addToCart(product)}>Add to cart</button>
          </article>
        ))}
      </section>

      <section style={styles.cart}>
        <h2>Your cart</h2>
        {cart.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          <>
            {cart.map((item, index) => (
              <p key={`${item.id}-${index}`}>
                {item.name} — ₹{item.price}
              </p>
            ))}
            <strong>Total: ₹{total}</strong>
          </>
        )}
      </section>
    </main>
  );
}

const styles = {
  page: {
    maxWidth: "900px",
    margin: "30px auto",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
    color: "#222",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#f2f2f2",
    padding: "12px 20px",
    borderRadius: "10px",
  },
  products: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "16px",
  },
  card: {
    padding: "18px",
    border: "1px solid #ddd",
    borderRadius: "10px",
    textAlign: "center",
  },
  emoji: { fontSize: "48px" },
  cart: {
    marginTop: "28px",
    padding: "18px",
    background: "#f7f7f7",
    borderRadius: "10px",
  },
};