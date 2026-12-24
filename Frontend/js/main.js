// Shared setup. Later phases add their own files after this one.
gsap.registerPlugin(ScrollTrigger);

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Helper for loading data from the backend
async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} failed with ${res.status}`);
  return res.json();
}

// Smooth scrolling, driven by GSAP's clock so both stay in sync
let lenis = null;
if (!reduceMotion) {
  lenis = new Lenis();
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

// Menu
const menuBtn = document.getElementById("menuBtn");
const menu = document.getElementById("menu");

function setMenu(open) {
  menu.hidden = !open;
  menuBtn.setAttribute("aria-expanded", open);
}
menuBtn.addEventListener("click", () => setMenu(menu.hidden));

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    setMenu(false);
    const target = document.querySelector(link.getAttribute("href"));
    if (lenis) lenis.scrollTo(target);
    else target.scrollIntoView();
  });
});

// Preloader: dot grows, then the overlay fades away
const preloader = document.getElementById("preloader");

if (reduceMotion) {
  preloader.remove();
} else {
  lenis.stop(); // no scrolling while loading
  gsap.timeline({
    onComplete: () => { preloader.remove(); lenis.start(); },
  })
    .to("#dot", { scale: 1.5, duration: 0.35, yoyo: true, repeat: 1 })
    .to("#dot", { scale: 180, duration: 0.9, ease: "power4.in" })
    .to(preloader, { opacity: 0, duration: 0.5 });
}