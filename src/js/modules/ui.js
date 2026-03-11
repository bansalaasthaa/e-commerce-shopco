import { getCartCount } from "./cart.js";
import { renderSearchItem, renderNewsletterModal } from "./render.js";

export const initBanner = () => {
  const banner = document.getElementById("top-banner");
  const closeBtn = document.getElementById("banner-close");
  if (!banner || !closeBtn) return;

  closeBtn.addEventListener("click", () => {
    banner.style.display = "none";
  });
};

export const initNavbar = () => {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;

  const handleScroll = () => {
    if (window.scrollY > 10) {
      navbar.classList.add("navbar--scrolled");
    } else {
      navbar.classList.remove("navbar--scrolled");
    }
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();
};

export const initMobileNav = () => {
  const hamburger = document.getElementById("hamburger-btn");
  const mobileNav = document.getElementById("mobile-nav");
  const closeBtn = document.getElementById("mobile-nav-close");
  const overlay = document.getElementById("mobile-nav-overlay");

  if (!hamburger || !mobileNav) return;

  const open = () => {
    mobileNav.classList.add("is-open");
    mobileNav.setAttribute("aria-hidden", "false");
    hamburger.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  };

  const close = () => {
    mobileNav.classList.remove("is-open");
    mobileNav.setAttribute("aria-hidden", "true");
    hamburger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  hamburger.addEventListener("click", open);
  if (closeBtn) closeBtn.addEventListener("click", close);
  if (overlay) overlay.addEventListener("click", close);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mobileNav.classList.contains("is-open")) close();
  });
};

export const updateCartCount = () => {
  const badge = document.getElementById("cart-count");
  if (!badge) return;
  const count = getCartCount();
  badge.textContent = count;
  badge.style.display = count === 0 ? "none" : "flex";
};

export const initCartCount = () => {
  updateCartCount();
  window.addEventListener("cart:updated", updateCartCount);
};

export const showToast = (message, duration = 3000) => {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    toast.setAttribute("role", "alert");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, duration);
};

export const initNavbarSearch = () => {
  const input = document.getElementById("navbar-search");
  const dropdown = document.getElementById("search-dropdown");
  if (!input || !dropdown) return;

  let activeIndex = -1;

  const debounce = (fn, delay) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  };

  const showDropdown = () => {
    dropdown.hidden = false;
    input.setAttribute("aria-expanded", "true");
  };

  const hideDropdown = () => {
    dropdown.hidden = true;
    input.setAttribute("aria-expanded", "false");
    activeIndex = -1;
  };

  const renderSuggestions = (products) => {
    if (!products.length) {
      dropdown.innerHTML = `<div class="search-dropdown__empty">No results found</div>`;
      showDropdown();
      return;
    }

    dropdown.innerHTML = products
      .map((p, i) => renderSearchItem(p, i))
      .join("");

    showDropdown();
  };

  const fetchSuggestions = debounce(async (query) => {
    if (query.length < 2) {
      hideDropdown();
      return;
    }
    try {
      dropdown.innerHTML = `<div class="search-dropdown__loading">Searching…</div>`;
      showDropdown();
      const res = await fetch(
        `https://dummyjson.com/products/search?q=${encodeURIComponent(query)}&limit=6&select=id,title,price,thumbnail`,
      );
      const { products } = await res.json();
      renderSuggestions(products);
    } catch {
      hideDropdown();
    }
  }, 300);

  input.addEventListener("input", () => {
    const q = input.value.trim();
    if (!q) {
      hideDropdown();
      return;
    }
    fetchSuggestions(q);
  });

  input.addEventListener("keydown", (e) => {
    const items = dropdown.querySelectorAll(".search-dropdown__item");

    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIndex = Math.min(activeIndex + 1, items.length - 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIndex = Math.max(activeIndex - 1, -1);
    } else if (e.key === "Enter") {
      if (activeIndex >= 0 && items[activeIndex]) {
        items[activeIndex].click();
      } else {
        const q = input.value.trim();
        if (q)
          window.location.href = `shop.html?search=${encodeURIComponent(q)}`;
      }
      return;
    } else if (e.key === "Escape") {
      hideDropdown();
      return;
    }

    items.forEach((item, i) => {
      const isActive = i === activeIndex;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-selected", isActive);
    });
  });

  document.addEventListener("click", (e) => {
    if (!document.getElementById("search-wrap")?.contains(e.target)) {
      hideDropdown();
    }
  });

  const mobileInput = document.getElementById("mobile-search-input");
  if (mobileInput) {
    mobileInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const q = mobileInput.value.trim();
        if (q)
          window.location.href = `shop.html?search=${encodeURIComponent(q)}`;
      }
    });
  }

  const mobileSearchToggle = document.getElementById("mobile-search-toggle");
  const searchContainer = document.querySelector(".navbar__search");
  if (mobileSearchToggle && searchContainer) {
    mobileSearchToggle.addEventListener("click", () => {
      searchContainer.classList.toggle("is-active");
      if (searchContainer.classList.contains("is-active")) {
        input.focus();
      }
    });
  }
};

