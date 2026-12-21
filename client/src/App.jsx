import { useEffect, useState } from 'react';
import api from './api';
import AuthForm from './AuthForm';
import './App.css';

function App() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cart, setCart] = useState([]);
  const [showAuth, setShowAuth] = useState(false);
  const [address, setAddress] = useState('');
  const [placing, setPlacing] = useState(false);
  const [orderMsg, setOrderMsg] = useState({ type: '', text: '' });
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  });

  const loadProducts = () => {
    setLoading(true);
    api
      .get('/products', { params: { search } })
      .then((res) => {
        setProducts(res.data);
        setError('');
      })
      .catch(() => setError('Could not load products'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, [search]);

  const handleAuth = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    setShowAuth(false);
    setOrderMsg({ type: '', text: '' });
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const addToCart = (product) => {
    setOrderMsg({ type: '', text: '' });
    setCart((prev) => {
      const found = prev.find((i) => i._id === product._id);
      if (found) {
        if (found.quantity >= product.stock) return prev;
        return prev.map((i) =>
          i._id === product._id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const changeQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i._id === id
            ? { ...i, quantity: Math.min(i.stock, i.quantity + delta) }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const placeOrder = async () => {
    setOrderMsg({ type: '', text: '' });
    if (!user) {
      setShowAuth(true);
      setOrderMsg({ type: 'error', text: 'Please login to place an order' });
      return;
    }
    if (!address.trim()) {
      setOrderMsg({ type: 'error', text: 'Please enter your address' });
      return;
    }
    setPlacing(true);
    try {
      const items = cart.map((i) => ({ product: i._id, quantity: i.quantity }));
      const res = await api.post('/orders', { items, address });
      setOrderMsg({
        type: 'success',
        text: `Order placed! Total: ₹${res.data.total}`,
      });
      setCart([]);
      setAddress('');
      loadProducts();
    } catch (err) {
      setOrderMsg({
        type: 'error',
        text: err.response?.data?.message || 'Could not place order',
      });
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1>Frigga Shop</h1>
        {user ? (
          <div>
            Hi, {user.name}{' '}
            <button className="btn" onClick={logout}>
              Logout
            </button>
          </div>
        ) : (
          <button className="btn" onClick={() => setShowAuth(true)}>
            Login / Register
          </button>
        )}
      </div>

      {showAuth && !user && (
        <div>
          <AuthForm onSuccess={handleAuth} />
          <p className="link" onClick={() => setShowAuth(false)}>
            Cancel
          </p>
        </div>
      )}

      <div className="layout">
        <div className="main">
          <input
            className="search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {loading && <p>Loading...</p>}
          {error && <p className="error">{error}</p>}
          <div className="grid">
            {products.map((p) => (
              <div className="card" key={p._id}>
                <img src={p.image} alt={p.name} />
                <h3>{p.name}</h3>
                <p>₹{p.price}</p>
                <small>
                  {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
                </small>
                <button
                  className="btn"
                  disabled={p.stock === 0}
                  onClick={() => addToCart(p)}
                >
                  Add to cart
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="cart">
          <h2>Your Cart</h2>
          {cart.length === 0 && <p>Your cart is empty.</p>}
          {cart.map((i) => (
            <div className="cart-item" key={i._id}>
              <span>{i.name}</span>
              <div>
                <button onClick={() => changeQty(i._id, -1)}>-</button>
                <b> {i.quantity} </b>
                <button onClick={() => changeQty(i._id, 1)}>+</button>
              </div>
              <span>₹{i.price * i.quantity}</span>
            </div>
          ))}
          {cart.length > 0 && (
            <>
              <h3>Total: ₹{total}</h3>
              <textarea
                className="address"
                placeholder="Delivery address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <button
                className="btn"
                onClick={placeOrder}
                disabled={placing}
              >
                {placing ? 'Placing...' : 'Place Order'}
              </button>
            </>
          )}
          {orderMsg.text && (
            <p className={orderMsg.type === 'error' ? 'error' : 'success'}>
              {orderMsg.text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;