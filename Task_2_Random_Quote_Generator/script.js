
// ==========================================
// QUOTEFLOW - COMPLETE WORKING JAVASCRIPT
// Matched with your existing index.html
// ==========================================

const QUOTES = [
  ["The only way to do great work is to love what you do.", "Steve Jobs", "motivation"],
  ["Success is not final, failure is not fatal: it is the courage to continue that counts.", "Winston Churchill", "success"],
  ["Believe you can and you're halfway there.", "Theodore Roosevelt", "motivation"],
  ["It always seems impossible until it's done.", "Nelson Mandela", "motivation"],
  ["The future belongs to those who believe in the beauty of their dreams.", "Eleanor Roosevelt", "life"],
  ["Do what you can, with what you have, where you are.", "Theodore Roosevelt", "life"],
  ["Whether you think you can or you think you can't, you're right.", "Henry Ford", "success"],
  ["Don't watch the clock; do what it does. Keep going.", "Sam Levenson", "motivation"],
  ["The best way to predict the future is to create it.", "Peter Drucker", "success"],
  ["Everything you've ever wanted is on the other side of fear.", "George Addair", "motivation"],
  ["Start where you are. Use what you have. Do what you can.", "Arthur Ashe", "life"],
  ["Quality is not an act, it is a habit.", "Aristotle", "wisdom"],
  ["Well done is better than well said.", "Benjamin Franklin", "success"],
  ["Dream big and dare to fail.", "Norman Vaughan", "motivation"],
  ["Hardships often prepare ordinary people for an extraordinary destiny.", "C.S. Lewis", "life"],
  ["Simplicity is the ultimate sophistication.", "Leonardo da Vinci", "wisdom"],
  ["Knowledge is power.", "Francis Bacon", "wisdom"],
  ["Your time is limited, so don't waste it living someone else's life.", "Steve Jobs", "life"],
  ["Act as if what you do makes a difference. It does.", "William James", "life"],
  ["The harder I work, the luckier I get.", "Samuel Goldwyn", "success"],
  ["The secret of getting ahead is getting started.", "Mark Twain", "success"],
  ["The journey of a thousand miles begins with a single step.", "Lao Tzu", "wisdom"],
  ["Knowing yourself is the beginning of all wisdom.", "Aristotle", "wisdom"],
  ["In three words I can sum up everything I've learned about life: it goes on.", "Robert Frost", "life"],
  ["Happiness is not something ready made. It comes from your own actions.", "Dalai Lama", "life"],
  ["The only true wisdom is in knowing you know nothing.", "Socrates", "wisdom"],
  ["Success usually comes to those who are too busy to be looking for it.", "Henry David Thoreau", "success"],
  ["Opportunities don't happen. You create them.", "Chris Grosser", "success"],
  ["Don't be afraid to give up the good to go for the great.", "John D. Rockefeller", "success"],
  ["I learned that courage was not the absence of fear, but the triumph over it.", "Nelson Mandela", "motivation"],
  ["The mind is everything. What you think you become.", "Buddha", "wisdom"],
  ["Turn your wounds into wisdom.", "Oprah Winfrey", "wisdom"],
  ["Life is really simple, but we insist on making it complicated.", "Confucius", "life"],
  ["The best time to plant a tree was 20 years ago. The second best time is now.", "Chinese Proverb", "motivation"],
  ["Do something today that your future self will thank you for.", "Sean Patrick Flanery", "motivation"],
  ["Aim for the moon. If you miss, you may hit a star.", "W. Clement Stone", "success"],
  ["Think big thoughts but relish small pleasures.", "H. Jackson Brown Jr.", "life"],
  ["The only limit to our realization of tomorrow will be our doubts of today.", "Franklin D. Roosevelt", "motivation"],
  ["He who has a why to live can bear almost any how.", "Friedrich Nietzsche", "wisdom"],
  ["Great things are done by a series of small things brought together.", "Vincent van Gogh", "success"]
].map((q, i) => ({
  id: i,
  text: q[0],
  author: q[1],
  cat: q[2]
}));

// ==========================================
// STORAGE
// ==========================================

