import "../scss/main.scss";

import { initUI } from "./modules/ui.js";
import { fetchProducts, fetchReviews } from "./modules/api.js";
import {
  renderProductCard,
  renderHomeReviewCard,
  renderSkeletonCards,
} from "./modules/render.js";

const renderReviews = async () => {
  const slider = document.getElementById("reviews-slider");
  if (!slider) return;

  slider.innerHTML = '<p class="text-center py-4">Loading reviews...</p>';

  let reviews = [];
  try {
    reviews = await fetchReviews(6);
  } catch (err) {
    console.error("Failed to load reviews:", err);
    slider.innerHTML =
      '<p class="text-center py-4">Failed to load reviews.</p>';
    return;
  }

  let offset = 0;

  const getVisibleCount = () => {
    if (window.innerWidth >= 992) return 3;
    if (window.innerWidth >= 768) return 2;
    return 1;
  };

  const update = () => {
    const visibleCount = getVisibleCount();
    const visible = reviews.slice(offset, offset + visibleCount);

    if (visible.length < visibleCount) {
      visible.push(...reviews.slice(0, visibleCount - visible.length));
    }

    slider.innerHTML = visible.map(renderHomeReviewCard).join("");
  };

  update();

  document.getElementById("reviews-next")?.addEventListener("click", () => {
    const visibleCount = getVisibleCount();
    offset = (offset + visibleCount) % reviews.length;
    update();
  });

  document.getElementById("reviews-prev")?.addEventListener("click", () => {
    const visibleCount = getVisibleCount();
    offset = (offset - visibleCount + reviews.length) % reviews.length;
    update();
  });

  window.addEventListener("resize", () => {
    update();
  });
};

const loadNewArrivals = async () => {
  const container = document.getElementById("new-arrivals-grid");
  if (!container) return;

  container.innerHTML = renderSkeletonCards(4);

  try {
    const { products } = await fetchProducts(4, 0);
    container.innerHTML = products.map(renderProductCard).join("");
  } catch (err) {
    console.error("Failed to load new arrivals:", err);
    container.innerHTML =
      '<p class="text-center py-4">Failed to load products. Please try again.</p>';
  }
};

const loadTopSelling = async () => {
  const container = document.getElementById("top-selling-grid");
  if (!container) return;

  container.innerHTML = renderSkeletonCards(4);

  try {
    const { products } = await fetchProducts(4, 4);
    container.innerHTML = products.map(renderProductCard).join("");
  } catch (err) {
    console.error("Failed to load top selling:", err);
    container.innerHTML =
      '<p class="text-center py-4">Failed to load products.</p>';
  }
};

const init = () => {
  initUI();
  loadNewArrivals();
  loadTopSelling();
  renderReviews();
};

document.addEventListener("DOMContentLoaded", init);
