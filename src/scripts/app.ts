import { products as catalogProducts, type Product } from '../data/products';
import { sampleOrders, type Order } from '../data/orders';
import { discountCodes } from '../data/offers';
import type { BlogPlanRow } from '../utils/csv';

const BASE = import.meta.env.BASE_URL;
const KEYS = {
  cart: 'ekashaa-cart',
  products: 'ekashaa-products',
  orders: 'ekashaa-orders',
  codes: 'ekashaa-codes',
  members: 'ekashaa-members',
  signups: 'ekashaa-signups',
  enquiries: 'ekashaa-enquiries',
  seo: 'ekashaa-seo',
};

type CartLine = { productId: string; variant: string; quantity: number };
type Cart = CartLine[];
type StoredProduct = Product & { custom?: boolean };
type Code = { code: string; kind: 'percent'; value: number; active: boolean; expiresAt: string };
type Signup = { email: string; consent: boolean; createdAt: string };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function esc(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char] ?? char);
}

function getProducts(): StoredProduct[] {
  const saved = read<StoredProduct[]>(KEYS.products, catalogProducts);
  return saved;
}

function getCart(): Cart {
  return read<Cart>(KEYS.cart, []);
}

function getOrders(): Order[] {
  return read<Order[]>(KEYS.orders, sampleOrders);
}

function money(value: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value);
}

function variantPrice(product: Product, variant: string): number {
  return product.variants.find((option) => option.label === variant)?.price ?? product.variants[0]?.price ?? 0;
}

function updateCartCount(): void {
  const count = getCart().reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll<HTMLElement>('[data-cart-count]').forEach((el) => { el.textContent = String(count); });
}

function productCartQty(cart: Cart, productId: string): number {
  return cart.filter((line) => line.productId === productId).reduce((sum, line) => sum + line.quantity, 0);
}

function addToCart(productId: string, variant: string, quantity = 1): void {
  const product = getProducts().find((item) => item.id === productId);
  const status = document.querySelector<HTMLElement>('[data-cart-feedback]');
  if (product && product.stock <= 0) {
    if (status) status.textContent = 'Out of stock in this browser demo.';
    return;
  }
  const cart = getCart();
  const inCart = productCartQty(cart, productId);
  const available = product ? Math.max(0, product.stock - inCart) : quantity;
  if (product && available <= 0) {
    if (status) status.textContent = `Only ${product.stock} in demo stock (already in your bag).`;
    return;
  }
  const toAdd = product ? Math.min(quantity, available) : quantity;
  const existing = cart.find((line) => line.productId === productId && line.variant === variant);
  if (existing) existing.quantity += toAdd;
  else cart.push({ productId, variant, quantity: toAdd });
  write(KEYS.cart, cart);
  updateCartCount();
  if (status) {
    status.textContent = product && toAdd < quantity
      ? `Added ${toAdd} (capped at ${product.stock} available in demo stock).`
      : 'Added to your demo bag.';
  }
}

function hydrateProductCards(): void {
  document.querySelectorAll<HTMLElement>('[data-product-card]').forEach((card) => {
    const productId = card.dataset.productId;
    const product = getProducts().find((item) => item.id === productId);
    if (!product) {
      card.remove();
      return;
    }
    const link = card.querySelector<HTMLAnchorElement>('[data-product-link]');
    if (link) {
      link.href = product.custom ? `${BASE}product/?slug=${encodeURIComponent(product.slug)}` : `${BASE}product/${encodeURIComponent(product.slug)}/`;
      const title = link.querySelector<HTMLElement>('[data-product-name]');
      if (title) title.textContent = product.name;
    }
    const price = card.querySelector<HTMLElement>('[data-product-price]');
    if (price) price.textContent = product.variants.length > 1
      ? `${money(Math.min(...product.variants.map((item) => item.price)))} – ${money(Math.max(...product.variants.map((item) => item.price)))}`
      : money(product.variants[0]?.price ?? 0);
    const art = card.querySelector<HTMLElement>('.product-art');
    if (art) art.setAttribute('aria-label', product.image || `Original botanical illustration for ${product.name}`);
    const stockEl = card.querySelector<HTMLElement>('[data-product-stock]');
    if (stockEl) stockEl.textContent = product.stock > 0 ? `In stock (${product.stock})` : 'Out of stock';
    const addBtn = card.querySelector<HTMLButtonElement>('[data-add-product]');
    if (addBtn) addBtn.disabled = product.stock <= 0;
  });
}

function hydrateProductDetail(): void {
  const root = document.querySelector<HTMLElement>('[data-product-detail]');
  if (!root) return;
  const product = getProducts().find((item) => item.id === root.dataset.productId);
  if (!product) return;
  const title = root.querySelector<HTMLElement>('[data-detail-name]');
  const tagline = root.querySelector<HTMLElement>('[data-detail-tagline]');
  const description = root.querySelector<HTMLElement>('[data-detail-description]');
  const art = root.querySelector<HTMLElement>('.product-art');
  if (title) title.textContent = product.name;
  if (tagline) tagline.textContent = product.tagline;
  if (description) description.textContent = product.description;
  if (art) art.setAttribute('aria-label', product.image || `Original botanical illustration for ${product.name}`);
  const stockEl = root.querySelector<HTMLElement>('[data-detail-stock]');
  if (stockEl) stockEl.textContent = product.stock > 0 ? `In stock (${product.stock} available in demo)` : 'Out of stock in this browser demo';
  const submitBtn = root.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (submitBtn) submitBtn.disabled = product.stock <= 0;
  const select = root.querySelector<HTMLSelectElement>('[name=variant]');
  if (select) select.innerHTML = product.variants.map((item) => `<option value="${esc(item.label)}">${esc(item.label)} · ${money(item.price)}</option>`).join('');
}

