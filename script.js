const toys = [
  { name: "Precision Drive Alloy Pickup Truck", category: "cars", price: "Ask at Shop", img: "images/toy-9.jpg" },
  { name: "Revolt RC Luxury SUV (Black/White)", category: "rc", price: "Ask at Shop", img: "images/toy-8.jpg" },
  { name: "Winter Dress Baby Dolls (Set of 2)", category: "dolls", price: "Ask at Shop", img: "images/toy-6.jpg" },
  { name: "Pink Teddy Bear with Rose Bouquet", category: "dolls", price: "Ask at Shop", img: "images/toy-5.jpg" },
  { name: "Princess Fashion Dolls (4 Colors)", category: "dolls", price: "Ask at Shop", img: "images/toy-3.jpg" },
  { name: "Airliner Toy Airplane (36cm)", category: "cars", price: "Ask at Shop", img: "images/toy-7.jpg" },
  { name: "RC Off-Road Monster Buggy", category: "rc", price: "Ask at Shop", img: "images/toy-2.jpg" },
  { name: "Pink Toy Kitchen / Dressing Set", category: "dolls", price: "Ask at Shop", img: "images/toy-1.jpg" },
  { name: "Toy AWM Sniper Rifle with Binoculars", category: "creative", price: "Ask at Shop", img: "images/toy-4.jpg" },
  { name: "Revolt RC Defender SUV", category: "rc", price: "Ask at Shop", img: "images/toy-10.jpg" },
  { name: "Remote Control City Bus (2.4GHz)", category: "rc", price: "Ask at Shop", img: "images/toy-12.jpg" },
  { name: "RC Transforming Robot Car", category: "rc", price: "Ask at Shop", img: "images/toy-11.jpg" },
  { name: "Thunder Charge Fighter Jet Drone", category: "rc", price: "Ask at Shop", img: "images/toy-14.jpg" },
  { name: "Drone S16 Pro (Foldable Camera)", category: "rc", price: "Ask at Shop", img: "images/toy-13.jpg" },
  { name: "Rechargeable 3D Pen + 3 Filaments", category: "creative", price: "Ask at Shop", img: "images/toy-15.jpg" }
];

const phoneNumber = "923000289578";
const grid = document.getElementById("toy-grid");
const filterButtons = document.querySelectorAll(".filter-button");
const searchInput = document.getElementById("toy-search");
const itemCount = document.getElementById("item-count");
const emptyState = document.getElementById("empty-state");
const resetCatalog = document.getElementById("reset-catalog");
const toySort = document.getElementById("toy-sort");
const savedToggle = document.getElementById("saved-toggle");
let activeCategory = "all";

let savedNames = [];
try {
  savedNames = JSON.parse(localStorage.getItem("royalToysSaved") || "[]");
  if (!Array.isArray(savedNames)) savedNames = [];
} catch (error) {
  savedNames = [];
}

function persistSavedToys() {
  try {
    localStorage.setItem("royalToysSaved", JSON.stringify(savedNames));
  } catch (error) {
    // Saved toys can still work for the current page when storage is unavailable.
  }
  updateSavedCount();
  updateQuickViewSave();
  renderShortlist();
}

function updateSavedCount() {
  savedToggle.textContent = `Saved (${savedNames.length})`;
  const navSaved = document.getElementById("nav-saved");
  if (navSaved) navSaved.innerHTML = `Saved <span class="nav-saved-count">${savedNames.length}</span>`;
}

function isToySaved(toy) {
  return savedNames.includes(toy.name);
}

function toggleSavedToy(toy) {
  if (isToySaved(toy)) {
    savedNames = savedNames.filter(name => name !== toy.name);
  } else {
    savedNames.push(toy.name);
  }
  persistSavedToys();
  renderToys(activeCategory);
  if (!quickView.hidden) updateQuickViewSave();
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function revealElement(element) {
  if (window.innerWidth <= 720 || prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    element.classList.add("revealed");
    return;
  }
  element.classList.add("reveal-ready");
  revealObserver.observe(element);
}

const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)");

