const quoteGrid = document.querySelector("#quote-grid");
const emptyState = document.querySelector("#empty-state");
const searchInput = document.querySelector("#search-input");
const categoryFilter = document.querySelector("#category-filter");
const quoteDialog = document.querySelector("#quote-dialog");
const quoteForm = document.querySelector("#quote-form");
const toast = document.querySelector("#toast");
const uploadButton = document.querySelector("#upload-quote");
const uploadInput = document.querySelector("#upload-input");
const appShell = document.querySelector(".app-shell");
const sidebar = document.querySelector(".sidebar");
const sidebarToggle = document.querySelector("#sidebar-toggle");
const themeToggle = document.querySelector("#theme-toggle");
const refreshButton = document.querySelector("#refresh-button");
const pageLoader = document.querySelector("#page-loader");
const typingHeading = document.querySelector("#typing-heading");
const typingPrefix = document.querySelector("#typing-prefix");
const typingMiddle = document.querySelector("#typing-middle");
const typingEm = document.querySelector("#typing-em");
const typingCursor = document.querySelector("#typing-cursor");

let quotes = [];
let editingId = null;
let favoritesOnly = false;
let recentlyFirst = false;
let toastTimer;

function setTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.setAttribute("data-theme", theme);
  document.body.setAttribute("data-theme", theme);

  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    themeToggle.textContent = isDark ? "☀" : "☾";
  }

  try {
    localStorage.setItem("pic2t-theme", theme);
  } catch (error) {
    console.warn("Could not save theme preference:", error);
  }
}

let savedTheme = "light";
try {
  savedTheme = localStorage.getItem("pic2t-theme") === "dark" ? "dark" : "light";
} catch (error) {
  console.warn("Could not read theme preference:", error);
}
setTheme(savedTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(nextTheme);
  });
}

window.setTimeout(() => {
  if (pageLoader) pageLoader.classList.add("is-hidden");
}, 3000);

function startTypingHeading() {
  if (!typingHeading || !typingPrefix || !typingMiddle || !typingEm || !typingCursor) return;

  const phrases = [
    { prefix: "A little collection", middle: " of ", emphasis: "big ideas." },
    { prefix: "A quiet corner", middle: " for ", emphasis: "bright thoughts." },
    { prefix: "Every word", middle: " holds ", emphasis: "a little magic." },
    { prefix: "Keep the thoughts", middle: " that ", emphasis: "inspire you." }
  ];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) {
    typingCursor.hidden = true;
    return;
  }

  typingPrefix.textContent = "";
  typingMiddle.textContent = "";
  typingEm.textContent = "";
  typingHeading.classList.add("is-typing");

  let phraseIndex = 0;
  let characterIndex = 0;

  const renderPhrase = (phrase, count) => {
    const prefixLength = phrase.prefix.length;
    const middleLength = phrase.middle.length;
    const emphasisLength = phrase.emphasis.length;

    typingPrefix.textContent = phrase.prefix.slice(0, Math.min(count, prefixLength));
    typingMiddle.textContent = count > prefixLength
      ? phrase.middle.slice(0, Math.min(count - prefixLength, middleLength))
      : "";
    typingEm.textContent = count > prefixLength + middleLength
      ? phrase.emphasis.slice(0, Math.min(count - prefixLength - middleLength, emphasisLength))
      : "";
  };

  const showNextPhrase = () => {
    const phrase = phrases[phraseIndex];
    const fullLength = phrase.prefix.length + phrase.middle.length + phrase.emphasis.length;
    typingHeading.setAttribute("aria-label", `${phrase.prefix}${phrase.middle}${phrase.emphasis}`);

    const typeNextCharacter = () => {
      characterIndex += 1;
      renderPhrase(phrase, characterIndex);

      if (characterIndex < fullLength) {
        window.setTimeout(typeNextCharacter, 55);
      } else {
        window.setTimeout(eraseCurrentPhrase, 1600);
      }
    };

    const eraseCurrentPhrase = () => {
      characterIndex -= 1;
      renderPhrase(phrase, characterIndex);

      if (characterIndex > 0) {
        window.setTimeout(eraseCurrentPhrase, 35);
      } else {
        phraseIndex = (phraseIndex + 1) % phrases.length;
        window.setTimeout(showNextPhrase, 300);
      }
    };

    window.setTimeout(typeNextCharacter, 55);
  };

  window.setTimeout(showNextPhrase, 500);
}

