
function ProductCard({
    product,
    isAuthenticated,
    isWishlisted,
    onAddToCart,
    onToggleWishlist
}) {
    return (
        <article className="product-card">
            <div className="product-image">
                {product.imageUrl ? (
                    <img
                        src={product.imageUrl}
                        alt={product.name}
                        loading="lazy"
                    />
                ) : (
                    <div className="image-placeholder">
                        No image available
                    </div>
                )}
            </div>

            <div className="product-info">
                <span className="product-category">
                    {product.category}
                </span>

                <h3>{product.name}</h3>

                <p className="product-description">
                    {product.description}
                </p>

                <div className="product-bottom">
                    <strong>
                        ₹{Number(product.price).toLocaleString("en-IN")}
                    </strong>

                    <span className="stock">
                        {product.stock > 0
                            ? `${product.stock} in stock`
                            : "Out of stock"}
                    </span>
                </div>

                <div className="product-actions">
                    <button
                        className="add-cart-button"
                        onClick={() => onAddToCart(product._id)}
                        disabled={product.stock <= 0}
                    >
                        Add to Cart
                    </button>

                    <button
                        className={`wishlist-button ${isWishlisted ? "wishlisted" : ""}`}
                        onClick={() => onToggleWishlist(product._id)}
                    >
                        {isWishlisted ? "♥ Remove Wishlist" : "♡ Wishlist"}
                    </button>
                </div>

                {!isAuthenticated && (
                    <p className="login-hint">
                        Log in to use Cart and Wishlist.
                    </p>
                )}
            </div>
        </article>
    );
}

export default ProductCard;
