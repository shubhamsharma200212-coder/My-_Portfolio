// make() ko chapters.js aur contact.js bhi use karte hain, ise mat hatana
function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

async function initShelf() {
  const $ = (id) => document.getElementById(id);
  const shelf = $("books"), caption = $("caption");

  let books;
  try {
    books = await getJSON("/api/books");
  } catch (err) {
    console.error(err);
    caption.textContent = "Couldn't load the books. Check the server.";
    return;
  }

  const visible = () => [...shelf.children].filter((b) => !b.hidden);

  const buttons = books.map((book, i) => {
    const btn = make("button", "book");
    btn.style.setProperty("--color", book.color);
    btn.style.setProperty("--w", `${30 + ((i * 7) % 22)}px`);
    btn.style.setProperty("--h", `${225 + ((i * 23) % 50)}px`);
    // Halke rang par kaala text
    const n = parseInt(book.color.slice(1), 16);
    const light = (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 160;
    btn.style.setProperty("--text", light ? "#111" : "#fff");
    btn.setAttribute("aria-label", `${book.title} by ${book.author}`);
    btn.dataset.category = book.category;

    const spine = make("span", "spine");
    spine.append(make("span", "", book.title));
    const cover = make("span", "cover");
    if (book.cover_url) {
      const img = make("img");
      img.src = book.cover_url;
      img.alt = "";
      cover.append(img);
    } else cover.append(make("b", "", book.title), make("small", "", book.author));
    btn.append(spine, cover);

    btn.open = () => {
      [...shelf.children].forEach((b) => b.classList.toggle("open", b === btn));
      caption.replaceChildren(make("span", "", book.category),
        make("strong", "", book.title), make("i", "", book.author));
    };
    ["mouseenter", "focus", "click"].forEach((t) => btn.addEventListener(t, btn.open));
    shelf.append(btn);
    return btn;
  });

  ["All", ...new Set(books.map((b) => b.category))].forEach((name, i) => {
    const chip = make("button", "chip", name);
    chip.setAttribute("aria-pressed", i === 0);
    chip.addEventListener("click", () => {
      [...$("filters").children].forEach((c) => c.setAttribute("aria-pressed", c === chip));
      buttons.forEach((b) => (b.hidden = name !== "All" && b.dataset.category !== name));
      visible()[0]?.open();
    });
    $("filters").append(chip);
  });

  $("surprise").addEventListener("click", () => {
    const list = visible().filter((b) => !b.classList.contains("open"));
    list[Math.floor(Math.random() * list.length)]?.focus();
  });

  shelf.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const list = visible();
    list[(list.indexOf(document.activeElement) + step + list.length) % list.length].focus();
  });

  buttons[0]?.open();
  ScrollTrigger.refresh();
}

// Collage title (collageSVG letters.js se aata hai)
addEventListener("load", () => {
  const title = document.getElementById("sTitle");
  if (!title || typeof collageSVG !== "function") return;
  title.innerHTML = [...title.textContent]
    .map((c) => `<span>${c === " " ? "" : collageSVG(c)}</span>`).join("");
});

initShelf();