startTypingHeading();

function normalizeApiQuote(quote) {
  if (!quote || typeof quote !== "object" || typeof quote.quote !== "string") {
    throw new Error("The server returned a quote with an invalid format.");
  }

  const createdAt = quote.created_at ? new Date(quote.created_at) : new Date();
  return {
    id: String(quote.id),
    quote: quote.quote,
    category: String(quote.category || "Mindset"),
    author: String(quote.source || ""),
    reel: String(quote.reel_link || ""),
    favorite: false,
    createdAt: Number.isNaN(createdAt.getTime()) ? new Date().toISOString() : createdAt.toISOString()
  };
}

async function fetchQuotes() {
  const response = await fetch("/api/v1/quotes/get-quotes");
  const responseBody = await response.json();

  if (!response.ok) {
    const detail = responseBody && responseBody.detail;
    throw new Error(typeof detail === "string" ? detail : `Request failed (${response.status}).`);
  }
  if (!responseBody || responseBody.success !== true || !Array.isArray(responseBody.quotes)) {
    throw new Error("The server returned an unexpected quotes response.");
  }

  quotes = responseBody.quotes.map(normalizeApiQuote);
  render();
}

async function readApiResponse(response) {
  const responseText = await response.text();
  let responseBody = null;
  try {
    responseBody = responseText ? JSON.parse(responseText) : null;
  } catch {
    if (response.ok) throw new Error("The server returned an invalid response.");
  }

  if (!response.ok) {
    const detail = responseBody && responseBody.detail;
    const message = Array.isArray(detail)
      ? detail.map((issue) => issue.msg).join("; ")
      : typeof detail === "string"
        ? detail
        : responseBody && responseBody.message;
    throw new Error(message || `Request failed (${response.status}).`);
  }
  if (!responseBody || responseBody.success !== true) {
    throw new Error("The server returned an unexpected response.");
  }
}

function createImportedQuote(rawQuote) {
  const source = rawQuote && typeof rawQuote === "object" ? rawQuote : { quote: rawQuote };
  const quote = String(source.quote ?? source.text ?? source.content ?? "").trim();
  if (!quote) return null;

  const category = ["Mindset", "Growth", "Creativity", "Life"].includes(source.category)
    ? source.category
    : "Mindset";

  return {
    id: crypto.randomUUID(),
    quote,
    category,
    author: String(source.author ?? source.source ?? "").trim(),
    reel: String(source.reel ?? source.url ?? "").trim(),
    favorite: false,
    createdAt: new Date().toISOString()
  };
}

function parseCsvLine(line) {
  const values = [];
  let value = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        value += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === "," && !quoted) {
      values.push(value.trim());
      value = "";
    } else {
      value += character;
    }
  }
  values.push(value.trim());
  return values;
}

function parseCsvQuotes(text) {
  const rows = text.split(/\r?\n/).map(parseCsvLine).filter((row) => row.some(Boolean));
  if (rows.length === 0) return [];

  const headers = rows[0].map((header) => header.toLocaleLowerCase());
  const hasHeader = headers.some((header) => ["quote", "text", "content", "author", "source", "category", "reel", "url"].includes(header));
  const dataRows = hasHeader ? rows.slice(1) : rows;

  return dataRows.map((row) => {
    if (!hasHeader) {
      return { quote: row[0], author: row[1], category: row[2], reel: row[3] };
    }
    return Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ""]));
  });
}

