async function initChapters() {
  const $ = (id) => document.getElementById(id);
  const book = $("flipbook");

  let chapters;
  try {
    chapters = await getJSON("/api/chapters");
  } catch (err) {
    console.error(err);
    book.textContent = "Couldn't load the chapters. Check the server.";
    return;
  }

  // make() shelf.js se aata hai
  function addPage(type, ...content) {
    const page = make("div", `page ${type}`);
    if (type === "hard") page.dataset.density = "hard";
    const sheet = make("div", type === "r" ? "sheet photo-page" : "sheet");
    sheet.append(...content);
    page.append(sheet);
    book.append(page);
  }

  addPage("hard", make("h3", "", "My Story"), make("div", "hand", "open me"));
  chapters.forEach((c, i) => {
    addPage(
      "l",
      make("div", "seal", String(i + 1).padStart(2, "0")),
      make("h3", "", c.title),
      make("p", "", c.body),
      make("div", "number", i * 2 + 1),
    );
    let photo = make("div", "photo", "Your photo here");
    if (c.photo_url) {
      photo = make("img", "photo");
      photo.src = c.photo_url;
      photo.alt = c.caption;
    }
    addPage(
      "r",
      photo,
      make("div", "hand", c.caption),
      make("div", "number", i * 2 + 2),
    );
  });
  addPage("hard", make("h3", "", "The End"), make("div", "hand", "for now"));

  const flip = new St.PageFlip(book, {
    width: 440,
    height: 560,
    size: "stretch",
    minWidth: 280,
    maxWidth: 460,
    minHeight: 356,
    maxHeight: 585,
    showCover: true,
    maxShadowOpacity: 0.6,
    flippingTime: 900,
  });
  flip.loadFromHTML(book.querySelectorAll(".page"));

  const dots = chapters.map((c, i) => {
    const dot = make("button");
    dot.setAttribute("aria-label", `Go to ${c.title}`);
    dot.onclick = () => flip.flip(i * 2 + 1);
    $("dots").append(dot);
    return dot;
  });

  function mark(page) {
    const active = page === 0 ? -1 : Math.floor((page - 1) / 2);
    dots.forEach((d, i) => d.setAttribute("aria-current", i === active));
    $("pageNo").textContent = `${page + 1} / ${flip.getPageCount()}`;
  }
  flip.on("flip", (e) => mark(e.data));
  mark(0);

  $("prevPage").onclick = () => flip.flipPrev();
  $("nextPage").onclick = () => flip.flipNext();

  let timer;
  $("auto").onclick = () => {
    const on = $("auto").getAttribute("aria-pressed") !== "true";
    $("auto").setAttribute("aria-pressed", on);
    clearInterval(timer);
    if (on)
      timer = setInterval(() => {
        if (flip.getCurrentPageIndex() >= flip.getPageCount() - 2)
          flip.turnToPage(0);
        else flip.flipNext();
      }, 3500);
  };

  addEventListener("keydown", (e) => {
    const r = $("chapters").getBoundingClientRect();
    if (r.top > innerHeight / 2 || r.bottom < innerHeight / 2) return;
    if (e.key === "ArrowRight") flip.flipNext();
    if (e.key === "ArrowLeft") flip.flipPrev();
  });

  ScrollTrigger.refresh();
}

addEventListener("load", () => {
  const title = document.getElementById("cTitle");
  if (typeof collageSVG !== "function") return;
  title.innerHTML = title.textContent
    .split(" ")
    .map(
      (word) =>
        `<b>${[...word].map((c) => `<i>${collageSVG(c)}</i>`).join("")}</b>`,
    )
    .join("");
});

initChapters();