function hydrateShop(): void {
  const search = document.querySelector<HTMLInputElement>('[data-shop-search]');
  const category = document.querySelector<HTMLSelectElement>('[data-shop-category]');
  const sort = document.querySelector<HTMLSelectElement>('[data-shop-sort]');
  const grid = document.querySelector<HTMLElement>('[data-product-grid]');
  if (grid) {
    getProducts().filter((product) => product.custom && !grid.querySelector(`[data-product-id="${CSS.escape(product.id)}"]`)).forEach((product) => {
      const card = document.createElement('article');
      card.className = 'card flex h-full flex-col overflow-hidden';
      card.dataset.productCard = '';
      card.dataset.productId = product.id;
      card.innerHTML = `<a class="flex flex-1 flex-col no-underline" data-product-link href="${BASE}product/?slug=${encodeURIComponent(product.slug)}">
        <div class="product-art art-${esc(product.color)}" role="img" aria-label="Original botanical illustration for ${esc(product.name)}"><svg viewBox="0 0 280 210" aria-hidden="true"><path d="M140 183V35M140 143C91 148 63 120 62 81C102 79 135 99 140 143ZM141 112C187 114 218 88 218 52C180 49 150 69 141 112Z" fill="#6B7D4E" stroke="#153D32" stroke-width="2"/></svg></div>
        <div class="flex flex-1 flex-col p-4"><p class="eyebrow">${esc(product.category)}</p><h2 class="serif product-title mt-1.5" data-product-name>${esc(product.name)}</h2><p class="muted mt-1.5 text-sm">${esc(product.tagline)}</p><p class="mt-auto pt-3 font-bold text-[#153d32]" data-product-price>${money(product.variants[0].price)}</p></div></a>
        <div class="mt-auto flex items-center justify-between border-t border-[#dedfd3] px-4 py-2.5"><span class="text-xs text-[#64736a]" data-product-stock>${product.stock > 0 ? `In stock (${product.stock})` : 'Out of stock'}</span><button class="btn btn-light !min-h-9 px-3 py-1.5 text-sm" type="button" data-add-product data-product-id="${esc(product.id)}" ${product.stock <= 0 ? 'disabled' : ''}>Add</button></div>`;
      grid.append(card);
    });
  }
  const run = (): void => {
    const term = (search?.value ?? '').trim().toLowerCase();
    const selected = category?.value ?? '';
    const order = sort?.value ?? 'featured';
    const cards = [...document.querySelectorAll<HTMLElement>('[data-product-card]')];
    cards.forEach((card) => {
      const product = getProducts().find((item) => item.id === card.dataset.productId);
      if (!product) return;
      const shown = (!term || `${product.name} ${product.category} ${product.ingredients.join(' ')}`.toLowerCase().includes(term))
        && (!selected || product.category === selected);
      card.hidden = !shown;
    });
    if (grid) {
      cards.sort((a, b) => {
        const one = getProducts().find((item) => item.id === a.dataset.productId);
        const two = getProducts().find((item) => item.id === b.dataset.productId);
        if (!one || !two) return 0;
        if (order === 'price-low') return one.variants[0].price - two.variants[0].price;
        if (order === 'price-high') return two.variants[0].price - one.variants[0].price;
        return catalogProducts.findIndex((p) => p.id === one.id) - catalogProducts.findIndex((p) => p.id === two.id);
      });
      cards.forEach((card) => grid.append(card));
    }
  };
  [search, category, sort].forEach((input) => input?.addEventListener('input', run));
  run();
}

function hydrateCart(): void {
  const root = document.querySelector<HTMLElement>('[data-cart-root]');
  if (!root) return;
  const render = (): void => {
    const cart = getCart();
    const products = getProducts();
    const valid = cart.filter((line) => products.some((product) => product.id === line.productId));
    const subtotal = valid.reduce((sum, line) => {
      const product = products.find((item) => item.id === line.productId)!;
      return sum + variantPrice(product, line.variant) * line.quantity;
    }, 0);
    root.innerHTML = valid.length ? `
      <div class="grid gap-8 lg:grid-cols-[1.5fr_.8fr]">
        <div class="space-y-3">${valid.map((line) => {
          const product = products.find((item) => item.id === line.productId)!;
          const price = variantPrice(product, line.variant);
          return `<article class="card flex flex-wrap items-center justify-between gap-4 p-4" data-cart-line="${esc(line.productId)}" data-variant="${esc(line.variant)}">
            <div><h2 class="serif text-2xl">${esc(product.name)}</h2><p class="muted text-sm">${esc(line.variant)} · ${money(price)} · ${product.stock} in demo stock</p></div>
            <label class="flex items-center gap-2 text-sm">Quantity <input class="control w-20" data-quantity type="number" min="1" max="${Math.max(1, product.stock)}" value="${Math.min(line.quantity, Math.max(1, product.stock))}" aria-label="Quantity of ${esc(product.name)}"></label>
            <strong>${money(price * line.quantity)}</strong>
            <button type="button" class="btn btn-light" data-remove-line>Remove</button>
          </article>`;
        }).join('')}</div>
        <aside class="card h-fit p-6"><p class="eyebrow">Demo order summary</p><p class="mt-4 flex justify-between"><span>Subtotal</span><strong>${money(subtotal)}</strong></p><p class="muted mt-2 text-sm">Discounts are calculated at checkout. Shipping details will be confirmed before a real launch.</p><p class="mt-2 text-xs text-[#9c4a2d]" role="status" data-cart-feedback></p><a class="btn mt-5 w-full" href="${BASE}checkout/">Continue to checkout</a></aside>
      </div>` : `<div class="card p-10 text-center"><h2 class="serif">Your bag is taking a breather.</h2><p class="muted my-4">Add a tea to begin a demo order.</p><a class="btn" href="${BASE}shop/">Explore the tea shelf</a></div>`;
    root.querySelectorAll<HTMLButtonElement>('[data-remove-line]').forEach((button) => button.addEventListener('click', () => {
      const line = button.closest<HTMLElement>('[data-cart-line]');
      write(KEYS.cart, getCart().filter((item) => item.productId !== line?.dataset.cartLine || item.variant !== line?.dataset.variant));
      render();
      updateCartCount();
    }));
    root.querySelectorAll<HTMLInputElement>('[data-quantity]').forEach((input) => input.addEventListener('change', () => {
      const line = input.closest<HTMLElement>('[data-cart-line]');
      const cart = getCart();
      const item = cart.find((entry) => entry.productId === line?.dataset.cartLine && entry.variant === line?.dataset.variant);
      const product = products.find((entry) => entry.id === line?.dataset.cartLine);
      if (item && product) {
        const otherQty = productCartQty(cart, product.id) - item.quantity;
        const maxAllowed = Math.max(1, product.stock - otherQty);
        const requested = Math.max(1, Number(input.value) || 1);
        item.quantity = Math.min(maxAllowed, requested);
        write(KEYS.cart, cart);
        render();
        updateCartCount();
        if (requested > maxAllowed) {
          const feedback = root.querySelector<HTMLElement>('[data-cart-feedback]');
          if (feedback) feedback.textContent = `Capped at ${product.stock} available in demo stock.`;
        }
      }
    }));
  };
  render();
}