function parseUploadedQuotes(text, fileName) {
  const extension = fileName.split(".").pop().toLocaleLowerCase();
  if (extension === "json") {
    const parsed = JSON.parse(text);
    const values = Array.isArray(parsed) ? parsed : Array.isArray(parsed.quotes) ? parsed.quotes : [parsed];
    return values.map(createImportedQuote).filter(Boolean);
  }
  if (extension === "csv") {
    return parseCsvQuotes(text).map(createImportedQuote).filter(Boolean);
  }
  return text.split(/\r?\n/).map((line) => createImportedQuote(line)).filter(Boolean);
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function formatDate(value) {
  const date = new Date(value);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Saved today";
  if (date.toDateString() === yesterday.toDateString()) return "Saved yesterday";
  return `Saved ${new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date)}`;
}

function updateSummary() {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  document.querySelector("#total-count").textContent = String(quotes.length).padStart(2, "0");
  document.querySelector("#nav-count").textContent = String(quotes.length).padStart(2, "0");
  document.querySelector("#favorite-count").textContent = String(quotes.filter((quote) => quote.favorite).length).padStart(2, "0");
  document.querySelector("#week-count").textContent = String(quotes.filter((quote) => new Date(quote.createdAt).getTime() >= weekAgo).length).padStart(2, "0");
}

function createQuoteCard(quote) {
  const card = makeElement("article", "quote-card");
  const top = makeElement("div", "quote-card-top");
  const category = makeElement("span", `category-pill ${quote.category.toLowerCase()}`, quote.category);
  const favorite = makeElement("button", `favorite-button${quote.favorite ? " is-favorite" : ""}`, quote.favorite ? "♥" : "♡");
  favorite.type = "button";
  favorite.setAttribute("aria-label", quote.favorite ? "Remove from favorites" : "Add to favorites");
  favorite.setAttribute("aria-pressed", String(quote.favorite));
  favorite.addEventListener("click", () => {
    quote.favorite = !quote.favorite;
    render();
  });
  top.append(category, favorite);

  const mark = makeElement("div", "quote-mark", "“");
  const text = makeElement("p", "quote-text", quote.quote);
  const author = makeElement("p", "quote-author", quote.author ? `— ${quote.author}` : "— A saved thought");
  const bottom = makeElement("div", "quote-card-bottom");
  const date = makeElement("span", "quote-date", formatDate(quote.createdAt));
  const actions = makeElement("div", "card-actions");

  const copy = makeElement("button", "card-action");
  copy.type = "button";
  copy.setAttribute("aria-label", "Copy quote");
  copy.append(makeElement("span", "action-icon", "▢"), document.createTextNode("Copy"));
  copy.addEventListener("click", () => copyQuote(quote.quote));

  const edit = makeElement("button", "card-action");
  edit.type = "button";
  edit.setAttribute("aria-label", "Edit quote");
  edit.append(makeElement("span", "action-icon", "✎"), document.createTextNode("Edit"));
  edit.addEventListener("click", () => openDialog(quote));

  const remove = makeElement("button", "card-action");
  remove.type = "button";
  remove.setAttribute("aria-label", "Delete quote");
  remove.append(makeElement("span", "action-icon", "×"), document.createTextNode("Delete"));
  remove.addEventListener("click", () => deleteQuote(quote, remove));

  actions.append(copy, edit, remove);
  bottom.append(date, actions);
  card.append(top, mark, text, author, bottom);

  if (quote.reel) {
    const source = makeElement("a", "quote-source", "View Reel ↗");
    source.href = quote.reel;
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    author.append(document.createTextNode(" · "), source);
  }
  return card;
}

function render() {
  const search = searchInput.value.trim().toLocaleLowerCase();
  const category = categoryFilter.value;
  let visibleQuotes = quotes.filter((quote) => {
    const matchesText = `${quote.quote} ${quote.author} ${quote.category}`.toLocaleLowerCase().includes(search);
    return matchesText && (category === "All" || quote.category === category) && (!favoritesOnly || quote.favorite);
  });
  if (recentlyFirst) {
    visibleQuotes = visibleQuotes.slice().sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt));
  }
  quoteGrid.replaceChildren(...visibleQuotes.map(createQuoteCard));
  emptyState.hidden = visibleQuotes.length > 0;
  quoteGrid.hidden = visibleQuotes.length === 0;
  updateSummary();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

