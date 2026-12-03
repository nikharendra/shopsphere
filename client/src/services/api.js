
const API_URL = import.meta.env.VITE_API_URL;
const TOKEN_KEY = "shopsphere_token";

// JWT helpers
export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const saveToken = (token) => {
    localStorage.setItem(TOKEN_KEY, token);
};

export const clearToken = () => {
    localStorage.removeItem(TOKEN_KEY);
};

// Reusable API request function
const apiRequest = async (endpoint, options = {}) => {
    const token = getToken();

    const headers = {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
    };

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    });

    const data = response.status === 204
        ? {}
        : await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
};

// Authentication
export const loginUser = async (credentials) => {
    const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials)
    });

    saveToken(data.token);
    return data;
};

export const registerUser = async (userData) => {
    const data = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(userData)
    });

    saveToken(data.token);
    return data;
};

export const getCurrentUser = () => apiRequest("/auth/me");

export const logoutUser = () => clearToken();

// Products
export const getProducts = async (filters = {}) => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
        if (value !== "" && value !== undefined && value !== null) {
            params.append(key, value);
        }
    });

    const query = params.toString();

    return apiRequest(`/products${query ? `?${query}` : ""}`);
};

// Cart
export const getCart = () => apiRequest("/cart");

export const addToCart = (productId, quantity = 1) =>
    apiRequest("/cart/add", {
        method: "POST",
        body: JSON.stringify({ productId, quantity })
    });

export const updateCartItem = (productId, quantity) =>
    apiRequest(`/cart/${productId}`, {
        method: "PUT",
        body: JSON.stringify({ quantity })
    });

export const removeFromCart = (productId) =>
    apiRequest(`/cart/${productId}`, {
        method: "DELETE"
    });

// Wishlist
export const getWishlist = () => apiRequest("/wishlist");

export const addToWishlist = (productId) =>
    apiRequest(`/wishlist/${productId}`, {
        method: "POST"
    });

export const removeFromWishlist = (productId) =>
    apiRequest(`/wishlist/${productId}`, {
        method: "DELETE"
    });



// Razorpay checkout
export const createCheckoutOrder = () =>
    apiRequest("/orders/create-checkout", {
        method: "POST"
    });

export const verifyPayment = (paymentDetails) =>
    apiRequest("/orders/verify-payment", {
        method: "POST",
        body: JSON.stringify(paymentDetails)
    });


// Orders and dashboard
export const getOrders = () => apiRequest("/orders");

export const getDashboardStats = () =>
    apiRequest("/orders/dashboard-stats");

export default apiRequest;
