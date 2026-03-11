import "../../scss/main.scss";

import { initUI, showToast } from "../modules/ui.js";
import {
  fetchProduct,
  fetchProducts,
  getSizesForProduct,
} from "../modules/api.js";
import {
  renderProductCard,
  renderReviewCard,
  renderProductInfo,
} from "../modules/render.js";
import { addToCart } from "../modules/cart.js";

const state = {
  product: null,
  selectedSize: "",
  quantity: 1,
};

const getProductId = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
};

const displayProductInfo = () => {
  const { product } = state;
  if (!product) return;

  const layout = document.getElementById("product-layout");
  if (!layout) return;

  const sizes = getSizesForProduct(product);
  state.selectedSize = sizes[0];

  layout.innerHTML = renderProductInfo({
    ...product,
    sizes,
    quantity: state.quantity,
  });

  bindProductEvents();
};

const bindProductEvents = () => {
  const { product } = state;

  document.querySelectorAll(".product__thumb").forEach((thumb) => {
    thumb.addEventListener("click", () => {
      const src = thumb.dataset.image;
      const mainImg = document.getElementById("main-product-image");
      if (mainImg) mainImg.src = src;

      document.querySelectorAll(".product__thumb").forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-pressed", "false");
      });
      thumb.classList.add("is-active");
      thumb.setAttribute("aria-pressed", "true");
    });
  });

  const mainImageWrap = document.getElementById("main-image-wrap");
  const mainImage = document.getElementById("main-product-image");

  if (mainImageWrap && mainImage) {
    mainImageWrap.addEventListener("mousemove", (e) => {
      const { left, top, width, height } =
        mainImageWrap.getBoundingClientRect();
      const x = ((e.clientX - left) / width) * 100;
      const y = ((e.clientY - top) / height) * 100;

      mainImage.style.transformOrigin = `${x}% ${y}%`;
      mainImageWrap.classList.add("is-zoomed");
    });

    mainImageWrap.addEventListener("mouseleave", () => {
      mainImageWrap.classList.remove("is-zoomed");
      setTimeout(() => {
        mainImage.style.transformOrigin = "center center";
      }, 400);
    });
  }

  document.querySelectorAll(".product__size-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.selectedSize = chip.dataset.size;
      document.querySelectorAll(".product__size-chip").forEach((s) => {
        s.classList.remove("is-selected");
        s.setAttribute("aria-checked", "false");
      });
      chip.classList.add("is-selected");
      chip.setAttribute("aria-checked", "true");
    });
  });

  const qtyDisplay = document.getElementById("qty-display");
  document.getElementById("qty-decrease")?.addEventListener("click", () => {
    if (state.quantity > 1) {
      state.quantity--;
      if (qtyDisplay) qtyDisplay.textContent = state.quantity;
    }
  });
  document.getElementById("qty-increase")?.addEventListener("click", () => {
    state.quantity++;
    if (qtyDisplay) qtyDisplay.textContent = state.quantity;
  });

  document.getElementById("add-to-cart-btn")?.addEventListener("click", () => {
    if (!product) return;
    addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      discountPercentage: product.discountPercentage || 0,
      thumbnail: product.thumbnail,
      size: state.selectedSize,
      quantity: state.quantity,
    });
    showToast(`"${product.title}" added to cart!`);
  });
};

const renderProductReviews = () => {
  const { product } = state;
  if (!product || !product.reviews) return;

  const grid = document.getElementById("reviews-grid");
  const total = document.getElementById("reviews-total");

  if (grid) {
    grid.innerHTML = product.reviews.map(renderReviewCard).join("");
  }
  if (total) {
    total.textContent = `(${product.reviews.length})`;
  }
};

const loadRelatedProducts = async () => {
  const container = document.getElementById("related-products");
  if (!container) return;

  try {
    const { products } = await fetchProducts(4, 20);
    container.innerHTML = products.map(renderProductCard).join("");
  } catch (err) {
    console.error("Failed to load related products:", err);
  }
};

const updateMeta = () => {
  const { product } = state;
  if (!product) return;
  document.title = `${product.title} – Shop.co`;
  const breadcrumb = document.getElementById("breadcrumb-title");
  if (breadcrumb) breadcrumb.textContent = product.title;
};

const init = async () => {
  initUI();

  const id = getProductId();
  if (!id) {
    window.location.href = "shop.html";
    return;
  }

  const loading = document.getElementById("product-loading");
  try {
    state.product = await fetchProduct(id);
    if (loading) loading.remove();

    displayProductInfo();
    renderProductReviews();
    updateMeta();
    loadRelatedProducts();
  } catch (err) {
    console.error("Failed to load product:", err);
    if (loading)
      loading.innerHTML =
        '<p class="text-center py-5">Product not found. <a href="shop.html">Go back to shop</a></p>';
  }
};

document.addEventListener("DOMContentLoaded", init);