function packCount(cart: Cart): number {
  return cart.reduce((sum, line) => sum + line.quantity, 0);
}

function calculateDiscount(subtotal: number, cart: Cart, codeText: string): number {
  const byPacks = packCount(cart) >= 4 ? subtotal * .15 : packCount(cart) >= 3 ? subtotal * .10 : 0;
  const code = read<Code[]>(KEYS.codes, discountCodes).find((item) =>
    item.active && item.code.toLowerCase() === codeText.trim().toLowerCase()
    && (!item.expiresAt || item.expiresAt >= new Date().toISOString().slice(0, 10)));
  const byCode = code ? subtotal * Math.max(0, Math.min(100, code.value)) / 100 : 0;
  return Math.min(subtotal, Math.max(byPacks, byCode));
}

function hydrateCheckout(): void {
  const form = document.querySelector<HTMLFormElement>('[data-checkout-form]');
  if (!form) return;
  const cart = getCart();
  const products = getProducts();
  const subtotal = cart.reduce((sum, line) => {
    const product = products.find((item) => item.id === line.productId);
    return sum + (product ? variantPrice(product, line.variant) * line.quantity : 0);
  }, 0);
  const summary = document.querySelector<HTMLElement>('[data-checkout-summary]');
  const discountInfo = document.querySelector<HTMLElement>('[data-discount-info]');
  const checkoutFeedback = document.querySelector<HTMLElement>('[data-checkout-feedback]');
  const codeInput = form.querySelector<HTMLInputElement>('[name=discount]');
  const recalc = (): number => {
    const discount = calculateDiscount(subtotal, cart, codeInput?.value ?? '');
    if (summary) summary.innerHTML = `<span>Subtotal</span><strong>${money(subtotal)}</strong><span>Best available discount</span><strong>−${money(discount)}</strong><span class="font-bold">Demo total</span><strong class="font-bold">${money(subtotal - discount)}</strong>`;
    return discount;
  };
  codeInput?.addEventListener('input', () => {
    recalc();
    if (discountInfo) discountInfo.textContent = codeInput.value ? 'The best single eligible discount is applied at checkout.' : '';
  });
  recalc();
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!cart.length) {
      window.location.href = `${BASE}cart/`;
      return;
    }
    if (!form.reportValidity()) return;
    const currentProducts = getProducts();
    const unavailable = cart.find((line) => {
      const product = currentProducts.find((item) => item.id === line.productId);
      return !product || product.stock < line.quantity;
    });
    if (unavailable) {
      if (checkoutFeedback) checkoutFeedback.textContent = 'A selected tea has insufficient demo stock. Update your bag or ask the demo admin to restock.';
      return;
    }
    const values = new FormData(form);
    const discount = calculateDiscount(subtotal, cart, String(values.get('discount') ?? ''));
    const paymentMethod = String(values.get('payment')) === 'cod' ? 'cod' : 'simulated-razorpay';
    const productsNow = getProducts();
    const id = `DEMO-${Date.now().toString().slice(-8)}`;
    const order: Order = {
      id,
      createdAt: new Date().toISOString(),
      customer: {
        name: String(values.get('name')),
        phone: String(values.get('phone')),
        email: String(values.get('email')),
        address: String(values.get('address')),
        pin: String(values.get('pin')),
      },
      items: cart.flatMap((line) => {
        const product = productsNow.find((item) => item.id === line.productId);
        return product ? [{ productId: product.id, productName: product.name, variant: line.variant, quantity: line.quantity, unitPrice: variantPrice(product, line.variant) }] : [];
      }),
      subtotal,
      discount,
      total: Math.max(0, subtotal - discount),
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      status: 'pending',
      courier: '',
      trackingNumber: '',
    };
    write(KEYS.orders, [...getOrders(), order]);
    cart.forEach((line) => {
      const product = productsNow.find((item) => item.id === line.productId);
      if (product) product.stock = Math.max(0, product.stock - line.quantity);
    });
    write(KEYS.products, productsNow);
    write(KEYS.cart, []);
    window.location.href = `${BASE}order/?id=${encodeURIComponent(id)}`;
  });
}