function setupCardTilt(card) {
  if (!fineHover.matches || prefersReducedMotion.matches) return;

  const glare = card.querySelector(".card-glare");
  card.addEventListener("mousemove", event => {
    const rect = card.getBoundingClientRect();
    const x = Math.max(0, Math.min(event.clientX - rect.left, rect.width));
    const y = Math.max(0, Math.min(event.clientY - rect.top, rect.height));
    const normalizedX = x / rect.width - 0.5;
    const normalizedY = y / rect.height - 0.5;
    const rotateY = Math.max(-8, Math.min(8, normalizedX * 16));
    const rotateX = Math.max(-8, Math.min(8, normalizedY * -16));

    card.classList.add("is-tilting");
    card.style.transform = `translateY(-4px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    if (glare) glare.style.background = `radial-gradient(circle at ${((x / rect.width) * 100).toFixed(1)}% ${((y / rect.height) * 100).toFixed(1)}%, rgba(208, 208, 214, 0.14), transparent 60%)`;
  });

  card.addEventListener("mouseleave", () => {
    card.classList.remove("is-tilting");
    card.style.transform = "rotateX(0deg) rotateY(0deg)";
    if (glare) {
      glare.style.opacity = "0";
      glare.style.background = "radial-gradient(circle at 50% 50%, rgba(208, 208, 214, .14), transparent 60%)";
    }
  });
}

let revealObserver = null;
if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
  try {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("revealed");
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8%", threshold: 0.12 });
    window.setTimeout(() => {
      document.querySelectorAll(".reveal-ready:not(.revealed)").forEach(element => {
        element.classList.add("revealed");
      });
    }, 2500);
  } catch (error) {
    revealObserver = null;
    document.querySelectorAll(".reveal-ready").forEach(element => element.classList.add("revealed"));
  }
}

function renderCatalogFallback(category = "all") {
  if (!grid) return;
  const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const fallbackItems = toys.filter(toy => {
    const matchesCategory = category === "all" || toy.category === category;
    const matchesSearch = !searchTerm ||
      toy.name.toLowerCase().includes(searchTerm) ||
      toy.category.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });
  grid.innerHTML = fallbackItems.map(toy => {
    const message = encodeURIComponent(`Assalam-o-Alaikum Royal Toys! Kya "${toy.name}" shop par available hai? Price bata dein.`);
    return `
      <article class="toy-card" style="opacity:1;transform:none">
        <span class="card-glare" aria-hidden="true"></span>
        <button class="toy-image-button" type="button" onclick="location.hash='visit'" aria-label="Visit shop for ${escapeHtml(toy.name)}">
          <div class="toy-image">
            <img src="${encodeURI(toy.img)}" alt="${escapeHtml(toy.name)}" loading="eager" decoding="async" style="opacity:1">
          </div>
        </button>
        <div class="toy-content">
          <span class="toy-category">${escapeHtml(toy.category)}</span>
          <h3>${escapeHtml(toy.name)}</h3>
          <p class="toy-price">${toy.price}</p>
          <a href="https://wa.me/${phoneNumber}?text=${message}" target="_blank" rel="noopener" class="toy-link">Check availability</a>
        </div>
      </article>
    `;
  }).join("");
  itemCount.textContent = `Showing ${fallbackItems.length} ${fallbackItems.length === 1 ? "toy" : "toys"}`;
  emptyState.hidden = fallbackItems.length !== 0;
  grid.hidden = fallbackItems.length === 0;
}

function renderToys(category = "all") {
  try {
  activeCategory = category;
  grid.innerHTML = "";
  const searchTerm = searchInput.value.trim().toLowerCase();
  const filtered = toys.filter(toy => {
    const matchesCategory = category === "all" || toy.category === category;
    const matchesSearch = !searchTerm ||
      toy.name.toLowerCase().includes(searchTerm) ||
      toy.category.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });
  if (toySort.value === "az") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (toySort.value === "za") {
    filtered.sort((a, b) => b.name.localeCompare(a.name));
  }

  filtered.forEach(toy => {
    const waMessage = encodeURIComponent(`Assalam-o-Alaikum Royal Toys! Kya "${toy.name}" shop par available hai? Price bata dein.`);
    const waLink = `https://wa.me/${phoneNumber}?text=${waMessage}`;

    const card = document.createElement("article");
    card.className = "toy-card";
    card.tabIndex = 0;
    card.innerHTML = `
        <span class="card-glare" aria-hidden="true"></span>
      <button class="save-toy${isToySaved(toy) ? " saved" : ""}" type="button" aria-label="${isToySaved(toy) ? "Remove" : "Save"} ${escapeHtml(toy.name)}" aria-pressed="${isToySaved(toy)}">${isToySaved(toy) ? "&#9829;" : "&#9825;"}</button>
      <button class="toy-image-button" type="button" aria-label="Quick view ${escapeHtml(toy.name)}">
        <div class="toy-image">
          <img src="${encodeURI(toy.img)}" alt="${escapeHtml(toy.name)}" loading="lazy" decoding="async">
        </div>
      </button>
      <div class="toy-content">
        <span class="toy-category">${escapeHtml(toy.category)}</span>
        <button class="toy-title-button" type="button" aria-label="Quick view ${escapeHtml(toy.name)}">
          <h3>${escapeHtml(toy.name)}</h3>
        </button>
        <p class="toy-price">${toy.price}</p>
        <a href="${waLink}" target="_blank" rel="noopener" class="toy-link">Check availability</a>
      </div>
    `;
    card.querySelector(".save-toy").addEventListener("click", event => {
      event.stopPropagation();
      toggleSavedToy(toy);
    });
    card.querySelectorAll(".toy-image-button, .toy-title-button").forEach(trigger => {
      trigger.addEventListener("click", () => openQuickView(toy, trigger));
    });
    const cardImage = card.querySelector(".toy-image img");
    const markImageLoaded = () => cardImage.classList.add("loaded");
    if (cardImage.complete) markImageLoaded();
    else cardImage.addEventListener("load", markImageLoaded, { once: true });
    grid.appendChild(card);
    setupCardTilt(card);
    revealElement(card);
  });

  const noun = filtered.length === 1 ? "toy" : "toys";
  itemCount.textContent = `Showing ${filtered.length} ${noun}`;
  emptyState.hidden = filtered.length !== 0;
  grid.hidden = filtered.length === 0;
  } catch (error) {
    console.error("Catalog rendering failed; using fallback.", error);
    renderCatalogFallback(category);
  }
}

