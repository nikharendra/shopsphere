
function ProductFilters({ filters, setFilters, onSearch, onReset }) {
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFilters((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    return (
        <form
            className="filters"
            onSubmit={(event) => {
                event.preventDefault();
                onSearch();
            }}
        >
            <input
                type="search"
                name="keyword"
                placeholder="Search products..."
                value={filters.keyword}
                onChange={handleChange}
            />

            <input
                type="text"
                name="category"
                placeholder="Category (e.g. Electronics)"
                value={filters.category}
                onChange={handleChange}
            />

            <input
                type="number"
                name="minPrice"
                placeholder="Minimum price"
                min="0"
                value={filters.minPrice}
                onChange={handleChange}
            />

            <input
                type="number"
                name="maxPrice"
                placeholder="Maximum price"
                min="0"
                value={filters.maxPrice}
                onChange={handleChange}
            />

            <button type="submit">Search</button>
            <button type="button" className="reset-button" onClick={onReset}>
                Reset
            </button>
        </form>
    );
}

export default ProductFilters;