function hydrateCustomProduct(): void {
  const root = document.querySelector<HTMLElement>('[data-custom-product-root]');
  if (!root) return;
  const slug = new URLSearchParams(window.location.search).get('slug');
  const product = getProducts().find((item) => item.slug === slug);
  if (!product) {
    const heading = root.querySelector('h1');
    if (heading) heading.textContent = 'This demo product is not available in this browser.';
    return;
  }
  root.innerHTML = `<nav class="mb-5 text-sm text-[#64736a]" aria-label="Breadcrumb"><a href="${BASE}">Home</a> / <a href="${BASE}shop/">Shop</a> / <span aria-current="page">${esc(product.name)}</span></nav>
    <div class="grid gap-8 md:grid-cols-2"><div class="product-art art-${esc(product.color)}" role="img" aria-label="Original botanical illustration for ${esc(product.name)}"><svg viewBox="0 0 280 210" aria-hidden="true"><path d="M140 183V35M140 143C91 148 63 120 62 81C102 79 135 99 140 143ZM141 112C187 114 218 88 218 52C180 49 150 69 141 112Z" fill="#73916B" stroke="#315B3F" stroke-width="2"/></svg></div>
    <div><p class="eyebrow">${esc(product.category)} · Demo-added</p><h1 class="mt-3 text-5xl">${esc(product.name)}</h1><p class="mt-5 text-lg">${esc(product.tagline)}</p><p class="muted mt-3">${esc(product.description)}</p>
    <form class="mt-7 max-w-md" data-custom-add-form><input type="hidden" name="productId" value="${esc(product.id)}"><div class="field"><label for="custom-variant">Choose an option</label><select id="custom-variant" name="variant">${product.variants.map((item) => `<option value="${esc(item.label)}">${esc(item.label)} · ${money(item.price)}</option>`).join('')}</select></div>
    <div class="field max-w-32"><label for="custom-quantity">Quantity</label><input id="custom-quantity" name="quantity" type="number" min="1" max="99" value="1"></div><p class="mb-3 text-sm text-[#64736a]" data-detail-stock>${product.stock > 0 ? `In stock (${product.stock} available in demo)` : 'Out of stock in this browser demo'}</p><button class="btn w-full" type="submit" ${product.stock <= 0 ? 'disabled' : ''}>Add to demo bag</button><p class="mt-2 text-sm" role="status" data-cart-feedback></p></form>
    <ul class="mt-6 list-disc pl-5"><li>Ingredients: To be confirmed</li></ul><p class="mt-6 border-l-2 border-[#d89032] bg-[#f0ecdf] p-4 text-sm"><strong>Food disclaimer.</strong> Tea is a food, not medicine. Information is for general lifestyle education only.</p></div></div>`;
  root.querySelector<HTMLFormElement>('[data-custom-add-form]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget as HTMLFormElement);
    addToCart(String(data.get('productId')), String(data.get('variant')), Math.max(1, Number(data.get('quantity')) || 1));
  });
}

function hydrateOrder(): void {
  const root = document.querySelector<HTMLElement>('[data-order-root]');
  if (!root) return;
  const orderId = new URLSearchParams(window.location.search).get('id') ?? '';
  const order = getOrders().find((item) => item.id === orderId);
  root.innerHTML = order ? `<div class="card mx-auto max-w-2xl p-8">
    <p class="eyebrow">Demo confirmation · ${esc(order.id)}</p><h2 class="serif mt-3">A lovely choice, ${esc(order.customer.name)}.</h2>
    <p class="muted mt-3">This is a simulated order only. No payment or shipment has been initiated.</p>
    <div class="my-6 border-y border-[#dedfd3] py-4">${order.items.map((item) => `<p class="flex justify-between gap-4 py-1"><span>${esc(item.productName)} · ${esc(item.variant)} × ${item.quantity}</span><strong>${money(item.unitPrice * item.quantity)}</strong></p>`).join('')}</div>
    <p class="flex justify-between"><span>Demo total</span><strong>${money(order.total)}</strong></p><p class="mt-2 text-sm">Payment: ${order.paymentMethod === 'cod' ? 'Cash on delivery (demo)' : 'Simulated Razorpay (demo)'} · Status: ${esc(order.paymentStatus)}</p>
    <a class="btn mt-6" href="${BASE}track/">Track a demo order</a>
  </div>` : `<div class="card mx-auto max-w-2xl p-8"><h2 class="serif">We couldn't find that demo order.</h2><a class="btn mt-5" href="${BASE}shop/">Back to the tea shelf</a></div>`;
}

function hydrateTracking(): void {
  const form = document.querySelector<HTMLFormElement>('[data-track-form]');
  const result = document.querySelector<HTMLElement>('[data-track-result]');
  if (!form || !result) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const id = String(new FormData(form).get('orderId') ?? '').trim();
    const order = getOrders().find((item) => item.id.toLowerCase() === id.toLowerCase());
    result.innerHTML = order
      ? `<p class="font-bold">${esc(order.id)} · ${esc(order.status)}</p><p class="text-sm">Courier: ${esc(order.courier || 'Not assigned')} · Tracking: ${esc(order.trackingNumber || 'Not available')}</p><p class="muted mt-2 text-xs">Demo status only. No shipment is in progress.</p>`
      : '<p>No matching demo order. Try the sample code DEMO-1001.</p>';
  });
}

function hydrateForms(): void {
  document.querySelectorAll<HTMLFormElement>('[data-local-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form).entries());
      const kind = form.dataset.localForm;
      const key = kind === 'member' ? KEYS.members : kind === 'signup' ? KEYS.signups : KEYS.enquiries;
      const current = read<Record<string, unknown>[]>(key, []);
      if (kind === 'signup' && data.consent !== 'yes') {
        const status = form.querySelector<HTMLElement>('[data-form-feedback]');
        if (status) status.textContent = 'Please provide consent to join the email list.';
        return;
      }
      write(key, [...current, { ...data, createdAt: new Date().toISOString() }]);
      const status = form.querySelector<HTMLElement>('[data-form-feedback]');
      if (status) status.textContent = kind === 'signup' ? 'Thanks — your email preference is saved in this browser demo.' : 'Thanks — your details are saved in this browser demo.';
      form.reset();
    });
  });
}