const quickView = document.getElementById("quick-view");
const quickViewPhoto = document.getElementById("quick-view-photo");
const quickViewCategory = document.getElementById("quick-view-category");
const quickViewName = document.getElementById("quick-view-name");
const quickViewPrice = document.getElementById("quick-view-price");
const quickViewWhatsApp = document.getElementById("quick-view-whatsapp");
const quickViewClose = document.getElementById("quick-view-close");
const quickViewSave = document.getElementById("quick-view-save");
let quickViewTrigger = null;
let closeTimer = null;
let currentQuickViewToy = null;

function updateQuickViewSave() {
  if (!currentQuickViewToy) return;
  const saved = isToySaved(currentQuickViewToy);
  quickViewSave.textContent = saved ? "Remove from saved" : "Save toy";
  quickViewSave.classList.toggle("saved", saved);
  quickViewSave.setAttribute("aria-pressed", String(saved));
}

function openQuickView(toy, trigger) {
  quickViewTrigger = trigger;
  currentQuickViewToy = toy;
  quickViewPhoto.src = encodeURI(toy.img);
  quickViewPhoto.alt = toy.name;
  quickViewCategory.textContent = toy.category;
  quickViewName.textContent = toy.name;
  quickViewPrice.textContent = toy.price;
  const message = `Assalam-o-Alaikum, I'm interested in ${toy.name} from Royal Toys.`;
  const encodedMessage = encodeURIComponent(message);
  quickViewWhatsApp.href = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
  updateQuickViewSave();

  window.clearTimeout(closeTimer);
  quickView.hidden = false;
  document.body.classList.add("modal-open");
  requestAnimationFrame(() => {
    quickView.classList.add("open");
    quickViewClose.focus();
  });
}

function closeQuickView() {
  if (quickView.hidden) return;
  quickView.classList.remove("open");
  document.body.classList.remove("modal-open");
  closeTimer = window.setTimeout(() => {
    quickView.hidden = true;
    if (quickViewTrigger) quickViewTrigger.focus();
  }, prefersReducedMotion.matches ? 20 : 260);
}

