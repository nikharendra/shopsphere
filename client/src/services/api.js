
const API_URL = import.meta.env.VITE_API_URL;

// Reusable API request function
const apiRequest = async (endpoint, options = {}) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            ...(options.headers || {})
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
};

// Fetch products with optional search and filters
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

export default apiRequest;
