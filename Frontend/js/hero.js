// Edit this list to change your personas.
// To use your own drawing, set img, e.g. "images/coder.png" (inside frontend/).
const personas = [
  { word: "PORTFOLIO", tag: "Portfolio", icon: "👋", img: "" },
  { word: "PROGRAMMER", tag: "Programmer", icon: "💻", img: "" },
  { word: "DESIGNER", tag: "Designer", icon: "🎨", img: "" },
  { word: "PROBLEM\nSOLVER", tag: "Problem solver", icon: "🧩", img: "" },
  { word: "FAST\nLEARNER", tag: "Fast learner", icon: "⚡", img: "" },
  { word: "CHAI\nLOVER", tag: "Chai lover", icon: "☕", img: "" },
  { word: "JACK OF\nALL TRADES", tag: "Jack of all", icon: "🃏", img: "" },
];

const hero = document.getElementById("home");
const heroWord = document.getElementById("heroWord");
const mascot = document.getElementById("mascot");
const tags = document.getElementById("tags");
let current = -1;

function showPersona(i) {
  if (i === current) return; // only redraw when the persona changes
  current = i;
  const p = personas[i];

  heroWord.textContent = p.word;
  heroWord.style.setProperty(
    "--len",
    Math.max(...p.word.split("\n").map((l) => l.length)),
  );
  hero.classList.toggle("is-red", i % 2 === 1); // alternate cream and red

  mascot.innerHTML = p.img ? `<img src="${p.img}" alt="${p.tag}">` : p.icon;
  [...tags.children].forEach((btn, n) =>
    btn.setAttribute("aria-current", n === i),
  );

  if (!reduceMotion) {
    gsap.fromTo(
      mascot,
      { scale: 0.7, rotate: -12 },
      {
        scale: 1,
        rotate: 0,
        duration: 0.45,
        ease: "back.out(2)",
        overwrite: true,
      },
    );
  }
}

personas.forEach((p, i) => {
  const btn = document.createElement("button");
  btn.textContent = p.tag;
  btn.addEventListener("click", () => {
    // Jump to the middle of this persona's slice of scroll
    const y = pin.start + ((i + 0.5) / personas.length) * (pin.end - pin.start);
    if (lenis) lenis.scrollTo(y);
    else window.scrollTo(0, y);
  });
  tags.appendChild(btn);
});

const pin = ScrollTrigger.create({
  trigger: hero,
  start: "top top",
  end: () => "+=" + window.innerHeight * personas.length * 0.6,
  pin: true,
  invalidateOnRefresh: true,
  onUpdate: (self) =>
    showPersona(
      Math.min(
        personas.length - 1,
        Math.floor(self.progress * personas.length),
      ),
    ),
});

showPersona(0);