const STORE = {
  favorites: "qf_favorites_v2",
  custom: "qf_custom_v2",
  recent: "qf_recent_v2",
  explored: "qf_explored_v2",
  theme: "qf_theme_v2"
};

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Storage error:", error);
  }
}

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));
}

// ==========================================
// APP STATE
// ==========================================

let favorites = new Set(read(STORE.favorites, []));
let customQuotes = read(STORE.custom, []);
let recent = read(STORE.recent, []);
let explored = read(STORE.explored, 0);

let currentQuote = null;
let currentPage = "overview";
let selectedCategory = "All";
let searchTerm = "";

const allQuotes = () => [...QUOTES, ...customQuotes];

function getQuote(id) {
  return allQuotes().find(q => String(q.id) === String(id));
}

function toast(message) {
  const el = $("#toast");
  if (!el) return;

  el.textContent = message;
  el.classList.add("show");

  clearTimeout(toast.timer);

  toast.timer = setTimeout(() => {
    el.classList.remove("show");
  }, 2200);
}

// ==========================================
// STATISTICS
// ==========================================

function updateStats() {
  $("#stat-favorites").textContent = favorites.size;
  $("#sidebar-fav-count").textContent = favorites.size;
  $("#favorite-page-count").textContent =
    `${favorites.size} Saved Quotes`;

  $("#stat-explored").textContent = explored;
  $("#stat-categories").textContent = 6;
}

// ==========================================
// FEATURED QUOTE
// ==========================================

function updateFeatured() {
  if (!currentQuote) return;

  $("#quote-text").textContent = currentQuote.text;
  $("#quote-author").textContent = currentQuote.author;

  const saved = favorites.has(currentQuote.id);

  $("#favorite-icon").textContent = saved ? "♥" : "♡";

  $("#favorite-label").textContent = saved
    ? "Saved to Favorites"
    : "Save to Favorites";

  $("#favorite-btn").classList.toggle("active", saved);
}

function showQuote(quote) {
  if (!quote) return;

  currentQuote = quote;

  explored++;

  recent = [
    quote.id,
    ...recent.filter(id => String(id) !== String(quote.id))
  ].slice(0, 5);

  write(STORE.recent, recent);
  write(STORE.explored, explored);

  updateFeatured();
  renderRecent();
  updateStats();
}

function newQuote() {
  const pool = allQuotes();

  if (!pool.length) {
    toast("No quotes available");
    return;
  }

  const options = pool.filter(
    q => String(q.id) !== String(currentQuote?.id)
  );

  const available = options.length ? options : pool;

  const random = Math.floor(Math.random() * available.length);

  showQuote(available[random]);
}

// ==========================================
// COPY QUOTE
// ==========================================

function quoteText(quote) {
  return `"${quote.text}" — ${quote.author}`;
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text)
      .then(() => toast("Quote copied successfully!"))
      .catch(() => legacyCopy(text));
  } else {
    legacyCopy(text);
  }
}

function legacyCopy(text) {
  const area = document.createElement("textarea");

  area.value = text;
  area.style.position = "fixed";
  area.style.opacity = "0";

  document.body.appendChild(area);

  area.select();

  let success = false;

  try {
    success = document.execCommand("copy");
  } catch (error) {
    console.error(error);
  }

  area.remove();

  toast(
    success
      ? "Quote copied successfully!"
      : "Copy failed. Please copy manually."
  );
}

// ==========================================
// QUOTE CARDS
// ==========================================

function cardHTML(q) {
  const saved = favorites.has(q.id);

  return `
    <article class="quote-item"
      style="
        background:var(--card-bg,#fff);
        border:1px solid var(--border,#eee);
        border-radius:16px;
        padding:20px;
        margin:4px 0;
        box-shadow:0 5px 18px rgba(30,20,60,.05);
      ">

      <p style="font-size:16px;line-height:1.65;margin:0 0 14px">
        “${escapeHTML(q.text)}”
      </p>

      <div style="
        display:flex;
        justify-content:space-between;
        gap:10px;
        color:var(--muted,#888);
        font-size:13px;
      ">
        <span>— ${escapeHTML(q.author)}</span>
        <span>${escapeHTML(q.cat)}</span>
      </div>

      <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">

        <button type="button"
          data-action="favorite"
          data-id="${escapeHTML(q.id)}">
          ${saved ? "♥ Saved" : "♡ Save"}
        </button>

        <button type="button"
          data-action="copy-card"
          data-id="${escapeHTML(q.id)}">
          Copy
        </button>

        <button type="button"
          data-action="show-card"
          data-id="${escapeHTML(q.id)}">
          Show
        </button>

        ${q.custom ? `
          <button type="button"
            data-action="delete-card"
            data-id="${escapeHTML(q.id)}">
            Delete
          </button>
        ` : ""}

      </div>
    </article>
  `;
}

