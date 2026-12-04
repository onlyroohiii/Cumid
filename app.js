const products = [
  { id: "lavender-bloom", name: "Lavender Bloom", category: "Floral", description: "For your late-night notes.", image: "lavender-bloom.webp", slug: "lavender-bloom", ref: "CUMID-FL-001" },
  { id: "kal-se-productive", name: "Kal Se Productive", category: "Hinglish", description: "Tomorrow looks productive.", image: "kal-se-productive.webp", slug: "kal-se-productive", ref: "CUMID-HG-001" },
  { id: "low-battery", name: "Low Battery", category: "Cute", description: "Big plans. Very little charge.", image: "low-battery.webp", slug: "low-battery", ref: "CUMID-CT-001" },
  { id: "complicated-thoughts", name: "Complicated Thoughts", category: "Cute", description: "A place for the overthinking.", image: "complicated-thoughts.webp", slug: "complicated-thoughts", ref: "CUMID-CT-002" },
  { id: "grounded-temporarily", name: "Grounded, Temporarily", category: "Cars & Jets", description: "For the next takeoff.", image: "grounded-temporarily.webp", slug: "grounded-temporarily", ref: "CUMID-CJ-001" },
  { id: "plans-in-overdrive", name: "Plans in Overdrive", category: "Cars & Jets", description: "Ideas in the fast lane.", image: "plans-in-overdrive.webp", slug: "plans-in-overdrive", ref: "CUMID-CJ-002" },
  { id: "soft-looks-strong-opinions", name: "Soft Looks, Strong Opinions", category: "Cute", description: "Sweet cover. Clear opinions.", image: "soft-looks-strong-opinions.webp", slug: "soft-looks-strong-opinions", ref: "CUMID-CT-003" },
  { id: "afterburner", name: "Afterburner", category: "Cars & Jets", description: "A notebook for flight plans.", image: "afterburner.webp", slug: "afterburner", ref: "CUMID-CJ-003" },
  { id: "desi-by-default", name: "Desi by Default", category: "Originals", description: "Everyday India, on your cover.", image: "desi-by-default.webp", slug: "desi-by-default", ref: "CUMID-OR-001" },
  { id: "built-for-grit", name: "Built for Grit", category: "Originals", description: "For plans that take persistence.", image: "built-for-grit.webp", slug: "built-for-grit", ref: "CUMID-OR-002" },
  { id: "boo-whatever", name: "Boo. Whatever.", category: "Cute", description: "A little spooky. Mostly unbothered.", image: "boo-whatever.webp", slug: "boo-whatever", ref: "CUMID-CT-004" },
  { id: "too-many-tabs", name: "Too Many Tabs", category: "Originals", description: "Write one thought down. Then the next.", image: "too-many-tabs.webp", slug: "too-many-tabs", ref: "CUMID-OR-003" },
  { id: "hero-in-progress", name: "Hero in Progress", category: "Originals", description: "Still figuring out the superpowers.", image: "hero-in-progress.webp", slug: "hero-in-progress", ref: "CUMID-OR-004" },
];

const productById = Object.fromEntries(products.map((product) => [product.id, product]));
const categories = ["Floral", "Cute", "Hinglish", "Cars & Jets", "Originals"];
const moods = {
  quiet: { id: "lavender-bloom", label: "FOR SLOWER DAYS" },
  sunny: { id: "desi-by-default", label: "FOR EVERYDAY SUNSHINE" },
  curious: { id: "too-many-tabs", label: "FOR ALL THOSE IDEAS" },
};
const bag = [];
const favourites = new Set();
let selectedId = moods.quiet.id;
let toastTimer;
const toast = document.querySelector("[data-toast]");
const book = document.querySelector("[data-book]");
const bagDialog = document.querySelector(".bag-dialog");

