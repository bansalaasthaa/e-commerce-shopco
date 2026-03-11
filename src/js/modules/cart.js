const CART_KEY = "shopco_cart";
const PROMO_KEY = "shopco_promo";

export const PROMO_CODES = {
  AASTHA10: { discount: 10, label: "10% off your order" },
  SAVE15: { discount: 15, label: "15% off your order" },
};

export const getActivePromo = () => sessionStorage.getItem(PROMO_KEY);

export const applyPromo = (code) => {
  const key = code.trim().toUpperCase();
  if (PROMO_CODES[key]) {
    sessionStorage.setItem(PROMO_KEY, key);
    return {
      success: true,
      message: `Code "${key}" applied! ${PROMO_CODES[key].label}.`,
    };
  }
  return { success: false, message: `Invalid code. Try AASTHA10 or SAVE15` };
};

export const removePromo = () => sessionStorage.removeItem(PROMO_KEY);

export const getCart = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
};

const saveCart = (cart) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent("cart:updated", { detail: cart }));
};

export const addToCart = (item) => {
  const cart = getCart();
  const existingIndex = cart.findIndex(
    (i) => i.id === item.id && i.color === item.color && i.size === item.size,
  );
  if (existingIndex !== -1) {
    cart[existingIndex].quantity += item.quantity || 1;
  } else {
    cart.push({ ...item, quantity: item.quantity || 1 });
  }
  saveCart(cart);
};

export const removeFromCart = (id, color, size) => {
  const cart = getCart().filter(
    (i) => !(i.id === id && i.color === color && i.size === size),
  );
  saveCart(cart);
};

export const updateQuantity = (id, color, size, quantity) => {
  const cart = getCart();
  const idx = cart.findIndex(
    (i) => i.id === id && i.color === color && i.size === size,
  );
  if (idx !== -1) {
    if (quantity <= 0) {
      cart.splice(idx, 1);
    } else {
      cart[idx].quantity = quantity;
    }
  }
  saveCart(cart);
};

export const clearCart = () => {
  removePromo();
  saveCart([]);
};

export const getCartCount = () => {
  return getCart().reduce((acc, item) => acc + item.quantity, 0);
};

export const getCartTotals = () => {
  const cart = getCart();
  const subtotal = cart.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0,
  );
  const productDiscount = cart.reduce((acc, item) => {
    const pct = item.discountPercentage || 0;
    return acc + ((item.price * pct) / 100) * item.quantity;
  }, 0);

  const afterProductDiscount = subtotal - productDiscount;
  const activePromo = getActivePromo();
  const promoPct =
    activePromo && PROMO_CODES[activePromo]
      ? PROMO_CODES[activePromo].discount
      : 0;
  const promoDiscount = (afterProductDiscount * promoPct) / 100;

  const total = afterProductDiscount - promoDiscount;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    productDiscount: Math.round(productDiscount * 100) / 100,
    promoDiscount: Math.round(promoDiscount * 100) / 100,
    promoCode: activePromo,
    promoPct,
    total: Math.round(total * 100) / 100,
  };
};
