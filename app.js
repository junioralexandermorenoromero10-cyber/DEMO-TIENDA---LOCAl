const CONFIG = {
  store: {
    name: "Casa Nativa",
    whatsapp: "573134510500",
    city: "Medellín",
    shippingPolicy: "Enviamos a toda Colombia. Escríbenos y coordinamos tu pedido.",
    paymentMethods: ["Pago contra entrega", "Nequi", "Bancolombia"]
  },
  products: [
    {
      id: "camisa-lino",
      name: "Camisa esencial de lino",
      category: "Ropa",
      price: 89000,
      image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=80",
      badge: "Nuevo",
      tags: ["new", "bestseller"],
      variants: ["XS", "S", "M", "L"]
    },
    {
      id: "bolso-nomada",
      name: "Bolso Nómada en cuero",
      category: "Accesorios",
      price: 145000,
      image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80",
      badge: "Más vendido",
      tags: ["bestseller"],
      variants: []
    },
    {
      id: "tenis-urbano",
      name: "Tenis urbanos clásicos",
      category: "Calzado",
      price: 179000,
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
      badge: "Oferta",
      tags: ["promo"],
      variants: ["36", "37", "38", "39", "40", "41"]
    },
    {
      id: "chaqueta-denim",
      name: "Chaqueta denim atemporal",
      category: "Ropa",
      price: 159000,
      image: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=800&q=80",
      badge: "Nuevo",
      tags: ["new"],
      variants: ["S", "M", "L", "XL"]
    },
    {
      id: "gafas-sol",
      name: "Gafas de sol Aurora",
      category: "Accesorios",
      price: 65000,
      image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
      badge: "",
      tags: ["bestseller"],
      variants: []
    },
    {
      id: "billetera-minimal",
      name: "Billetera minimal",
      category: "Accesorios",
      price: 59000,
      oldPrice: 74000,
      image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80",
      badge: "Oferta",
      tags: ["promo"],
      variants: ["Negro", "Miel"]
    }
  ]
};

const money = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0
});
const productsById = new Map(CONFIG.products.map((product) => [product.id, product]));
const cart = new Map();
let activeFilter = "all";
let searchTerm = "";

const productGrid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#product-search");
const resultsCount = document.querySelector("#results-count");
const emptyState = document.querySelector("#empty-state");
const cartDialog = document.querySelector("#order-dialog");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
const dialogTotal = document.querySelector("#dialog-total");
const orderForm = document.querySelector("#order-form");
const whatsappButton = document.querySelector("#whatsapp-button");

document.querySelector("#store-name").textContent = CONFIG.store.name;
document.querySelector(".brand").setAttribute("aria-label", `${CONFIG.store.name}, inicio`);
document.querySelector(".footer-brand").textContent = CONFIG.store.name;
document.querySelector("#store-location").textContent = `HECHO PARA TI · ${CONFIG.store.city.toUpperCase()}, COLOMBIA`;
document.querySelector("#shipping-copy").textContent = CONFIG.store.shippingPolicy;
document.querySelector("#payment-copy").textContent = CONFIG.store.paymentMethods.join(" / ");
document.title = `Catálogo digital | ${CONFIG.store.name}`;

function renderProducts() {
  const filtered = CONFIG.products.filter((product) => {
    const matchesSearch = `${product.name} ${product.category}`.toLocaleLowerCase("es-CO").includes(searchTerm);
    const matchesFilter = activeFilter === "all" || product.tags.includes(activeFilter);
    return matchesSearch && matchesFilter;
  });

  productGrid.innerHTML = filtered.map((product) => {
    const badge = product.badge
      ? `<span class="product-badge${product.tags.includes("promo") ? " is-promo" : ""}">${product.badge}</span>`
      : "";
    const variantSelector = product.variants.length
      ? `<select class="variant-select" aria-label="Selecciona variante para ${product.name}">${product.variants.map((variant) => `<option value="${variant}">${variant}</option>`).join("")}</select>`
      : "";
    const oldPrice = product.oldPrice ? `<span class="old-price">${money.format(product.oldPrice)}</span>` : "";

    return `
      <article class="product-card">
        <div class="product-image-wrap">
          <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy" decoding="async">
          ${badge}
        </div>
        <div class="product-info">
          <p class="product-category">${product.category}</p>
          <h3>${product.name}</h3>
          <div class="price-row"><span class="product-price">${money.format(product.price)}</span>${oldPrice}</div>
          <div class="product-controls">
            ${variantSelector}
            <button class="add-button" type="button" data-add="${product.id}">Agregar al pedido</button>
          </div>
        </div>
      </article>`;
  }).join("");

  resultsCount.textContent = `${filtered.length} ${filtered.length === 1 ? "producto" : "productos"}`;
  emptyState.hidden = filtered.length !== 0;
}

