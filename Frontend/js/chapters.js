async function initChapters() {
  const book = document.getElementById("flipbook");
  const dots = document.getElementById("dots");

  let chapters;
  try {
    chapters = await getJSON("/api/chapters");
  } catch (err) {
    console.error(err);
    book.textContent =
      "Couldn't load the chapters. Check that the server is running.";
    return;
  }

  // make() comes from shelf.js
  function addPage(hard, ...content) {
    const page = make("div", hard ? "page hard" : "page");
    if (hard) page.dataset.density = "hard";
    const sheet = make("div", "sheet");
    sheet.append(...content);
    page.appendChild(sheet);
    book.appendChild(page);
  }

  addPage(true, make("h3", "", "My Story"), make("div", "hand", "open me"));

  chapters.forEach((chapter, i) => {
    let photo;
    if (chapter.photo_url) {
      photo = make("img", "photo");
      photo.src = chapter.photo_url;
      photo.alt = chapter.caption;
    } else {
      photo = make("div", "photo", "Your photo here");
    }
    addPage(
      false,
      photo,
      make("div", "hand", chapter.caption),
      make("div", "number", i * 2 + 1),
    );
    addPage(
      false,
      make("h3", "", chapter.title),
      make("p", "", chapter.body),
      make("div", "number", i * 2 + 2),
    );
  });

  addPage(true, make("h3", "", "The End"), make("div", "hand", "for now"));

  const flip = new St.PageFlip(book, {
    width: 400,
    height: 520,
    size: "stretch",
    minWidth: 280,
    maxWidth: 400,
    minHeight: 364,
    maxHeight: 520,
    showCover: true,
  });
  flip.loadFromHTML(book.querySelectorAll(".page"));

  chapters.forEach((chapter, i) => {
    const dot = make("button");
    dot.setAttribute("aria-label", `Go to ${chapter.title}`);
    dot.addEventListener("click", () => flip.flip(i * 2 + 1));
    dots.appendChild(dot);
  });

  function markDot(page) {
    const active = page === 0 ? -1 : Math.floor((page - 1) / 2);
    [...dots.children].forEach((d, i) =>
      d.setAttribute("aria-current", i === active),
    );
  }
  flip.on("flip", (e) => markDot(e.data));

  document
    .getElementById("prevPage")
    .addEventListener("click", () => flip.flipPrev());
  document
    .getElementById("nextPage")
    .addEventListener("click", () => flip.flipNext());

  ScrollTrigger.refresh();
}

initChapters();