// ==========================================
// EXPLORE QUOTES
// ==========================================

function normalizeCategory(category) {
  const value = String(category).toLowerCase();

  if (value === "peace") return "wisdom";
  if (value === "happiness") return "life";

  return value;
}

function filteredQuotes() {
  const term = searchTerm.toLowerCase().trim();

  return allQuotes().filter(q => {
    const categoryMatch =
      selectedCategory === "All" ||
      q.cat === normalizeCategory(selectedCategory);

    const textMatch =
      !term ||
      `${q.text} ${q.author} ${q.cat}`
        .toLowerCase()
        .includes(term);

    return categoryMatch && textMatch;
  });
}

function renderExplore() {
  const grid = $("#explore-grid");
  if (!grid) return;

  const list = filteredQuotes();

  grid.innerHTML = list.length
    ? list.map(cardHTML).join("")
    : '<p class="empty-state">No quotes found. Try another search.</p>';
}

// ==========================================
// CATEGORIES
// ==========================================

function renderCategories() {
  const grid = $("#category-grid");
  if (!grid) return;

  const list = selectedCategory === "All"
    ? allQuotes()
    : allQuotes().filter(
        q => q.cat === normalizeCategory(selectedCategory)
      );

  $("#category-title").textContent =
    selectedCategory === "All"
      ? "All Quotes"
      : `${selectedCategory} Quotes`;

  grid.innerHTML = list.length
    ? list.map(cardHTML).join("")
    : '<p class="empty-state">No quotes in this category yet.</p>';
}

// ==========================================
// FAVORITES
// ==========================================

function renderFavorites() {
  const grid = $("#favorites-grid");
  if (!grid) return;

  const list = allQuotes().filter(q => favorites.has(q.id));

  grid.innerHTML = list.length
    ? list.map(cardHTML).join("")
    : '<p class="empty-state">No favorites yet. Save a quote using the heart button.</p>';
}

// ==========================================
// MY COLLECTION
// ==========================================

function renderCollection() {
  const grid = $("#collection-grid");
  if (!grid) return;

  grid.innerHTML = customQuotes.length
    ? customQuotes.map(cardHTML).join("")
    : '<p class="empty-state">Your added quotes will appear here.</p>';
}

// ==========================================
// RECENT QUOTES
// ==========================================

function renderRecent() {
  const el = $("#recent-list");
  if (!el) return;

  const list = recent
    .map(getQuote)
    .filter(Boolean)
    .slice(0, 4);

  el.innerHTML = list.length
    ? list.map(q => `
        <button type="button"
          class="recent-quote"
          data-action="show-card"
          data-id="${escapeHTML(q.id)}"
          style="
            display:block;
            width:100%;
            text-align:left;
            margin:8px 0;
            padding:12px;
            border:1px solid var(--border,#eee);
            border-radius:12px;
            background:var(--card-bg,#fff);
          ">

          <strong>${escapeHTML(q.text)}</strong>
          <br>
          <small>— ${escapeHTML(q.author)}</small>

        </button>
      `).join("")
    : '<p class="empty-state">Quotes you view will appear here.</p>';
}

// ==========================================
// RENDER EVERYTHING
// ==========================================

function renderAll() {
  updateStats();
  updateFeatured();
  renderExplore();
  renderCategories();
  renderFavorites();
  renderCollection();
  renderRecent();
}

// ==========================================
// PAGE NAVIGATION
// ==========================================

