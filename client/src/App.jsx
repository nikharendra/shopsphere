import { useCallback, useEffect, useState } from "react";
import ProductCard from "./components/ProductCard";
import ProductFilters from "./components/ProductFilters";
import AuthForm from "./components/AuthForm";
import {
  getProducts,
  getCurrentUser,
  getToken,
  logoutUser,
  getCart,
  addToCart,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  updateCartItem,
removeFromCart,
createCheckoutOrder,
verifyPayment,
getOrders,
getDashboardStats,
} from "./services/api";
import "./App.css";


const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        if (window.Razorpay) {
            resolve(true);
            return;
        }

        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";

        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);

        document.body.appendChild(script);
    });
};

const initialFilters = {
  keyword: "",
  category: "",
  minPrice: "",
  maxPrice: "",
};

function App() {
  const [filters, setFilters] = useState(initialFilters);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [actionMessage, setActionMessage] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [orders, setOrders] = useState([]);
const [dashboardStats, setDashboardStats] = useState(null);
const [ordersLoading, setOrdersLoading] = useState(false);


const loadOrdersDashboard = useCallback(async () => {
    try {
        setOrdersLoading(true);

        const [ordersData, statsData] = await Promise.all([
            getOrders(),
            getDashboardStats()
        ]);

        setOrders(ordersData.orders || []);
        setDashboardStats(statsData.stats || null);
    } catch (err) {
        setActionMessage(err.message || "Unable to load order history");
    } finally {
        setOrdersLoading(false);
    }
}, []);


  const loadShoppingData = useCallback(async () => {
    try {
      const [cartData, wishlistData] = await Promise.all([
        getCart(),
        getWishlist(),
      ]);

      setCart(cartData.cart?.items || []);
      setWishlist(
        (wishlistData.wishlist?.products || []).map((product) => product._id),
      );
    } catch (err) {
      setActionMessage(err.message || "Unable to load shopping data");
    }
  }, []);

  const handleAddToCart = async (productId) => {
    if (!user) {
      setActionMessage("Please log in to add products to your cart.");
      return;
    }

    try {
      const data = await addToCart(productId, 1);
      setCart(data.cart.items || []);
      setActionMessage(data.message);
    } catch (err) {
      setActionMessage(err.message);
    }
  };

  const handleToggleWishlist = async (productId) => {
    if (!user) {
      setActionMessage("Please log in to use your wishlist.");
      return;
    }

    try {
      if (wishlist.includes(productId)) {
        await removeFromWishlist(productId);
        setWishlist((previous) => previous.filter((id) => id !== productId));
        setActionMessage("Product removed from wishlist");
      } else {
        await addToWishlist(productId);
        setWishlist((previous) => [...previous, productId]);
        setActionMessage("Product added to wishlist");
      }
    } catch (err) {
      setActionMessage(err.message);
    }
  };

  const loadProducts = useCallback(async (searchFilters = {}) => {
    try {
      setLoading(true);
      setError("");

      const data = await getProducts(searchFilters);
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message || "Unable to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  // Restore the logged-in session
  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      if (!getToken()) {
        setAuthLoading(false);
        return;
      }

      try {
        const data = await getCurrentUser();

        if (!cancelled) {
    setUser(data.user);
await Promise.all([
    loadShoppingData(),
    loadOrdersDashboard()
]);
}
      } catch {
        logoutUser();
      } finally {
        if (!cancelled) {
          setAuthLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, [loadShoppingData, loadOrdersDashboard]);

  const handleUpdateQuantity = async (productId, quantity) => {
    try {
        const data = await updateCartItem(productId, quantity);
        setCart(data.cart.items || []);
        setActionMessage("Cart updated successfully");
    } catch (err) {
        setActionMessage(err.message);
    }
};

const handleRemoveFromCart = async (productId) => {
    try {
        const data = await removeFromCart(productId);
        setCart(data.cart.items || []);
        setActionMessage("Product removed from cart");
    } catch (err) {
        setActionMessage(err.message);
    }
};



  // Load products
  // Load initial products
  useEffect(() => {
    let cancelled = false;

    const fetchInitialProducts = async () => {
      try {
        const data = await getProducts();

        if (!cancelled) {
          setProducts(data.products || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load products");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchInitialProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearch = () => {
    if (
      filters.minPrice !== "" &&
      filters.maxPrice !== "" &&
      Number(filters.minPrice) > Number(filters.maxPrice)
    ) {
      setError("Minimum price cannot exceed maximum price");
      return;
    }

    loadProducts(filters);
  };

  const handleReset = () => {
    setFilters(initialFilters);
    loadProducts();
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const handleAuthenticated = async (authenticatedUser) => {
    setUser(authenticatedUser);
    setActionMessage("");

    try {
        await Promise.all([
    loadShoppingData(),
    loadOrdersDashboard()
]);
    } catch (err) {
        setActionMessage(err.message || "Unable to load shopping data");
    }
};


const handleCheckout = async () => {
    if (!user || cart.length === 0) {
        setActionMessage("Please log in and add products to your cart.");
        return;
    }

    try {
        setCheckoutLoading(true);
        setActionMessage("");

        const scriptLoaded = await loadRazorpayScript();

        if (!scriptLoaded) {
            throw new Error("Unable to load Razorpay Checkout");
        }

        // Backend calculates the actual cart amount.
        const checkout = await createCheckoutOrder();

        const options = {
            key: checkout.keyId,
            amount: checkout.amount,
            currency: checkout.currency,
            name: "ShopSphere",
            description: "E-commerce purchase",
            order_id: checkout.razorpayOrderId,

            handler: async (response) => {
                try {
                    const result = await verifyPayment({
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature
                    });

                    setCart([]);
await loadOrdersDashboard();
setActionMessage(
    result.message || "Payment successful!"
);
                } catch (error) {
                    setActionMessage(
                        error.message || "Payment verification failed"
                    );
                }
            },

            modal: {
                ondismiss: () => {
                    setActionMessage("Checkout was cancelled.");
                }
            },

            theme: {
                color: "#2563eb"
            }
        };

        const razorpay = new window.Razorpay(options);

        razorpay.on("payment.failed", (response) => {
            setActionMessage(
                response.error?.description || "Payment failed"
            );
        });

        razorpay.open();
    } catch (error) {
        setActionMessage(error.message || "Unable to start checkout");
    } finally {
        setCheckoutLoading(false);
    }
};


const handleLogout = () => {
    logoutUser();
    setUser(null);
    setCart([]);
    setWishlist([]);
    setActionMessage("");
    setOrders([]);
setDashboardStats(null);
};
  if (authLoading) {
    return <p className="status-message">Checking your session...</p>;
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="navbar-content">
          <h1 className="brand">ShopSphere</h1>
          <span className="nav-tagline">Your shopping destination</span>
          {user && <span className="cart-count">🛒 Cart ({cartCount})</span>}

          <div className="nav-auth">
            {user ? (
              <>
                <span>
                  {user.name} ({user.role})
                </span>
                <button onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <span>Guest</span>
            )}
          </div>
        </div>
      </header>

      <main className="container">
        {actionMessage && <div className="action-message">{actionMessage}</div>}
        {!user && <AuthForm onAuthenticated={handleAuthenticated} />}

        <section className="hero-section">
          <p className="eyebrow">WELCOME TO SHOPSPHERE</p>
          <h2>Discover products you'll love.</h2>
          <p>Browse our collection and find what you need.</p>
        </section>


{user && (
    <>
        <section className="dashboard-section">
            <h2>{user.role} Dashboard</h2>

            {dashboardStats && (
                <div className="dashboard-cards">
                    <article className="dashboard-card">
                        <h3>Total Orders</h3>
                        <p>{dashboardStats.totalOrders}</p>
                    </article>

                    <article className="dashboard-card">
                        <h3>Paid Orders</h3>
                        <p>{dashboardStats.paidOrders}</p>
                    </article>

                    <article className="dashboard-card">
                        <h3>Revenue</h3>
                        <p>
                            ₹{Number(dashboardStats.totalRevenue).toLocaleString("en-IN")}
                        </p>
                    </article>
                </div>
            )}
        </section>

        <section className="orders-section">
            <h2>
                {user.role === "User" ? "My Orders" : "Orders"}
            </h2>

            {ordersLoading && <p>Loading orders...</p>}

            {!ordersLoading && orders.length === 0 && (
                <p>No orders found yet.</p>
            )}

            {!ordersLoading && orders.map((order) => {
                const visibleItems = user.role === "Sales Person"
                    ? order.items.filter(
                        item => String(item.seller) === String(user._id)
                    )
                    : order.items;

                return (
                    <article className="order-card" key={order._id}>
                        <div className="order-header">
                            <strong>
                                Order #{order._id.slice(-8)}
                            </strong>
                            <span>
                                {new Date(order.createdAt).toLocaleDateString("en-IN")}
                            </span>
                        </div>

                        {user.role === "Admin" && (
                            <p>
                                Customer: {order.user?.name} ({order.user?.email})
                            </p>
                        )}

                        <div className="order-products">
                            {visibleItems.map((item, index) => (
                                <p key={`${order._id}-${index}`}>
                                    {item.productName} × {item.quantity}
                                    {" — "}₹{item.price}
                                </p>
                            ))}
                        </div>

                        <p>
                            Total: <strong>₹{order.totalAmount.toLocaleString("en-IN")}</strong>
                        </p>

                        <p>
                            Payment: <strong>{order.paymentStatus}</strong>
                        </p>

                        <p>
                            Order Status: <strong>{order.orderStatus}</strong>
                        </p>
                    </article>
                );
            })}
        </section>
    </>
)}


        {user && (
    <section className="cart-section">
        <h2>Your Shopping Cart ({cartCount})</h2>

        {cart.length === 0 ? (
            <p>Your cart is empty.</p>
        ) : (
            <div className="cart-items">
                {cart.map((item) => (
                    <article
                        className="cart-item"
                        key={item.product._id}
                    >
                        <div>
                            <h3>{item.product.name}</h3>
                            <p>
                                ₹{Number(item.product.price).toLocaleString("en-IN")}
                            </p>
                        </div>

                        <div className="cart-quantity">
                            <button
                                onClick={() =>
                                    handleUpdateQuantity(
                                        item.product._id,
                                        item.quantity - 1
                                    )
                                }
                                disabled={item.quantity <= 1}
                            >
                                −
                            </button>

                            <span>{item.quantity}</span>

                            <button
                                onClick={() =>
                                    handleUpdateQuantity(
                                        item.product._id,
                                        item.quantity + 1
                                    )
                                }
                                disabled={item.quantity >= item.product.stock}
                            >
                                +
                            </button>
                        </div>

                        <button
                            className="remove-cart-button"
                            onClick={() =>
                                handleRemoveFromCart(item.product._id)
                            }
                        >
                            Remove
                        </button>
                    </article>
                ))}
            </div>
        )}


<div className="cart-checkout">
    <h3>
        Total: ₹
        {cart.reduce(
            (total, item) =>
                total + Number(item.product.price) * item.quantity,
            0
        ).toLocaleString("en-IN")}
    </h3>

    <button
        onClick={handleCheckout}
        disabled={cart.length === 0 || checkoutLoading}
    >
        {checkoutLoading ? "Processing..." : "Proceed to Checkout"}
    </button>
</div>

    </section>
)}

        <section className="catalog-section">
          <div className="section-heading">
            <div>
              <h2>Our Products</h2>
              <p>Explore our latest collection.</p>
            </div>

            {!loading && (
              <span className="product-count">{products.length} products</span>
            )}
          </div>

          <ProductFilters
            filters={filters}
            setFilters={setFilters}
            onSearch={handleSearch}
            onReset={handleReset}
          />

          {loading && <p className="status-message">Loading products...</p>}

          {!loading && error && (
            <div className="error-message">
              {error}
              <button onClick={() => loadProducts(filters)}>Retry</button>
            </div>
          )}

          {!loading && !error && products.length === 0 && (
            <div className="empty-state">
              <h3>No products found</h3>
              <p>Try another search or reset your filters.</p>
            </div>
          )}

          {!loading && !error && products.length > 0 && (
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  isAuthenticated={Boolean(user)}
                  isWishlisted={wishlist.includes(product._id)}
                  onAddToCart={handleAddToCart}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        &copy; {new Date().getFullYear()} ShopSphere. All rights reserved.
      </footer>
    </div>
  );
}

export default App;
