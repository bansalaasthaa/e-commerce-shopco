const BASE_URL = "https://dummyjson.com";

export const fetchProducts = async (limit = 12, skip = 0, select = "") => {
  const params = new URLSearchParams({ limit, skip });
  if (select) params.set("select", select);
  const res = await fetch(`${BASE_URL}/products?${params}`);
  if (!res.ok) throw new Error(`Failed to fetch products: ${res.status}`);
  return res.json();
};

export const fetchProduct = async (id) => {
  const res = await fetch(`${BASE_URL}/products/${id}`);
  if (!res.ok) throw new Error(`Product not found: ${id}`);
  return res.json();
};

export const searchProducts = async (query, limit = 12, skip = 0) => {
  const params = new URLSearchParams({ q: query, limit, skip });
  const res = await fetch(`${BASE_URL}/products/search?${params}`);
  if (!res.ok) throw new Error(`Search failed: ${res.status}`);
  return res.json();
};

export const fetchByCategory = async (category, limit = 12, skip = 0) => {
  const params = new URLSearchParams({ limit, skip });
  const res = await fetch(
    `${BASE_URL}/products/category/${encodeURIComponent(category)}?${params}`,
  );
  if (res.status === 404) return { products: [], total: 0, skip, limit };
  if (!res.ok) throw new Error(`Category fetch failed: ${res.status}`);
  return res.json();
};

export const fetchCategories = async () => {
  const res = await fetch(`${BASE_URL}/products/categories`);
  if (!res.ok) throw new Error(`Categories fetch failed: ${res.status}`);
  return res.json();
};

export const sortProducts = (products, sortBy) => {
  const sorted = [...products];
  switch (sortBy) {
    case "low-price":
      return sorted.sort((a, b) => a.price - b.price);
    case "high-price":
      return sorted.sort((a, b) => b.price - a.price);
    case "top-rating":
      return sorted.sort((a, b) => b.rating - a.rating);
    case "newest":
      return sorted.sort(
        (a, b) =>
          new Date(b.meta?.createdAt || 0) - new Date(a.meta?.createdAt || 0),
      );
    default:
      return sorted.sort((a, b) => b.rating - a.rating);
  }
};

export const mapDimensionToSize = (val) => {
  if (!val) return "Medium";
  if (val <= 5) return "XX-Small";
  if (val <= 10) return "X-Small";
  if (val <= 15) return "Small";
  if (val <= 20) return "Medium";
  if (val <= 25) return "Large";
  if (val <= 30) return "X-Large";
  if (val <= 35) return "XX-Large";
  if (val <= 40) return "3X-Large";
  return "4X-Large";
};

export const getSizesForProduct = (product) => {
  if (!product.dimensions) return ["Medium"];
  const { width, height, depth } = product.dimensions;
  const sizeSet = new Set();
  [width, height, depth].forEach((val) => {
    if (val) sizeSet.add(mapDimensionToSize(val));
  });
  const sizeOrder = [
    "XX-Small",
    "X-Small",
    "Small",
    "Medium",
    "Large",
    "X-Large",
    "XX-Large",
    "3X-Large",
    "4X-Large",
  ];
  return Array.from(sizeSet).sort(
    (a, b) => sizeOrder.indexOf(a) - sizeOrder.indexOf(b),
  );
};

export const fetchReviews = async (limit = 6) => {
  const params = new URLSearchParams({ limit });
  const res = await fetch(`${BASE_URL}/comments?${params}`);
  if (!res.ok) throw new Error(`Failed to fetch reviews: ${res.status}`);
  const data = await res.json();
  return data.comments.map((c) => ({
    reviewerName: c.user?.fullName || "Anonymous",
    rating: Math.min(5, Math.max(1, Math.round((c.likes / 10) * 5) || 5)),
    comment: c.body,
    date: new Date().toISOString(),
  }));
};

export const filterProducts = (products, filters = {}) => {
  return products.filter((p) => {
    if (filters.minPrice !== undefined && p.price < filters.minPrice)
      return false;
    if (filters.maxPrice !== undefined && p.price > filters.maxPrice)
      return false;
    if (filters.category && p.category !== filters.category) return false;
    if (filters.size && !getSizesForProduct(p).includes(filters.size))
      return false;
    return true;
  });
};
