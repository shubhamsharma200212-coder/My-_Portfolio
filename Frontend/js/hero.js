// Apni drawing: transparent PNG ko Frontend/images/ mein daalo, img mein path likho
const personas = [
  {
    word: "PORT\nFOLIO",
    kicker: "crafted by hand",
    icon: "🧑",
    img: "images/me1.png",
    tags: ["Thinker & Designer", "Problem Solver", "Programmer", "Chai Lover"],
  },
  {
    word: "PROGRAM\nMER",
    kicker: "only cool stuff",
    icon: "🧑‍💻",
    img: "images/laptop1.png",
    tags: ["Python", "JavaScript", "FastAPI", "SQLite"],
  },
  {
    word: "DESI\nGNER",
    kicker: "thinking in systems",
    icon: "🧑‍🎨",
    img: "images/designer.png",
    tags: ["Visual Identity", "Typography", "Art Direction"],
  },
  {
    word: "PROBLEM\nSOLVER",
    kicker: "every bug counts",
    icon: "🕵️",
    img: "images/problem_solver.png",
    tags: ["Architecture", "Edge Cases", "Debugging"],
  },
  {
    word: "FAST\nLEARNER",
    kicker: "always curious",
    icon: "🏃",
    img: "images/fast_learning.png",
    tags: ["New Tools", "Docs", "Side Projects"],
  },
  {
    word: "CHAI\nLOVER",
    kicker: "fueled by ginger chai",
    icon: "☕",
    img: "images/chai_lover.png",
    tags: ["Warm Cups", "Late Nights", "Good Vibes"],
  },
  {
    word: "KING OF\nALL TRADES",
    kicker: "every hat, one craft",
    icon: "🤹",
    img: "images/king_card.png",
    tags: ["Design", "Engineering", "Motion"],
  },
];

const byId = (id) => document.getElementById(id);
const hero = byId("home");
let current = -1;

// Draw the torn paper: a low mountain with jagged edges
const top_ = [],
  edge = [];
for (let x = 0; x <= 1000; x += 20) {
  const y = 190 - 140 * (1 - Math.abs(x - 500) / 500) + Math.random() * 28 - 14;
  top_.push(`${x},${y}`);
  edge.push(`${x},${y - 6 - Math.random() * 18}`);
}
byId("paperBody").setAttribute("points", `${top_.join(" ")} 1000,300 0,300`);
byId("paperEdge").setAttribute("points", `${edge.join(" ")} 1000,300 0,300`);

function showPersona(i) {
  if (i === current) return;
  current = i;
  const p = personas[i];
  const word = byId("heroWord");
  const lines = p.word.split("\n");

  hero.classList.toggle("is-red", i % 2 === 1);
  word.style.setProperty("--len", Math.max(...lines.map((l) => l.length)));
  word.setAttribute("aria-label", p.word.replace("\n", " "));
  word.innerHTML = lines
    .map(
      (line) =>
        `<span class="line" aria-hidden="true">${[...line].map((c) => `<span class="letter">${c}</span>`).join("")}</span>`,
    )
    .join("");

  byId("kicker").textContent = p.kicker;
  byId("mascot").innerHTML = p.img ? `<img src="${p.img}" alt="">` : p.icon;
  byId("tags").innerHTML = p.tags.map((t) => `<span>${t}</span>`).join("");
  [...byId("steps").children].forEach((b, n) =>
    b.setAttribute("aria-current", n === i),
  );

  if (!reduceMotion) {
    gsap.from(word.querySelectorAll(".letter"), {
      y: 50,
      rotate: () => gsap.utils.random(-35, 35),
      opacity: 0,
      stagger: isTouch ? 0.008 : 0.03, 
      duration: isTouch ? 0.25 : 0.5,
    });
    gsap.fromTo(
      "#mascot",
      { y: 40, scale: 0.9 },
      { y: 0, scale: 1, duration: 0.5, overwrite: "auto" },
    );
  }
}

const centers = personas.map((_, i) => (i + 0.5) / personas.length);

const pin = ScrollTrigger.create({
  trigger: hero,
  start: "top top",
  end: () => "+=" + window.innerHeight * personas.length * (isTouch ? 0.8 : 0.6),
  pin: true,
  invalidateOnRefresh: true,
  // On phones, each swipe settles on one persona
  snap: isTouch
    ? { snapTo: [0, ...centers, 1], duration: { min: 0.2, max: 0.4 }, delay: 0.05, inertia: false }
    : false,
  onUpdate: (self) =>
    showPersona(Math.min(personas.length - 1, Math.floor(self.progress * personas.length))),
});

// Download all photos early
personas.forEach((p) => p.img && (new Image().src = p.img));
personas.forEach((p, i) => {
  const btn = document.createElement("button");
  btn.setAttribute("aria-label", p.word.replace("\n", " "));
  btn.addEventListener("click", () => {
    const y = pin.start + ((i + 0.5) / personas.length) * (pin.end - pin.start);
    if (lenis) lenis.scrollTo(y);
    else window.scrollTo(0, y);
  });
  byId("steps").appendChild(btn);
});

showPersona(0);