async function copyQuote(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const temporaryInput = document.createElement("textarea");
      temporaryInput.value = text;
      temporaryInput.setAttribute("readonly", "");
      temporaryInput.style.position = "fixed";
      temporaryInput.style.opacity = "0";
      document.body.append(temporaryInput);
      temporaryInput.select();
      const copied = document.execCommand("copy");
      temporaryInput.remove();
      if (!copied) throw new Error("The browser could not copy the quote.");
    }
    showToast("Quote copied to your clipboard ♡");
  } catch (error) {
    console.error("Could not copy quote:", error);
    showToast("Could not copy. Please try again.");
  }
}

async function deleteQuote(quote, button) {
  button.disabled = true;
  try {
    const response = await fetch(`/api/v1/quotes/delete-quote/${encodeURIComponent(quote.id)}`, {
      method: "DELETE"
    });
    await readApiResponse(response);
    quotes = quotes.filter((item) => item.id !== quote.id);
    render();
    showToast("Your quote has been deleted.");
  } catch (error) {
    console.error("Could not delete quote:", error);
    showToast(`Could not delete quote: ${error.message}`);
    button.disabled = false;
  }
}

function openDialog(quote) {
  editingId = quote ? quote.id : null;
  document.querySelector("#dialog-title").textContent = quote ? "Edit your quote" : "Add a quote";
  quoteForm.querySelector('[type="submit"]').firstChild.textContent = quote ? "Save changes " : "Save quote ";
  quoteForm.elements.quote.value = quote ? quote.quote : "";
  quoteForm.elements.category.value = quote ? quote.category : "Mindset";
  quoteForm.elements.source.value = quote ? quote.author : "";
  quoteForm.elements.reel_link.value = quote ? quote.reel : "";
  quoteDialog.showModal();
  quoteForm.elements.quote.focus();
}

function closeDialog() {
  quoteDialog.close();
  quoteForm.reset();
  editingId = null;
}

document.querySelector("#add-quote").addEventListener("click", () => openDialog(null));

if (sidebarToggle && appShell && sidebar) {
  sidebarToggle.addEventListener("click", () => {
    const collapsed = appShell.classList.toggle("sidebar-collapsed");
    sidebar.classList.toggle("is-collapsed", collapsed);
    sidebarToggle.setAttribute("aria-expanded", String(!collapsed));
    sidebarToggle.setAttribute("aria-label", collapsed ? "Open sidebar" : "Collapse sidebar");
  });
}

if (uploadButton && uploadInput) {
  uploadButton.addEventListener("click", () => uploadInput.click());
  uploadInput.addEventListener("change", async () => {
    const [file] = uploadInput.files;
    if (!file) return;

    const uploadLabel = uploadButton.querySelector(".upload-button-label");
    const originalLabel = uploadLabel.textContent;
    uploadButton.disabled = true;
    uploadButton.classList.add("is-loading");
    uploadButton.setAttribute("aria-busy", "true");
    uploadLabel.textContent = "Processing...";
    const isImage = file.type.startsWith("image/") || /\.(jpe?g|png|webp)$/i.test(file.name);

    try {
      if (isImage) {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/v1/quotes/upload-images", {
          method: "POST",
          body: formData
        });
        await readApiResponse(response);

        try {
          await fetchQuotes();
          showToast("Image processed and quote saved.");
        } catch (error) {
          console.error("Image was processed, but the collection could not be refreshed:", error);
          showToast("Image processed, but could not refresh the collection.");
        }
        return;
      }

      const text = await file.text();
      const importedQuotes = parseUploadedQuotes(text, file.name);
      if (importedQuotes.length === 0) {
        showToast("No quotes found in that file.");
        return;
      }
      quotes.push(...importedQuotes);
      render();
      showToast(`${importedQuotes.length} quote${importedQuotes.length === 1 ? "" : "s"} uploaded.`);
    } catch (error) {
      console.error("Could not upload file:", error);
      showToast(isImage ? `Could not process image: ${error.message}` : "Could not upload that file. Check its format.");
    } finally {
      uploadButton.disabled = false;
      uploadButton.classList.remove("is-loading");
      uploadButton.removeAttribute("aria-busy");
      uploadLabel.textContent = originalLabel;
      uploadInput.value = "";
    }
  });
}

