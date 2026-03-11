import "../../scss/main.scss";

import { initUI } from "../modules/ui.js";
import {
  fetchProducts,
  fetchCategories,
  searchProducts,
  fetchByCategory,
  sortProducts,
  filterProducts,
} from "../modules/api.js";
import {
  renderProductCard,
  renderSkeletonCards,
  renderCategoryItem,
  renderEmptyState,
  renderPaginationNumber,
} from "../modules/render.js";

const state = {
  currentPage: 1,
  limit: 9,
  total: 0,
  sortBy: "most-popular",
  search: "",
  category: "",
  title: "",
  filters: {
    minPrice: 0,
    maxPrice: 1000,
    size: "",
  },
};

const getUrlParams = () => {
  const params = new URLSearchParams(window.location.search);
  state.search = params.get("search") || "";
  state.category = params.get("category") || "";
  state.title = params.get("title") || "";
};

const updatePageTitle = () => {
  const titleEl = document.getElementById("shop-page-title");
  if (!titleEl) return;

  if (state.search) {
    titleEl.textContent = `Search: "${state.search}"`;
  } else if (state.title) {
    titleEl.textContent = state.title;
  } else if (state.category) {
    const formatted = state.category
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
    titleEl.textContent = formatted;
  } else {
    titleEl.textContent = "All Products";
  }

  const breadcrumbCurrent = document.querySelector(
    ".shop__breadcrumb .current",
  );
  if (breadcrumbCurrent) {
    breadcrumbCurrent.textContent = titleEl.textContent;
  }
};

const renderGrid = (products) => {
  const grid = document.getElementById("products-grid");
  if (!grid) return;

  if (products.length === 0) {
    grid.innerHTML = renderEmptyState();

    document
      .getElementById("clear-filters-btn")
      ?.addEventListener("click", () => {
        state.category = "";
        state.search = "";
        history.pushState(null, "", "shop.html");
        document
          .querySelectorAll('input[name="category"]')
          .forEach((i) => (i.checked = false));
        updatePageTitle();
        loadProducts();
      });
    return;
  }

  grid.innerHTML = products.map(renderProductCard).join("");
};

const renderPagination = () => {
  const totalPages = Math.ceil(state.total / state.limit);
  const numbers = document.getElementById("pagination-numbers");
  const prevBtn = document.getElementById("prev-page");
  const nextBtn = document.getElementById("next-page");

  if (!numbers) return;

  if (prevBtn) prevBtn.disabled = state.currentPage === 1;
  if (nextBtn) nextBtn.disabled = state.currentPage === totalPages;

  const pages = [];
  for (let i = 1; i <= Math.min(totalPages, 10); i++) {
    pages.push(renderPaginationNumber(i, i === state.currentPage));
  }

  if (totalPages > 10) {
    pages.push('<span class="shop__pagination-num">...</span>');
    pages.push(
      renderPaginationNumber(totalPages, totalPages === state.currentPage),
    );
  }

  numbers.innerHTML = pages.join("");

  numbers.querySelectorAll("[data-page]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.currentPage = parseInt(btn.dataset.page, 10);
      loadProducts();
    });
  });
};

const updateCount = () => {
  const el = document.getElementById("products-count");
  if (!el) return;
  const start = (state.currentPage - 1) * state.limit + 1;
  const end = Math.min(state.currentPage * state.limit, state.total);
  el.textContent = `Showing ${start}-${end} of ${state.total} Products`;
};

const loadProducts = async () => {
  const grid = document.getElementById("products-grid");
  if (!grid) return;

  grid.innerHTML = renderSkeletonCards(6);

  try {
    const skip = (state.currentPage - 1) * state.limit;
    let result;

    if (state.search) {
      result = await searchProducts(state.search, state.limit, skip);
    } else if (state.category) {
      result = await fetchByCategory(state.category, state.limit, skip);
    } else {
      result = await fetchProducts(state.limit, skip);
    }

    let { products, total } = result;

    products = filterProducts(products, state.filters);
    products = sortProducts(products, state.sortBy);

    state.total = total;

    renderGrid(products);
    renderPagination();
    updateCount();
  } catch (err) {
    console.error("Failed to load products:", err);
    grid.innerHTML =
      '<p class="py-5 text-center w-100">Failed to load products. Please try again.</p>';
  }
};

