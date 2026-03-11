import "../../scss/main.scss";

import { initUI, showToast } from "../modules/ui.js";
import {
  getCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  getCartTotals,
  applyPromo,
  removePromo,
} from "../modules/cart.js";
import {
  renderCartItem,
  renderCartSummary,
  renderCartEmpty,
  renderCartLayout,
} from "../modules/render.js";

const renderSummary = () => {
  const {
    subtotal,
    productDiscount,
    promoDiscount,
    promoCode,
    promoPct,
    total,
  } = getCartTotals();
  const productDiscountPct =
    subtotal > 0 ? Math.round((productDiscount / subtotal) * 100) : 0;

  const container = document.getElementById("cart-summary");
  if (!container) return;

  container.innerHTML = renderCartSummary({
    subtotal,
    productDiscount,
    promoDiscount,
    promoCode,
    promoPct,
    total,
    productDiscountPct,
  });

  document.getElementById("remove-promo-btn")?.addEventListener("click", () => {
    removePromo();
    renderSummary();
    showToast("Promo code removed.");
  });
};

const renderCart = () => {
  const cart = getCart();
  const main = document.getElementById("cart-main");
  if (!main) return;

  if (cart.length === 0) {
    main.innerHTML = renderCartEmpty();
    return;
  }

  main.innerHTML = renderCartLayout(cart.map(renderCartItem).join(""));

  renderSummary();
  bindCartEvents();
};

const bindCartEvents = () => {
  document.querySelectorAll(".cart__item-delete").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id, 10);
      const color = btn.dataset.color || undefined;
      const size = btn.dataset.size || undefined;
      removeFromCart(id, color, size);
      renderCart();
      showToast("Item removed from cart");
    });
  });

  document.querySelectorAll(".cart-counter__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id, 10);
      const color = btn.dataset.color || undefined;
      const size = btn.dataset.size || undefined;
      const action = btn.dataset.action;

      const cart = getCart();
      const item = cart.find(
        (i) => i.id === id && i.color === color && i.size === size,
      );
      if (!item) return;

      const newQty =
        action === "increase" ? item.quantity + 1 : item.quantity - 1;
      updateQuantity(id, color, size, newQty);
      renderCart();
    });
  });

  document.getElementById("apply-promo-btn")?.addEventListener("click", () => {
    const input = document.getElementById("promo-input");
    const code = input?.value.trim();
    if (!code) {
      showToast("Please enter a promo code.");
      return;
    }
    const result = applyPromo(code);
    showToast(result.message);
    if (result.success) {
      if (input) input.value = "";
      renderSummary();
    }
  });

  document.getElementById("checkout-btn")?.addEventListener("click", () => {
    showToast("Redirecting to checkout...");
    setTimeout(() => {
      clearCart();
      renderCart();
    }, 2000);
  });
};

const init = () => {
  initUI();
  renderCart();

  window.addEventListener("cart:updated", renderCart);
};

document.addEventListener("DOMContentLoaded", init);