function csvDownload(filename: string, rows: Record<string, unknown>[]): void {
  if (!rows.length) return;
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const csv = [headers.join(','), ...rows.map((row) => headers.map((header) => `"${String(row[header] ?? '').replace(/"/g, '""')}"`).join(','))].join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function hydrateAdmin(): void {
  const root = document.querySelector<HTMLElement>('[data-admin-root]');
  if (!root) return;
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-admin-tab]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[data-admin-panel]')];
  const renderProducts = (): void => {
    const body = root.querySelector<HTMLElement>('[data-admin-products]');
    if (!body) return;
    body.innerHTML = getProducts().map((product) => `<tr class="border-t border-[#dedfd3]">
      <td class="p-3"><input class="control min-w-36" aria-label="Product name" data-edit-name="${esc(product.id)}" value="${esc(product.name)}">${product.custom ? '<span class="tag mt-2">Added in demo</span>' : ''}</td>
      <td class="space-y-2 p-3"><label class="block text-xs">₹ <input class="control inline-block w-24" aria-label="Price" type="number" min="0" data-edit-price="${esc(product.id)}" value="${product.variants[0].price}"></label>
      <label class="block text-xs">Stock <input class="control inline-block w-20" aria-label="Stock" type="number" min="0" data-edit-stock="${esc(product.id)}" value="${product.stock}"></label>
      <label class="block text-xs">Image <input class="control inline-block min-w-36" aria-label="Image placeholder label" data-edit-image="${esc(product.id)}" value="${esc(product.image)}"></label></td>
      <td class="p-3"><button class="btn btn-light py-1" data-save-product="${esc(product.id)}">Save</button></td>
      <td class="p-3"><a class="underline" href="${product.custom ? `${BASE}product/?slug=${encodeURIComponent(product.slug)}` : `${BASE}product/${encodeURIComponent(product.slug)}/`}">Open</a></td>
      <td class="space-y-2 p-3"><button class="btn btn-light py-1" data-stock="${esc(product.id)}">− stock</button><button class="btn btn-light py-1" data-delete-product="${esc(product.id)}">Delete</button></td>
    </tr>`).join('');
    body.querySelectorAll<HTMLButtonElement>('[data-save-product]').forEach((button) => button.addEventListener('click', () => {
      const id = button.dataset.saveProduct ?? '';
      const list = getProducts();
      const product = list.find((item) => item.id === id);
      if (!product) return;
      const name = body.querySelector<HTMLInputElement>(`[data-edit-name="${CSS.escape(id)}"]`);
      const price = body.querySelector<HTMLInputElement>(`[data-edit-price="${CSS.escape(id)}"]`);
      const stock = body.querySelector<HTMLInputElement>(`[data-edit-stock="${CSS.escape(id)}"]`);
      const image = body.querySelector<HTMLInputElement>(`[data-edit-image="${CSS.escape(id)}"]`);
      if (name?.value.trim()) product.name = name.value.trim();
      const numericPrice = Number(price?.value);
      if (Number.isFinite(numericPrice) && numericPrice >= 0) product.variants = product.variants.map((item, index) => index === 0 ? { ...item, price: numericPrice } : item);
      const numericStock = Number(stock?.value);
      if (Number.isFinite(numericStock) && numericStock >= 0) product.stock = numericStock;
      product.image = image?.value.trim() || product.image;
      write(KEYS.products, list);
      renderProducts();
      renderDashboard();
    }));
    body.querySelectorAll<HTMLButtonElement>('[data-delete-product]').forEach((button) => button.addEventListener('click', () => {
      if (!window.confirm('Delete this product from this browser demo?')) return;
      write(KEYS.products, getProducts().filter((item) => item.id !== button.dataset.deleteProduct));
      renderProducts();
      renderDashboard();
    }));
    body.querySelectorAll<HTMLButtonElement>('[data-stock]').forEach((button) => button.addEventListener('click', () => {
      const list = getProducts();
      const product = list.find((item) => item.id === button.dataset.stock);
      if (product) product.stock = Math.max(0, product.stock - 1);
      write(KEYS.products, list);
      renderProducts();
      renderDashboard();
    }));
  };
  const renderOrders = (): void => {
    const body = root.querySelector<HTMLElement>('[data-admin-orders]');
    if (!body) return;
    const filter = root.querySelector<HTMLSelectElement>('[data-order-filter]');
    const selectedStatus = filter?.value ?? '';
    body.innerHTML = getOrders().filter((order) => !selectedStatus || order.status === selectedStatus).map((order) => `<tr class="border-t border-[#dedfd3]">
      <td class="p-3">${esc(order.id)}</td><td class="p-3">${esc(order.customer.name)}<br>${esc(order.customer.phone)}</td>
      <td class="p-3">${money(order.total)}</td><td class="p-3"><select class="control" data-order-status="${esc(order.id)}">${['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => `<option ${status === order.status ? 'selected' : ''}>${status}</option>`).join('')}</select></td>
      <td class="p-3"><input class="control mb-1" placeholder="Courier" aria-label="Courier" data-courier="${esc(order.id)}" value="${esc(order.courier)}"><input class="control" placeholder="Tracking number" aria-label="Tracking number" data-tracking="${esc(order.id)}" value="${esc(order.trackingNumber)}"></td>
    </tr>`).join('');
    body.querySelectorAll<HTMLSelectElement>('[data-order-status]').forEach((input) => input.addEventListener('change', () => {
      const orders = getOrders();
      const order = orders.find((item) => item.id === input.dataset.orderStatus);
      if (order) order.status = input.value as Order['status'];
      write(KEYS.orders, orders);
      renderDashboard();
    }));
    body.querySelectorAll<HTMLInputElement>('[data-courier], [data-tracking]').forEach((input) => input.addEventListener('change', () => {
      const orders = getOrders();
      const order = orders.find((item) => item.id === input.dataset.courier || item.id === input.dataset.tracking);
      if (order && input.dataset.courier) order.courier = input.value;
      if (order && input.dataset.tracking) order.trackingNumber = input.value;
      write(KEYS.orders, orders);
    }));
  };
  root.querySelector<HTMLSelectElement>('[data-order-filter]')?.addEventListener('change', renderOrders);
  const renderPayments = (): void => {
    const orders = getOrders();
    const summary = root.querySelector<HTMLElement>('[data-payment-summary]');
    if (summary) {
      const sumBy = (status: Order['paymentStatus']) => orders.filter((o) => o.paymentStatus === status).reduce((s, o) => s + o.total, 0);
      const total = orders.reduce((s, o) => s + o.total, 0);
      summary.innerHTML = [
        ['Total orders', money(total)],
        ['Paid', money(sumBy('paid'))],
        ['Pending', money(sumBy('pending'))],
        ['Failed', money(sumBy('failed'))],
        ['Refunded', money(sumBy('refunded'))],
      ].map(([label, val]) => `<div class="card p-3"><p class="muted text-xs">${label}</p><p class="serif mt-1 text-xl">${val}</p></div>`).join('');
    }
    const body = root.querySelector<HTMLElement>('[data-admin-payments]');
    if (body) body.innerHTML = orders.map((order) => `<tr class="border-t border-[#dedfd3]"><td class="p-3">${esc(order.id)}</td><td class="p-3">${esc(order.paymentMethod)}</td><td class="p-3">${money(order.total)}</td><td class="p-3"><select class="control" data-payment="${esc(order.id)}">${['paid', 'pending', 'failed', 'refunded'].map((status) => `<option ${status === order.paymentStatus ? 'selected' : ''}>${status}</option>`).join('')}</select></td></tr>`).join('');
    body?.querySelectorAll<HTMLSelectElement>('[data-payment]').forEach((input) => input.addEventListener('change', () => {
      const current = getOrders();
      const order = current.find((item) => item.id === input.dataset.payment);
      if (order) order.paymentStatus = input.value as Order['paymentStatus'];
      write(KEYS.orders, current);
      renderPayments();
      renderDashboard();
    }));
  };
  const renderCodes = (): void => {
    const body = root.querySelector<HTMLElement>('[data-admin-codes]');
    if (body) body.innerHTML = read<Code[]>(KEYS.codes, discountCodes).map((code, index) => `<tr class="border-t border-[#dedfd3]"><td class="p-3">${esc(code.code)}</td><td class="p-3">${code.value}%</td><td class="p-3">${esc(code.expiresAt || 'No expiry')}</td><td class="p-3"><button class="btn btn-light py-1" data-code-toggle="${index}">${code.active ? 'Turn off' : 'Turn on'}</button></td></tr>`).join('');
    body?.querySelectorAll<HTMLButtonElement>('[data-code-toggle]').forEach((button) => button.addEventListener('click', () => {
      const codes = read<Code[]>(KEYS.codes, discountCodes);
      const code = codes[Number(button.dataset.codeToggle)];
      if (code) code.active = !code.active;
      write(KEYS.codes, codes);
      renderCodes();
    }));
  };
  const renderDashboard = (): void => {
    const orders = getOrders();
    const products = getProducts();
    const stats = root.querySelector<HTMLElement>('[data-admin-stats]');
    if (stats) stats.innerHTML = [
      ['Orders', orders.length], ['Demo sales', money(orders.reduce((sum, order) => sum + order.total, 0))],
      ['Pending shipments', orders.filter((order) => order.status === 'pending' || order.status === 'processing').length],
      ['Low stock', products.filter((product) => product.stock < 8).length],
      ['Club members', read<Record<string, unknown>[]>(KEYS.members, []).length],
      ['Email signups', read<Signup[]>(KEYS.signups, []).length],
    ].map(([label, value]) => `<div class="card p-4"><p class="muted text-sm">${label}</p><p class="serif mt-2 text-3xl">${value}</p></div>`).join('');
  };
  const renderSimpleRecords = (): void => {
    const map: [string, string][] = [['members', KEYS.members], ['signups', KEYS.signups], ['enquiries', KEYS.enquiries]];
    map.forEach(([kind, key]) => {
      const body = root.querySelector<HTMLElement>(`[data-admin-${kind}]`);
      if (!body) return;
      const rows = read<Record<string, unknown>[]>(key, []);
      body.innerHTML = rows.length ? rows.map((row) => `<tr class="border-t border-[#dedfd3]">${Object.entries(row).map(([, value]) => `<td class="p-3">${esc(value)}</td>`).join('')}</tr>`).join('') : '<tr><td class="p-3 muted">No browser-demo entries yet.</td></tr>';
    });
  };
  const renderOffers = (): void => {
    const form = root.querySelector<HTMLFormElement>('[data-offer-form]');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form).entries());
      const codes = read<Code[]>(KEYS.codes, discountCodes);
      codes.push({ code: String(values.code).trim().toUpperCase(), kind: 'percent', value: Number(values.value), active: true, expiresAt: String(values.expiresAt) });
      write(KEYS.codes, codes);
      renderCodes();
      form.reset();
    });
    renderCodes();
  };
  const exportRows = (selector: string, filename: string, getRows: () => Record<string, unknown>[]): void => {
    root.querySelectorAll<HTMLButtonElement>(selector).forEach((button) => button.addEventListener('click', () => csvDownload(filename, getRows())));
  };

  tabs.forEach((tab) => tab.addEventListener('click', () => {
    tabs.forEach((item) => item.setAttribute('aria-selected', String(item === tab)));
    panels.forEach((panel) => { panel.hidden = panel.dataset.adminPanel !== tab.dataset.adminTab; });
  }));
  root.querySelector<HTMLFormElement>('[data-product-form]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    const name = String(values.name).trim();
    const slug = String(values.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
    const id = `custom-${Date.now()}`;
    const created: StoredProduct = {
      id, slug, name, tagline: String(values.tagline || name), description: String(values.description || name),
      ingredients: ['To be confirmed'],
      variants: [{ label: 'Option A', price: Math.max(0, Number(values.price)) }],
      stock: Math.max(0, Number(values.stock)), image: String(values.image || 'Original botanical illustration'), color: 'sage', category: String(values.category || 'Herbal tea'), blogSlugs: [], custom: true,
    };
    write(KEYS.products, [...getProducts(), created]);
    form.reset();
    renderProducts();
    renderDashboard();
    const feedback = root.querySelector<HTMLElement>('[data-product-feedback]');
    if (feedback) feedback.innerHTML = `Added to this browser demo. <a class="underline" href="${BASE}product/?slug=${encodeURIComponent(created.slug)}">Open product page</a>`;
  });
  const flattenOrders = (): Record<string, unknown>[] => getOrders().map((order) => ({
    id: order.id,
    createdAt: order.createdAt,
    customerName: order.customer.name,
    customerPhone: order.customer.phone,
    customerEmail: order.customer.email,
    customerAddress: order.customer.address,
    customerPin: order.customer.pin,
    items: order.items.map((item) => `${item.productName} (${item.variant}) x${item.quantity}`).join('; '),
    subtotal: order.subtotal,
    discount: order.discount,
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    status: order.status,
    courier: order.courier,
    trackingNumber: order.trackingNumber,
  }));
  root.querySelectorAll<HTMLButtonElement>('[data-export]').forEach((button) => button.addEventListener('click', () => {
    const type = button.dataset.export;
    if (type === 'orders') csvDownload('ekashaa-demo-orders.csv', flattenOrders());
    if (type === 'payments') csvDownload('ekashaa-demo-payments.csv', getOrders().map(({ id, paymentMethod, paymentStatus, total, createdAt }) => ({ id, paymentMethod, paymentStatus, total, createdAt })));
    if (type === 'members') csvDownload('ekashaa-demo-members.csv', [...read<Record<string, unknown>[]>(KEYS.members, []), ...read<Record<string, unknown>[]>(KEYS.signups, []), ...read<Record<string, unknown>[]>(KEYS.enquiries, [])]);
  }));
  exportRows('[data-export-orders]', 'ekashaa-demo-orders.csv', flattenOrders);
  exportRows('[data-export-payments]', 'ekashaa-demo-payments.csv', () => getOrders().map(({ id, paymentMethod, paymentStatus, total, createdAt }) => ({ id, paymentMethod, paymentStatus, total, createdAt })));
  exportRows('[data-export-contacts]', 'ekashaa-demo-contacts.csv', () => [...read<Record<string, unknown>[]>(KEYS.members, []), ...read<Record<string, unknown>[]>(KEYS.signups, []), ...read<Record<string, unknown>[]>(KEYS.enquiries, [])]);
  root.querySelector<HTMLFormElement>('[data-seo-form]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const values = Object.fromEntries(new FormData(form).entries());
    const seo = read<Record<string, unknown>>(KEYS.seo, {});
    seo[String(values.path)] = { title: values.title, description: values.description, keywords: values.keywords };
    write(KEYS.seo, seo);
    const feedback = root.querySelector<HTMLElement>('[data-seo-feedback]');
    if (feedback) feedback.textContent = 'SEO notes saved in this browser demo. Static page metadata remains in the source files.';
  });

  renderProducts();
  renderOrders();
  renderPayments();
  renderOffers();
  renderDashboard();
  renderSimpleRecords();
  const planner = root.querySelector<HTMLElement>('[data-content-planner]');
  const plannerDataEl = planner?.querySelector<HTMLScriptElement>('[data-planner-data]');
  if (planner && plannerDataEl?.textContent) {
    let rows: BlogPlanRow[] = [];
    try {
      rows = JSON.parse(plannerDataEl.textContent) as BlogPlanRow[];
    } catch {
      rows = [];
    }
    const searchInput = planner.querySelector<HTMLInputElement>('[data-planner-search]');
    const clusterSelect = planner.querySelector<HTMLSelectElement>('[data-planner-cluster]');
    const statusSelect = planner.querySelector<HTMLSelectElement>('[data-planner-status]');
    const sortSelect = planner.querySelector<HTMLSelectElement>('[data-planner-sort]');
    const body = planner.querySelector<HTMLElement>('[data-planner-body]');
    const countEl = planner.querySelector<HTMLElement>('[data-planner-count]');
    const pageEl = planner.querySelector<HTMLElement>('[data-planner-page]');
    const prevBtn = planner.querySelector<HTMLButtonElement>('[data-planner-prev]');
    const nextBtn = planner.querySelector<HTMLButtonElement>('[data-planner-next]');
    const pageSize = 25;
    let currentPage = 1;

    const renderPlanner = (resetPage = false): void => {
      if (resetPage) currentPage = 1;
      const term = (searchInput?.value ?? '').trim().toLowerCase();
      const cluster = clusterSelect?.value ?? '';
      const status = statusSelect?.value ?? '';
      const sortDir = sortSelect?.value === 'desc' ? 'desc' : 'asc';

      const filtered = rows.filter((row) => {
        if (cluster && row.cluster !== cluster) return false;
        if (status && row.status !== status) return false;
        if (!term) return true;
        return `${row.id} ${row.cluster} ${row.workingTitle} ${row.type} ${row.targetKeyword} ${row.productLink} ${row.linkToPillar} ${row.linkToRelatedPost} ${row.status}`
          .toLowerCase()
          .includes(term);
      }).sort((a, b) => sortDir === 'desc' ? b.publishOrder - a.publishOrder : a.publishOrder - b.publishOrder);

      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      currentPage = Math.max(1, Math.min(currentPage, totalPages));
      const startIndex = (currentPage - 1) * pageSize;
      const pageRows = filtered.slice(startIndex, startIndex + pageSize);

      if (body) {
        body.innerHTML = pageRows.length
          ? pageRows.map((row) => {
              const linkHtml = row.productLink.startsWith('/')
                ? `<a class="underline text-[#153d32]" href="${esc(`${BASE}${row.productLink.slice(1)}`)}">${esc(row.productLink)}</a>`
                : esc(row.productLink);
              return `<tr class="border-t border-[#dedfd3] align-top">
                <td class="p-3 whitespace-nowrap">${row.publishOrder}</td>
                <td class="p-3 whitespace-nowrap">${row.id}</td>
                <td class="p-3">${esc(row.cluster)}</td>
                <td class="p-3 font-medium">${esc(row.workingTitle)}</td>
                <td class="p-3 whitespace-nowrap">${esc(row.type)}</td>
                <td class="p-3">${esc(row.targetKeyword)}</td>
                <td class="p-3 whitespace-nowrap">${linkHtml}</td>
                <td class="p-3">${esc(row.linkToPillar)}</td>
                <td class="p-3">${esc(row.linkToRelatedPost)}</td>
                <td class="p-3 whitespace-nowrap">${esc(row.status)}</td>
              </tr>`;
            }).join('')
          : '<tr><td class="p-4 muted" colspan="10">No matching rows in the content planner.</td></tr>';
      }

      if (countEl) {
        countEl.textContent = total
          ? `Showing ${startIndex + 1}–${startIndex + pageRows.length} of ${total}`
          : 'Showing 0 of 0';
      }
      if (pageEl) pageEl.textContent = `Page ${currentPage} of ${totalPages}`;
      if (prevBtn) prevBtn.disabled = currentPage <= 1;
      if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
    };

    searchInput?.addEventListener('input', () => renderPlanner(true));
    clusterSelect?.addEventListener('change', () => renderPlanner(true));
    statusSelect?.addEventListener('change', () => renderPlanner(true));
    sortSelect?.addEventListener('change', () => renderPlanner(true));
    prevBtn?.addEventListener('click', () => { currentPage -= 1; renderPlanner(false); });
    nextBtn?.addEventListener('click', () => { currentPage += 1; renderPlanner(false); });
    renderPlanner(false);
  }
  const linksCheck = root.querySelector<HTMLElement>('[data-seo-links]');
  if (linksCheck) {
    const pages = ['/', '/shop/', '/bundle/', '/cart/', '/checkout/', '/club/', '/offers/', '/our-story/', '/journal/', '/faq/', '/contact/', '/policies/'];
    Promise.all(pages.map(async (path) => {
      try {
        const response = await fetch(`${BASE}${path.replace(/^\//, '')}`);
        if (!response.ok) return { path, count: 0 };
        const html = await response.text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const count = [...doc.querySelectorAll<HTMLAnchorElement>('a[href]')].filter((link) => {
          const href = link.getAttribute('href') ?? '';
          return href.startsWith(BASE) || href.startsWith('/') && !href.startsWith('//');
        }).length;
        return { path, count };
      } catch {
        return { path, count: 0 };
      }
    })).then((results) => {
      if (linksCheck) linksCheck.innerHTML = results.map(({ path, count }) => `<p class="border-b border-[#dedfd3] py-2">${esc(path)} — ${count ? `${count} internal links found` : '<strong class="text-[#9c4a2d]">No internal links detected or page unavailable</strong>'}</p>`).join('');
    });
  }
}