function renderCatalog() {
  const filters = document.querySelector("[data-category-filters]");
  const groups = document.querySelector("[data-catalog-groups]");
  const groupedProducts = categories.flatMap((category) => products.filter((product) => product.category === category));
  const getCheckoutUrl = (product) => `https://cumid.store/checkout?product=${encodeURIComponent(product.ref)}`;
  const renderCard = (product, index) => `
    <article class="product-card" data-product-card="${product.id}">
      <div class="product-image">
        <a class="product-artwork-link" href="https://cumid.store/products/${product.slug}" target="_blank" rel="noopener noreferrer" aria-label="View ${product.name} on the CUMID store">
          <img class="product-artwork" src="${product.image}" alt="${product.name} cover design preview" loading="lazy" />
        </a>
        <button class="product-heart" type="button" data-card-favorite="${product.id}" aria-label="Save ${product.name} to favourites" aria-pressed="false">♡</button>
        <span class="product-sticker">${product.category}</span>
      </div>
      <div class="product-meta"><div><span class="product-number">${String(index + 1).padStart(2, "0")} / ${products.length}</span><h3>${product.name}</h3></div><button class="add-button" type="button" data-add="${product.id}" aria-label="Add ${product.name} to your shortlist">+</button></div>
      <p>${product.description}</p>
      <div class="product-purchase"><span class="product-price">₹149 <s>₹200</s></span><a class="product-link" href="${getCheckoutUrl(product)}" target="_blank" rel="noopener noreferrer" aria-label="Checkout ${product.name} with CUMID">Checkout <span aria-hidden="true">↗</span></a></div>
    </article>`;

  filters.innerHTML = `<button class="category-filter is-selected" type="button" data-category-filter="all" aria-pressed="true">All covers <span>${products.length}</span></button>${categories.map((category) => {
    const count = products.filter((product) => product.category === category).length;
    return `<button class="category-filter" type="button" data-category-filter="${category}" aria-pressed="false">${category} <span>${count}</span></button>`;
  }).join("")}`;

  let catalogIndex = 0;
  groups.innerHTML = categories.map((category) => {
    const items = groupedProducts.filter((product) => product.category === category);
    const categoryId = category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const cards = items.map((product) => renderCard(product, catalogIndex++)).join("");
    return `<section class="catalog-group" id="category-${categoryId}" data-catalog-group="${category}" aria-labelledby="category-${categoryId}-title"><div class="catalog-group-heading"><h3 id="category-${categoryId}-title">${category}</h3><span>${items.length} ${items.length === 1 ? "design" : "designs"}</span></div><div class="product-grid">${cards}</div></section>`;
  }).join("");

  filters.querySelectorAll("[data-category-filter]").forEach((button) => button.addEventListener("click", () => filterCatalog(button.dataset.categoryFilter)));

  document.querySelector("[data-cover-picker]").innerHTML = products.map((product) => `
    <button class="cover-swatch" type="button" data-cover-choice="${product.id}" aria-label="Preview ${product.name}" aria-pressed="false" title="${product.name}">
      <img src="${product.image}" alt="" loading="lazy" />
    </button>`).join("");

  document.querySelectorAll("[data-cover-choice]").forEach((button) => button.addEventListener("click", () => setCover(button.dataset.coverChoice)));
  document.querySelectorAll("[data-card-favorite]").forEach((button) => button.addEventListener("click", () => toggleFavourite(button.dataset.cardFavorite)));
  document.querySelectorAll("[data-add]").forEach((button) => button.addEventListener("click", () => {
    const id = button.dataset.add;
    bag.push(id);
    updateBag();
    showToast(`${productById[id].name} added to your shortlist`);
    button.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 280, easing: "ease-out" });
  }));
}

