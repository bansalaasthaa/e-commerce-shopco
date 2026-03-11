import productCardTemplate from "../../templates/partials/product-card.hbs";
import reviewCardTemplate from "../../templates/partials/review-card.hbs";
import homeReviewCardTemplate from "../../templates/partials/home-review-card.hbs";
import cartItemTemplate from "../../templates/partials/cart-item.hbs";
import skeletonCardTemplate from "../../templates/partials/skeleton-card.hbs";
import categoryItemTemplate from "../../templates/partials/category-item.hbs";
import emptyStateTemplate from "../../templates/partials/empty-state.hbs";
import paginationNumberTemplate from "../../templates/partials/pagination-number.hbs";
import searchDropdownItemTemplate from "../../templates/partials/search-dropdown-item.hbs";
import newsletterModalTemplate from "../../templates/partials/newsletter-modal.hbs";
import productInfoTemplate from "../../templates/partials/product-info.hbs";
import cartSummaryTemplate from "../../templates/partials/cart-summary.hbs";
import cartEmptyTemplate from "../../templates/partials/cart-empty.hbs";
import cartLayoutTemplate from "../../templates/partials/cart-layout.hbs";

export const renderProductCard = (product) => {
  return productCardTemplate(product);
};

export const renderProductInfo = (data) => {
  return productInfoTemplate(data);
};

export const renderNewsletterModal = () => {
  return newsletterModalTemplate({});
};

export const renderCategoryItem = (category, isActive) => {
  return categoryItemTemplate({ ...category, isActive });
};

export const renderSearchItem = (product, index) => {
  return searchDropdownItemTemplate({ ...product, index });
};

export const renderReviewCard = (review) => {
  return reviewCardTemplate(review);
};

export const renderHomeReviewCard = (review) => {
  return homeReviewCardTemplate(review);
};

export const renderCartItem = (item) => {
  return cartItemTemplate(item);
};

export const renderCartSummary = (data) => {
  return cartSummaryTemplate(data);
};

export const renderCartEmpty = () => {
  return cartEmptyTemplate({});
};

export const renderCartLayout = (itemsHtml) => {
  return cartLayoutTemplate({ itemsHtml });
};

export const renderSkeletonCards = (count = 4) => {
  return Array.from({ length: count }, () => skeletonCardTemplate({})).join("");
};

export const renderEmptyState = () => {
  return emptyStateTemplate({});
};

export const renderPaginationNumber = (page, isActive) => {
  return paginationNumberTemplate({ page, isActive });
};