document.querySelector<HTMLButtonElement>('[data-menu-toggle]')?.addEventListener('click', (event) => {
  const button = event.currentTarget as HTMLButtonElement;
  const nav = document.getElementById('mobile-nav');
  const expanded = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!expanded));
  nav?.classList.toggle('hidden', expanded);
});

document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLButtonElement>('[data-add-product]');
  if (!button) return;
  const card = button.closest<HTMLElement>('[data-product-id]') ?? button;
  addToCart(button.dataset.productId ?? card.dataset.productId ?? '', button.dataset.variant ?? 'Option A');
});

document.querySelectorAll<HTMLFormElement>('[data-product-add-form]').forEach((form) => form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const productId = String(data.get('productId'));
  const variant = String(data.get('variant') ?? 'Option A');
  const quantity = Math.max(1, Math.min(99, Number(data.get('quantity')) || 1));
  addToCart(productId, variant, quantity);
}));

document.querySelectorAll<HTMLInputElement>('[data-bundle-select]').forEach((input) => {
  const product = getProducts().find((item) => item.id === input.value);
  if (product && product.stock <= 0) {
    input.disabled = true;
    input.checked = false;
  }
  input.addEventListener('change', () => {
    const quantityField = document.querySelector<HTMLElement>('[data-bundle-count]');
    const selected = document.querySelectorAll<HTMLInputElement>('[data-bundle-select]:checked').length;
    if (quantityField) quantityField.textContent = `${selected} selected`;
  });
});
document.querySelector<HTMLButtonElement>('[data-bundle-add]')?.addEventListener('click', () => {
  const checked = [...document.querySelectorAll<HTMLInputElement>('[data-bundle-select]:checked')];
  let added = 0;
  let capped = 0;
  checked.forEach((input) => {
    const before = getCart().reduce((s, l) => s + l.quantity, 0);
    addToCart(input.value, input.dataset.variant ?? 'Option A');
    const after = getCart().reduce((s, l) => s + l.quantity, 0);
    if (after > before) added++;
    else capped++;
  });
  const status = document.querySelector<HTMLElement>('[data-cart-feedback]');
  if (status) {
    status.textContent = capped && !added
      ? 'Selected teas are at their available demo stock limit.'
      : capped
        ? `Added ${added} tea(s); ${capped} at demo stock limit.`
        : 'Your selected teas are in the demo bag.';
  }
});

updateCartCount();
hydrateProductCards();
hydrateProductDetail();
hydrateShop();
hydrateCustomProduct();
hydrateCart();
hydrateCheckout();
hydrateOrder();
hydrateTracking();
hydrateForms();
hydrateAdmin();