const PAGE_NAMES = {
  overview: "Overview",
  explore: "Explore Quotes",
  categories: "Categories",
  favorites: "Favorites",
  collection: "My Collection",
  settings: "Settings"
};

function goToPage(page) {
  if (!PAGE_NAMES[page]) return;

  currentPage = page;

  $$(".page").forEach(section => {
    const active = section.id === `${page}-page`;

    section.classList.toggle("active", active);
    section.hidden = !active;
  });

  $$(".nav-link").forEach(button => {
    const active = button.dataset.page === page;

    button.classList.toggle("active", active);

    if (active) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  $("#breadcrumb-title").textContent = PAGE_NAMES[page];

  renderAll();

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

  $("#sidebar")?.classList.remove("open");
}

// ==========================================
// FAVORITE ACTION
// ==========================================

function toggleFavorite(quote) {
  if (!quote) return;

  if (favorites.has(quote.id)) {
    favorites.delete(quote.id);
    toast("Removed from favorites");
  } else {
    favorites.add(quote.id);
    toast("Added to favorites ♥");
  }

  write(STORE.favorites, [...favorites]);

  renderAll();
}

// ==========================================
// ADD QUOTE FORM
// ==========================================

function addQuoteForm() {
  const page = $("#collection-page");

  if (!page || $("#add-quote-form")) return;

  const form = document.createElement("form");

  form.id = "add-quote-form";

  form.style.cssText = `
    background:var(--card-bg,#fff);
    border:1px solid var(--border,#eee);
    border-radius:16px;
    padding:18px;
    margin:20px 0;
    display:grid;
    gap:12px;
  `;

  form.innerHTML = `
    <h3 style="margin:0">Add Your Own Quote</h3>

    <textarea
      name="quote"
      rows="3"
      required
      maxlength="500"
      placeholder="Write your quote here..."
      style="padding:12px;border:1px solid #ddd;border-radius:10px;font:inherit"
    ></textarea>

    <input
      name="author"
      maxlength="80"
      placeholder="Author name (optional)"
      style="padding:12px;border:1px solid #ddd;border-radius:10px;font:inherit"
    >

    <select
      name="category"
      style="padding:12px;border:1px solid #ddd;border-radius:10px;font:inherit"
    >
      <option value="motivation">Motivation</option>
      <option value="success">Success</option>
      <option value="life">Life</option>
      <option value="wisdom">Wisdom</option>
    </select>

    <button type="submit" class="primary-btn">
      + Add Quote
    </button>
  `;

  page.insertBefore(form, $("#collection-grid"));

  form.addEventListener("submit", event => {
    event.preventDefault();

    const data = new FormData(form);

    const text = String(data.get("quote") || "").trim();

    if (!text) {
      toast("Please write a quote first");
      return;
    }

    const category = String(data.get("category"));

    const quote = {
      id: "custom-" + Date.now(),
      text,
      author: String(data.get("author") || "").trim() || "Unknown",
      cat: category,
      custom: true
    };

    customQuotes.unshift(quote);

    write(STORE.custom, customQuotes);

    form.reset();

    renderAll();

    toast("Your quote has been added successfully!");
  });
}

// ==========================================
// DARK / LIGHT THEME
// ==========================================

function toggleTheme() {
  document.body.classList.toggle("dark-mode");

  const dark = document.body.classList.contains("dark-mode");

  write(STORE.theme, dark ? "dark" : "light");
}

function applySavedTheme() {
  if (read(STORE.theme, "light") === "dark") {
    document.body.classList.add("dark-mode");
  }
}

// ==========================================
// ALL CLICK EVENTS
// ==========================================

document.addEventListener("click", event => {

  // Sidebar navigation
  const nav = event.target.closest("[data-page]");

  if (nav) {
    goToPage(nav.dataset.page);
    return;
  }

  // View all buttons
  const goto = event.target.closest("[data-goto]");

  if (goto) {
    goToPage(goto.dataset.goto);
    return;
  }

  // Category buttons
  const categoryButton = event.target.closest("[data-category]");

  if (categoryButton) {
    selectedCategory = categoryButton.dataset.category;

    goToPage("categories");

    return;
  }

  // Quote card actions
  const action = event.target.closest("[data-action]");

  if (!action) return;

  const quote = getQuote(action.dataset.id);

  switch (action.dataset.action) {

    case "favorite":
      toggleFavorite(quote);
      break;

    case "copy-card":
      if (quote) copyText(quoteText(quote));
      break;

    case "show-card":
      if (quote) {
        goToPage("overview");
        showQuote(quote);
      }
      break;

    case "delete-card":
      if (quote?.custom) {
        customQuotes = customQuotes.filter(
          item => String(item.id) !== String(quote.id)
        );

        favorites.delete(quote.id);

        write(STORE.custom, customQuotes);
        write(STORE.favorites, [...favorites]);

        renderAll();

        toast("Quote deleted");
      }
      break;
  }
});

// ==========================================
// MAIN BUTTONS
// ==========================================

$("#new-quote-btn")?.addEventListener("click", newQuote);

$("#favorite-btn")?.addEventListener("click", () => {
  toggleFavorite(currentQuote);
});

$("#copy-btn")?.addEventListener("click", () => {
  if (currentQuote) {
    copyText(quoteText(currentQuote));
  }
});

$("#theme-toggle")?.addEventListener("click", toggleTheme);

$("#settings-theme-btn")?.addEventListener("click", toggleTheme);

// ==========================================
// SETTINGS BUTTONS
// ==========================================

$("#clear-history-btn")?.addEventListener("click", () => {
  recent = [];

  write(STORE.recent, []);

  renderRecent();

  toast("Recently viewed quotes cleared");
});

$("#reset-data-btn")?.addEventListener("click", () => {

  if (!confirm("Reset favorites, custom quotes and history?")) {
    return;
  }

  Object.values(STORE).forEach(key => {
    localStorage.removeItem(key);
  });

  favorites = new Set();
  customQuotes = [];
  recent = [];
  explored = 0;

  showQuote(QUOTES[0]);

  renderAll();

  toast("Application data reset");
});

// ==========================================
// SEARCH
// ==========================================

$("#global-search")?.addEventListener("input", event => {
  searchTerm = event.target.value;

  const exploreSearch = $("#explore-search");

  if (exploreSearch) {
    exploreSearch.value = searchTerm;
  }

  goToPage("explore");
});

$("#explore-search")?.addEventListener("input", event => {
  searchTerm = event.target.value;

  const globalSearch = $("#global-search");

  if (globalSearch) {
    globalSearch.value = searchTerm;
  }

  renderExplore();
});

// ==========================================
// CATEGORY FILTER
// ==========================================

$("#explore-filter")?.addEventListener("change", event => {

  selectedCategory = event.target.value === "All"
    ? "All"
    : event.target.value;

  selectedCategory = normalizeCategory(selectedCategory);

  if (selectedCategory === "motivation" ||
      selectedCategory === "success" ||
      selectedCategory === "life" ||
      selectedCategory === "wisdom") {

    // Keep the selected category
  }

  renderExplore();
});

// ==========================================
// MOBILE MENU
// ==========================================

$("#menu-toggle")?.addEventListener("click", () => {
  $("#sidebar")?.classList.toggle("open");
});

// ==========================================
// KEYBOARD SHORTCUTS
// ==========================================

document.addEventListener("keydown", event => {

  if ((event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === "k") {

    event.preventDefault();

    $("#global-search")?.focus();
  }

  if (
    event.code === "Space" &&
    currentPage === "overview" &&
    !["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(
      document.activeElement.tagName
    )
  ) {
    event.preventDefault();
    newQuote();
  }
});

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

function initializeApp() {

  applySavedTheme();

  addQuoteForm();

  const today = new Date();

  $("#today-date").textContent = today.toLocaleDateString(
    undefined,
    {
      weekday: "long",
      month: "long",
      day: "numeric"
    }
  );

  const dayNumber = Math.floor(
    (today - new Date(today.getFullYear(), 0, 0)) / 86400000
  );

  const dailyIndex = dayNumber % QUOTES.length;

  showQuote(QUOTES[dailyIndex] || QUOTES[0]);

  goToPage("overview");

  renderAll();

  console.log("QuoteFlow initialized successfully!");
}

initializeApp();