function filterCatalog(category) {
  document.querySelectorAll("[data-catalog-group]").forEach((group) => {
    group.hidden = category !== "all" && group.dataset.catalogGroup !== category;
  });
  document.querySelectorAll("[data-category-filter]").forEach((button) => {
    const selected = button.dataset.categoryFilter === category;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2300);
}

function setCover(id) {
  const item = productById[id];
  if (!item) return;
  selectedId = id;
  document.querySelectorAll("[data-main-cover] img, [data-match-cover] img").forEach((image) => {
    image.src = item.image;
    image.alt = `${item.name} diary cover design preview`;
  });
  document.querySelectorAll("[data-cover-choice]").forEach((button) => {
    const active = button.dataset.coverChoice === id;
    button.classList.toggle("is-selected", active);
    button.setAttribute("aria-pressed", String(active));
  });
  document.querySelectorAll("[data-card-favorite]").forEach((button) => {
    const isFavourite = favourites.has(button.dataset.cardFavorite);
    button.setAttribute("aria-pressed", String(isFavourite));
    button.textContent = isFavourite ? "♥" : "♡";
  });
  const isFavourite = favourites.has(id);
  const favoriteButton = document.querySelector("[data-favorite]");
  favoriteButton.setAttribute("aria-pressed", String(isFavourite));
  favoriteButton.innerHTML = `<span aria-hidden="true">${isFavourite ? "♥" : "♡"}</span> ${isFavourite ? "Saved to favourites" : "Save this cover"}`;
  document.querySelector("[data-match-name]").textContent = item.name;
  document.querySelector("[data-match-description]").textContent = item.description;
}

function setMood(moodId) {
  const match = moods[moodId];
  document.querySelectorAll("[data-mood]").forEach((button) => {
    const active = button.dataset.mood === moodId;
    button.classList.toggle("is-selected", active);
    button.setAttribute("aria-pressed", String(active));
  });
  document.querySelector("[data-match-for]").textContent = match.label;
  setCover(match.id);
}

function toggleFavourite(id) {
  const item = productById[id];
  if (favourites.has(id)) {
    favourites.delete(id);
    showToast(`${item.name} removed from your favourites`);
  } else {
    favourites.add(id);
    showToast(`${item.name} saved to your favourites`);
  }
  setCover(selectedId);
}

function updateBag() {
  const count = bag.length;
  document.querySelectorAll("[data-bag-count]").forEach((node) => node.textContent = count);
  document.querySelector(".bag-button").setAttribute("aria-label", `Open your shortlist, ${count} ${count === 1 ? "item" : "items"}`);
  document.querySelector("[data-dialog-count]").textContent = `(${count})`;
  document.querySelector("[data-bag-empty]").hidden = count > 0;
  const list = document.querySelector("[data-bag-items]");
  const quantities = new Map();
  bag.forEach((id) => quantities.set(id, (quantities.get(id) || 0) + 1));
  list.replaceChildren(...[...quantities.entries()].map(([id, quantity]) => {
    const item = productById[id];
    const row = document.createElement("li");
    const image = document.createElement("img");
    image.className = "bag-item-image";
    image.src = item.image;
    image.alt = "";
    const name = document.createElement("span");
    name.className = "bag-item-name";
    name.textContent = `${item.name} × ${quantity}`;
    const link = document.createElement("a");
    link.href = `https://cumid.store/checkout?product=${encodeURIComponent(item.ref)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Checkout";
    link.setAttribute("aria-label", `Checkout ${item.name} on CUMID`);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove one";
    remove.setAttribute("aria-label", `Remove one ${item.name} from shortlist`);
    remove.addEventListener("click", () => { const index = bag.indexOf(id); if (index >= 0) bag.splice(index, 1); updateBag(); showToast(`${item.name} removed from your shortlist`); });
    row.append(image, name, link, remove);
    return row;
  }));
}

renderCatalog();
document.querySelectorAll("[data-mood]").forEach((button) => button.addEventListener("click", () => setMood(button.dataset.mood)));
document.querySelectorAll("[data-flip]").forEach((button) => button.addEventListener("click", () => {
  const flipped = book.classList.toggle("is-flipped");
  document.querySelectorAll("[data-flip]").forEach((control) => {
    if (control.classList.contains("rotate-hint")) control.innerHTML = flipped ? '<span aria-hidden="true">↻</span> FLIP TO SEE THE FRONT' : '<span aria-hidden="true">↻</span> FLIP TO SEE THE BACK';
    else control.innerHTML = flipped ? 'See the front <span aria-hidden="true">⤾</span>' : 'Turn it around <span aria-hidden="true">⤾</span>';
    control.setAttribute("aria-pressed", String(flipped));
  });
}));
document.querySelector("[data-preview-match]").addEventListener("click", () => document.querySelector("#cover-preview").scrollIntoView({ behavior: "smooth" }));
document.querySelector("[data-favorite]").addEventListener("click", () => toggleFavourite(selectedId));
document.querySelector("[data-open-bag]").addEventListener("click", () => { updateBag(); bagDialog.showModal(); });
bagDialog.addEventListener("click", (event) => { if (event.target === bagDialog) bagDialog.close(); });

const menuToggle = document.querySelector(".menu-toggle");
menuToggle.addEventListener("click", () => {
  const nav = document.querySelector(".main-nav");
  const open = nav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
document.querySelectorAll(".main-nav a").forEach((link) => link.addEventListener("click", () => {
  document.querySelector(".main-nav").classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

setMood("quiet");
updateBag();