quickViewClose.addEventListener("click", closeQuickView);
quickView.addEventListener("click", event => {
  if (event.target === quickView) closeQuickView();
});
quickView.addEventListener("keydown", event => {
  if (event.key !== "Tab") return;
  const focusable = Array.from(quickView.querySelectorAll("button, a[href]")).filter(element => !element.disabled);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

quickViewSave.addEventListener("click", () => {
  if (currentQuickViewToy) toggleSavedToy(currentQuickViewToy);
});

const shortlistDrawer = document.getElementById("shortlist-drawer");
const shortlistClose = document.getElementById("shortlist-close");
const shortlistItems = document.getElementById("shortlist-items");
const shortlistWhatsApp = document.getElementById("shortlist-whatsapp");
let shortlistTrigger = null;

function openShortlist(trigger) {
  shortlistTrigger = trigger || document.activeElement;
  savedToggle.setAttribute("aria-expanded", "true");
  const navSaved = document.getElementById("nav-saved");
  if (navSaved) navSaved.setAttribute("aria-expanded", "true");
  renderShortlist();
  shortlistDrawer.hidden = false;
  document.body.classList.add("modal-open");
  requestAnimationFrame(() => {
    shortlistDrawer.classList.add("open");
    shortlistClose.focus();
  });
}

function closeShortlist() {
  if (shortlistDrawer.hidden) return;
  shortlistDrawer.classList.remove("open");
  savedToggle.setAttribute("aria-expanded", "false");
  const navSaved = document.getElementById("nav-saved");
  if (navSaved) navSaved.setAttribute("aria-expanded", "false");
  document.body.classList.remove("modal-open");
  window.setTimeout(() => {
    shortlistDrawer.hidden = true;
    if (shortlistTrigger) shortlistTrigger.focus();
  }, prefersReducedMotion.matches ? 20 : 260);
}

function renderShortlist() {
  const savedToys = toys.filter(toy => savedNames.includes(toy.name));
  shortlistItems.innerHTML = "";

  if (!savedToys.length) {
    shortlistItems.innerHTML = '<p class="shortlist-empty">No saved toys yet.</p>';
  } else {
    savedToys.forEach(toy => {
      const item = document.createElement("div");
      item.className = "shortlist-item";
      item.innerHTML = `
        <img src="${encodeURI(toy.img)}" alt="${escapeHtml(toy.name)}" loading="lazy" decoding="async">
        <strong>${escapeHtml(toy.name)}</strong>
        <button class="shortlist-remove" type="button" aria-label="Remove ${escapeHtml(toy.name)}">Remove</button>
      `;
      item.querySelector(".shortlist-remove").addEventListener("click", () => toggleSavedToy(toy));
      shortlistItems.appendChild(item);
    });
  }

  const names = savedToys.map(toy => toy.name).join(", ");
  const message = savedToys.length
    ? `Assalam-o-Alaikum Royal Toys! I am interested in these saved toys: ${names}`
    : "Assalam-o-Alaikum Royal Toys!";
  shortlistWhatsApp.href = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
  updateSavedCount();
}

filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderToys(btn.dataset.category);
  });
});

searchInput.addEventListener("input", () => renderToys(activeCategory));
toySort.addEventListener("change", () => renderToys(activeCategory));

resetCatalog.addEventListener("click", () => {
  searchInput.value = "";
  toySort.value = "featured";
  filterButtons.forEach(button => {
    button.classList.toggle("active", button.dataset.category === "all");
  });
  renderToys("all");
  searchInput.focus();
});

savedToggle.addEventListener("click", () => openShortlist(savedToggle));
const navSaved = document.getElementById("nav-saved");
navSaved.addEventListener("click", () => {
  setMenu(false);
  openShortlist(navSaved);
});
const footerSaved = document.getElementById("footer-saved");
footerSaved.addEventListener("click", () => openShortlist(footerSaved));
document.querySelectorAll("[data-footer-category]").forEach(link => {
  link.addEventListener("click", () => {
    const category = link.dataset.footerCategory;
    const categoryButton = document.querySelector(`.filter-button[data-category="${category}"]`);
    if (!categoryButton) return;
    filterButtons.forEach(button => button.classList.remove("active"));
    categoryButton.classList.add("active");
    renderToys(category);
  });
});
shortlistClose.addEventListener("click", closeShortlist);
shortlistDrawer.addEventListener("click", event => {
  if (event.target === shortlistDrawer) closeShortlist();
});

updateSavedCount();
renderToys();

const navbar = document.querySelector(".navbar");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelectorAll(".nav-links a");
const navDropdown = document.querySelector(".nav-dropdown");
const navDropdownToggle = document.querySelector(".nav-dropdown-toggle");
const navigationSections = document.querySelectorAll("main section[id]");

navDropdownToggle.addEventListener("click", () => {
  const open = navDropdownToggle.getAttribute("aria-expanded") !== "true";
  navDropdownToggle.setAttribute("aria-expanded", String(open));
  navDropdown.classList.toggle("open", open);
});

