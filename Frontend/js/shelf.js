// Small helper: create an element with a class and some text
function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

async function initShelf() {
  const shelf = document.getElementById("books");
  const caption = document.getElementById("caption");

  let books;
  try {
    books = await getJSON("/api/books");
  } catch (err) {
    console.error(err);
    caption.textContent =
      "Couldn't load the books. Check that the server is running.";
    return;
  }

  function openBook(button, book) {
    shelf
      .querySelectorAll(".book")
      .forEach((b) => b.classList.toggle("open", b === button));
    caption.replaceChildren(
      make("span", "", book.category),
      make("strong", "", book.title),
      make("div", "", book.author),
    );
  }

  books.forEach((book, i) => {
    const button = make("button", "book");
    button.style.setProperty("--color", book.color);
    button.setAttribute("aria-label", `${book.title} by ${book.author}`);

    const spine = make("span", "spine");
    spine.appendChild(make("span", "", book.title));

    const cover = make("span", "cover");
    if (book.cover_url) {
      const img = make("img");
      img.src = book.cover_url;
      img.alt = "";
      cover.appendChild(img);
    } else {
      cover.append(make("b", "", book.title), make("small", "", book.author));
    }

    button.append(spine, cover);
    // Mouse, keyboard and touch all open the book
    ["mouseenter", "focus", "click"].forEach((type) =>
      button.addEventListener(type, () => openBook(button, book)),
    );
    shelf.appendChild(button);

    if (i === 0) openBook(button, book); // start with one open
  });

  ScrollTrigger.refresh();
}

initShelf();