const loadCategories = async () => {
  const container = document.getElementById("category-body");
  if (!container) return;

  try {
    const categories = await fetchCategories();
    container.innerHTML = categories
      .slice(0, 10)
      .map((cat) => renderCategoryItem(cat, state.category === cat.slug))
      .join("");

    container.querySelectorAll("button[data-category]").forEach((btn) => {
      btn.addEventListener("click", () => {
        container
          .querySelectorAll(".shop__category-link")
          .forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.category = btn.dataset.category;
        state.title = "";
        state.currentPage = 1;
        updatePageTitle();
        loadProducts();
      });
    });
  } catch (err) {
    console.error("Failed to load categories:", err);
  }
};

const initPriceFilter = () => {
  const minInput = document.getElementById("price-min");
  const maxInput = document.getElementById("price-max");
  const minLabel = document.getElementById("price-min-label");
  const maxLabel = document.getElementById("price-max-label");
  const fill = document.getElementById("price-fill");

  if (!minInput || !maxInput || !minLabel || !maxLabel || !fill) return;

  const minGap = 10;
  const maxVal = parseInt(minInput.max);

  const updateSlider = (e) => {
    let minPrice = parseInt(minInput.value);
    let maxPrice = parseInt(maxInput.value);

    if (maxPrice - minPrice < minGap) {
      if (e?.target === minInput) {
        minInput.value = maxPrice - minGap;
        minPrice = parseInt(minInput.value);
      } else {
        maxInput.value = minPrice + minGap;
        maxPrice = parseInt(maxInput.value);
      }
    }

    minLabel.textContent = `$${minPrice}`;
    maxLabel.textContent = `$${maxPrice}`;

    const leftPercent = (minPrice / maxVal) * 100;
    const widthPercent = ((maxPrice - minPrice) / maxVal) * 100;

    fill.style.left = `${leftPercent}%`;
    fill.style.width = `${widthPercent}%`;

    state.filters.minPrice = minPrice;
    state.filters.maxPrice = maxPrice;
  };

  minInput.addEventListener("input", updateSlider);
  maxInput.addEventListener("input", updateSlider);

  updateSlider();
};

const initSizeFilter = () => {
  document.querySelectorAll("[data-size]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const isSelected = chip.classList.toggle("is-selected");
      chip.setAttribute("aria-pressed", isSelected);
      state.filters.size = isSelected ? chip.dataset.size : "";
      document.querySelectorAll("[data-size]").forEach((s) => {
        if (s !== chip) {
          s.classList.remove("is-selected");
          s.setAttribute("aria-pressed", "false");
        }
      });
    });
  });
};

const initApplyFilters = () => {
  document
    .getElementById("apply-filters-btn")
    ?.addEventListener("click", () => {
      state.currentPage = 1;
      loadProducts();
    });
};

const initSort = () => {
  const select = document.getElementById("sort-select");
  if (!select) return;
  select.addEventListener("change", () => {
    state.sortBy = select.value;
    loadProducts();
  });
};

const initMobileFilters = () => {
  const openBtn = document.getElementById("mobile-filter-btn");
  const drawer = document.getElementById("mobile-filters");
  const overlay = document.getElementById("mobile-filters-overlay");

  if (!openBtn || !drawer) return;

  const open = () => {
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    openBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";

    const sidebar = document.getElementById("filters-sidebar");
    const mobileContent = document.getElementById("mobile-filters-content");
    if (sidebar && mobileContent) {
      mobileContent.innerHTML = sidebar.innerHTML;
    }
  };

  const close = () => {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    openBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  openBtn.addEventListener("click", open);
  overlay?.addEventListener("click", close);
};

const init = () => {
  getUrlParams();
  updatePageTitle();
  initUI();
  loadCategories();
  loadProducts();
  initPriceFilter();
  initSizeFilter();
  initApplyFilters();
  initSort();
  initMobileFilters();

  document.getElementById("prev-page")?.addEventListener("click", () => {
    if (state.currentPage > 1) {
      state.currentPage--;
      loadProducts();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  document.getElementById("next-page")?.addEventListener("click", () => {
    const totalPages = Math.ceil(state.total / state.limit);
    if (state.currentPage < totalPages) {
      state.currentPage++;
      loadProducts();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  if (state.search) {
    const navInput = document.getElementById("navbar-search");
    if (navInput) navInput.value = state.search;
  }
};

document.addEventListener("DOMContentLoaded", init);
