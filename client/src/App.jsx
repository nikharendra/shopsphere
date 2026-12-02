
import { useCallback, useEffect, useState } from "react";
import ProductCard from "./components/ProductCard";
import ProductFilters from "./components/ProductFilters";
import { getProducts } from "./services/api";
import "./App.css";

const initialFilters = {
    keyword: "",
    category: "",
    minPrice: "",
    maxPrice: ""
};

function App() {
    const [filters, setFilters] = useState(initialFilters);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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

    return (
        <div className="app">
            <header className="navbar">
                <div className="navbar-content">
                    <h1 className="brand">ShopSphere</h1>
                    <span className="nav-tagline">Your shopping destination</span>
                </div>
            </header>

            <main className="container">
                <section className="hero-section">
                    <p className="eyebrow">WELCOME TO SHOPSPHERE</p>
                    <h2>Discover products you'll love.</h2>
                    <p>Browse our collection and find what you need.</p>
                </section>

                <section className="catalog-section">
                    <div className="section-heading">
                        <div>
                            <h2>Our Products</h2>
                            <p>Explore our latest collection.</p>
                        </div>

                        {!loading && (
                            <span className="product-count">
                                {products.length} products
                            </span>
                        )}
                    </div>

                    <ProductFilters
                        filters={filters}
                        setFilters={setFilters}
                        onSearch={handleSearch}
                        onReset={handleReset}
                    />

                    {loading && (
                        <p className="status-message">Loading products...</p>
                    )}

                    {!loading && error && (
                        <div className="error-message">
                            {error}
                            <button onClick={() => loadProducts(filters)}>
                                Retry
                            </button>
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
                                />
                            ))}
                        </div>
                    )}
                </section>
            </main>

            <footer className="footer">
                © {new Date().getFullYear()} ShopSphere. All rights reserved.
            </footer>
        </div>
    );
}

export default App;