document.querySelectorAll("[data-nav-category]").forEach(link => {
  link.addEventListener("click", () => {
    const category = link.dataset.navCategory;
    const categoryButton = document.querySelector(`.filter-button[data-category="${category}"]`);
    if (categoryButton) {
      filterButtons.forEach(button => button.classList.remove("active"));
      categoryButton.classList.add("active");
      renderToys(category);
    }
    navDropdownToggle.setAttribute("aria-expanded", "false");
    navDropdown.classList.remove("open");
    setMenu(false);
  });
});

function setMenu(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  navbar.classList.toggle("menu-open", open);
  document.body.classList.toggle("menu-open", open);
}

menuToggle.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});

navLinks.forEach(link => {
  link.addEventListener("click", () => {
    setMenu(false);
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (!quickView.hidden) {
      closeQuickView();
      return;
    }
    if (!shortlistDrawer.hidden) {
      closeShortlist();
      return;
    }
    if (navDropdown && navDropdown.classList.contains("open")) {
      navDropdown.classList.remove("open");
      navDropdownToggle.setAttribute("aria-expanded", "false");
      navDropdownToggle.focus();
      return;
    }
    setMenu(false);
    menuToggle.focus();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 720) {
    setMenu(false);
  }
  navDropdown.classList.remove("open");
  navDropdownToggle.setAttribute("aria-expanded", "false");
});

let sectionObserver = null;
if ("IntersectionObserver" in window) {
  try {
    sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        navLinks.forEach(link => {
          const isActive = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("active", isActive);
          if (isActive) {
            link.setAttribute("aria-current", "page");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-35% 0px -55%", threshold: 0 });
  } catch (error) {
    sectionObserver = null;
  }
}

navigationSections.forEach(section => {
  if (sectionObserver) sectionObserver.observe(section);
  revealElement(section);
});

const copyNumberButton = document.getElementById("copy-number");
const copyToast = document.getElementById("copy-toast");
let toastTimer = null;

function showCopyToast() {
  window.clearTimeout(toastTimer);
  copyToast.classList.add("show");
  toastTimer = window.setTimeout(() => {
    copyToast.classList.remove("show");
  }, 2200);
}

async function copyPhoneNumber() {
  const number = "+92 300 0289578";

  try {
    await navigator.clipboard.writeText(number);
  } catch (error) {
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = number;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.appendChild(temporaryInput);
    temporaryInput.select();
    document.execCommand("copy");
    temporaryInput.remove();
  }

  showCopyToast();
}

copyNumberButton.addEventListener("click", copyPhoneNumber);

const scrollTopButton = document.getElementById("scroll-top");

function updateScrollTopButton() {
  scrollTopButton.classList.toggle("visible", window.scrollY > 420);
}

scrollTopButton.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion.matches ? "auto" : "smooth"
  });
});

window.addEventListener("scroll", updateScrollTopButton, { passive: true });
updateScrollTopButton();

const scrollProgress = document.querySelector(".scroll-progress span");

function updateScrollProgress() {
  if (!scrollProgress) return;
  const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  const progress = Math.max(0, Math.min(window.scrollY / scrollable, 1));
  scrollProgress.style.transform = `scaleX(${progress})`;
}

window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();

function setupMagneticButton(button) {
  if (!fineHover.matches || prefersReducedMotion.matches) return;

  button.addEventListener("mousemove", event => {
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const shiftX = Math.max(-4, Math.min(4, x * 0.12));
    const shiftY = Math.max(-4, Math.min(4, y * 0.12));
    button.style.transform = `translate(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px)`;
  });

  button.addEventListener("mouseleave", () => {
    button.style.transform = "translate(0px, 0px)";
  });
}

document.querySelectorAll(".hero-actions .button, .floating-whatsapp").forEach(setupMagneticButton);

const heroLogoEmblem = document.querySelector(".hero-logo-emblem");

function setupHeroLogoTilt() {
  if (!heroLogoEmblem || !fineHover.matches || prefersReducedMotion.matches) return;

  heroLogoEmblem.addEventListener("mousemove", event => {
    const rect = heroLogoEmblem.getBoundingClientRect();
    const normalizedX = (event.clientX - rect.left) / rect.width - 0.5;
    const normalizedY = (event.clientY - rect.top) / rect.height - 0.5;
    const rotateY = Math.max(-6, Math.min(6, normalizedX * 12));
    const rotateX = Math.max(-6, Math.min(6, normalizedY * -12));
    heroLogoEmblem.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;
  });

  heroLogoEmblem.addEventListener("mouseleave", () => {
    heroLogoEmblem.style.transform = "rotateX(0deg) rotateY(0deg) translateZ(0px)";
  });
}

setupHeroLogoTilt();