export const initLoader = () => {
  const loader = document.getElementById("page-loader");
  if (!loader) return;

  const nav = performance.getEntriesByType("navigation")[0];
  const isReload = nav && nav.type === "reload";

  const isInternal =
    document.referrer && document.referrer.includes(window.location.host);

  if (isInternal && !isReload) {
    loader.style.transition = "none";
    loader.style.display = "none";
    loader.remove();
    return;
  }

  let hidden = false;
  const hideLoader = () => {
    if (hidden) return;
    hidden = true;
    loader.classList.add("is-hidden");
    setTimeout(() => loader.remove(), 500);
  };

  const startTime = Date.now();
  setTimeout(hideLoader, 2000);

  window.addEventListener("load", () => {
    const elapsed = Date.now() - startTime;
    const remaining = Math.max(0, 1500 - elapsed);
    setTimeout(hideLoader, remaining);
  });
};

export const initUI = () => {
  initLoader();
  initBanner();
  initNavbar();
  initMobileNav();
  initCartCount();
  initNavbarSearch();
  initNewsletter();
};

export const initNewsletter = () => {
  const btn = document.getElementById("newsletter-btn");
  const input = document.getElementById("newsletter-email");
  const form = document.querySelector(".footer__newsletter-form");
  if (!btn || !input || !form) return;

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const showError = () => {
    const wrap = input.parentElement;
    wrap.classList.add("newsletter-input--error");
    wrap.classList.add("newsletter-input--shake");
    input.focus();

    let errMsg = form.querySelector(".newsletter-error-msg");
    if (!errMsg) {
      errMsg = document.createElement("p");
      errMsg.className = "newsletter-error-msg";
      errMsg.textContent = "Please enter a valid email address.";
      wrap.insertAdjacentElement("afterend", errMsg);
    }
    errMsg.style.display = "block";

    setTimeout(() => {
      wrap.classList.remove("newsletter-input--shake");
    }, 500);

    setTimeout(() => {
      wrap.classList.remove("newsletter-input--error");
      if (errMsg) errMsg.style.display = "none";
    }, 2000);
  };

  const showSuccess = () => {
    let modal = document.getElementById("newsletter-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "newsletter-modal";
      modal.className = "newsletter-modal";
      modal.innerHTML = renderNewsletterModal();
      document.body.appendChild(modal);

      const overlay = modal.querySelector(".newsletter-modal__overlay");
      const closeBtn = modal.querySelector(".newsletter-modal__close");

      const closeModal = () => {
        modal.classList.remove("is-active");
      };

      overlay.addEventListener("click", closeModal);
      closeBtn.addEventListener("click", closeModal);
    }

    modal.classList.add("is-active");
    input.value = "";
  };

  btn.addEventListener("click", () => {
    const email = input.value.trim();
    if (!EMAIL_REGEX.test(email)) {
      showError();
    } else {
      showSuccess();
    }
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") btn.click();
  });
};