function getCartTotal() {
  return Array.from(cart.values()).reduce((sum, item) => {
    const product = productsById.get(item.productId);
    return sum + product.price * item.quantity;
  }, 0);
}

function renderCart() {
  const items = Array.from(cart.values());
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = getCartTotal();
  cartCount.textContent = String(count);
  cartTotal.textContent = money.format(total);
  dialogTotal.textContent = money.format(total);
  cartEmpty.hidden = items.length !== 0;
  orderForm.hidden = items.length === 0;
  whatsappButton.disabled = items.length === 0;

  cartItems.innerHTML = items.map((item) => {
    const product = productsById.get(item.productId);
    const variantLabel = item.variant ? ` · ${item.variant}` : "";
    return `
      <div class="cart-line">
        <img src="${product.image}" alt="" loading="lazy">
        <div class="cart-line-info">
          <h3>${product.name}</h3>
          <p>${money.format(product.price)}${variantLabel}</p>
        </div>
        <div class="quantity-control" aria-label="Cantidad de ${product.name}${variantLabel}">
          <button type="button" data-quantity="-1" data-key="${item.key}" aria-label="Quitar una unidad">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-quantity="1" data-key="${item.key}" aria-label="Agregar una unidad">+</button>
        </div>
      </div>`;
  }).join("");
}

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  const product = productsById.get(button.dataset.add);
  if (!product) return;
  const card = button.closest(".product-card");
  const variant = card.querySelector(".variant-select")?.value || "";
  const key = `${product.id}:${variant}`;
  const item = cart.get(key);
  cart.set(key, {
    key,
    productId: product.id,
    variant,
    quantity: item ? item.quantity + 1 : 1
  });
  renderCart();
  button.textContent = "Agregado ✓";
  window.setTimeout(() => {
    if (button.isConnected) button.textContent = "Agregar al pedido";
  }, 1000);
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  const item = cart.get(button.dataset.key);
  if (!item) return;

  const nextQuantity = item.quantity + Number(button.dataset.quantity);
  if (nextQuantity <= 0) cart.delete(item.key);
  else item.quantity = nextQuantity;
  renderCart();
});

searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value.trim().toLocaleLowerCase("es-CO");
  renderProducts();
});

document.querySelector(".filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  document.querySelectorAll(".filter-button").forEach((filterButton) => {
    const isActive = filterButton === button;
    filterButton.classList.toggle("is-active", isActive);
    filterButton.setAttribute("aria-pressed", String(isActive));
  });
  renderProducts();
});

document.querySelector("#open-cart").addEventListener("click", () => cartDialog.showModal());
document.querySelector("#close-cart").addEventListener("click", () => cartDialog.close());
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) cartDialog.close();
});

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (cart.size === 0) return;

  const formData = new FormData(orderForm);
  const name = String(formData.get("name")).trim();
  const location = String(formData.get("location")).trim();
  if (!name || !location) {
    orderForm.reportValidity();
    return;
  }

  const orderLines = Array.from(cart.values()).map((item) => {
    const product = productsById.get(item.productId);
    const variant = item.variant ? ` (${item.variant})` : "";
    return `• ${item.quantity} x ${product.name}${variant} — ${money.format(product.price * item.quantity)}`;
  });
  const message = [
    `Hola, soy ${name}. Quiero consultar este pedido de ${CONFIG.store.name}:`,
    "",
    ...orderLines,
    "",
    `Total estimado: ${money.format(getCartTotal())}`,
    `Ciudad / barrio: ${location}`,
    "",
    "¿Me confirman disponibilidad y opciones de envío?"
  ].join("\n");
  const whatsappUrl = `https://wa.me/${CONFIG.store.whatsapp}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

renderProducts();
renderCart();