document.querySelector("#close-dialog").addEventListener("click", closeDialog);
document.querySelector("#cancel-dialog").addEventListener("click", closeDialog);
quoteDialog.addEventListener("click", (event) => {
  if (event.target === quoteDialog) closeDialog();
});

quoteForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(quoteForm);
  const values = {
    quote: String(formData.get("quote")).trim(),
    category: String(formData.get("category")),
    author: String(formData.get("source")).trim(),
    reel: String(formData.get("reel_link")).trim()
  };
  if (!values.quote) return;

  const submitButton = quoteForm.querySelector('[type="submit"]');
  submitButton.disabled = true;

  if (editingId) {
    try {
      const response = await fetch(`/api/v1/quotes/edit-quote/${encodeURIComponent(editingId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quote: values.quote,
          category: values.category,
          source: values.author || null,
          reel_link: values.reel || null
        })
      });
      await readApiResponse(response);
      quotes = quotes.map((quote) => (quote.id === editingId ? { ...quote, ...values } : quote));
      closeDialog();
      render();
      showToast("Your quote has been updated ♡");
    } catch (error) {
      console.error("Could not update quote:", error);
      showToast(`Could not update quote: ${error.message}`);
    } finally {
      submitButton.disabled = false;
    }
    return;
  }

  try {
    const response = await fetch("/api/v1/quotes/add-quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quote: values.quote,
        category: values.category,
        source: values.author || null,
        reel_link: values.reel || null
      })
    });

    await readApiResponse(response);
  } catch (error) {
    console.error("Could not save quote:", error);
    showToast(`Could not save quote: ${error.message}`);
    submitButton.disabled = false;
    return;
  }

  submitButton.disabled = false;
  closeDialog();

  try {
    await fetchQuotes();
    showToast("A new quote has been saved ♡");
  } catch (error) {
    console.error("Quote was saved, but the collection could not be refreshed:", error);
    showToast("Quote saved, but could not refresh the collection.");
  }
});

searchInput.addEventListener("input", render);

if (refreshButton) {
  refreshButton.addEventListener("click", async () => {
    searchInput.value = "";
    categoryFilter.value = "All";
    favoritesOnly = false;
    recentlyFirst = false;

    document.querySelectorAll(".main-nav .nav-item").forEach((link) => link.classList.remove("active"));
    const collectionLink = document.querySelector('[href="#collection"]');
    if (collectionLink) collectionLink.classList.add("active");

    refreshButton.disabled = true;
    try {
      await fetchQuotes();
      showToast("Collection refreshed ♡");
    } catch (error) {
      console.error("Could not refresh quotes:", error);
      render();
      showToast("Could not refresh from server, showing current quotes.");
    } finally {
      refreshButton.disabled = false;
      searchInput.focus();
    }
  });
}

categoryFilter.addEventListener("change", render);

document.querySelector('[href="#favorites"]').addEventListener("click", (event) => {
  event.preventDefault();
  favoritesOnly = !favoritesOnly;
  recentlyFirst = false;
  document.querySelector('[href="#favorites"]').classList.toggle("active", favoritesOnly);
  document.querySelector('[href="#collection"]').classList.toggle("active", !favoritesOnly);
  render();
});

document.querySelector('[href="#categories"]').addEventListener("click", (event) => {
  event.preventDefault();
  recentlyFirst = true;
  favoritesOnly = false;
  document.querySelector('[href="#categories"]').classList.add("active");
  document.querySelector('[href="#favorites"]').classList.remove("active");
  document.querySelector('[href="#collection"]').classList.remove("active");
  render();
});

document.querySelector('[href="#collection"]').addEventListener("click", () => {
  favoritesOnly = false;
  recentlyFirst = false;
  document.querySelector('[href="#favorites"]').classList.remove("active");
  document.querySelector('[href="#categories"]').classList.remove("active");
  document.querySelector('[href="#collection"]').classList.add("active");
  render();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

fetchQuotes().catch((error) => {
  console.error("Could not load quotes:", error);
  render();
  showToast(`Could not load quotes: ${error.message}`);
});

