// Har letter ko alag collage look do
const heroWordEl = document.getElementById("heroWord");
function collage() {
  heroWordEl.querySelectorAll(".letter").forEach((el) => {
    ["--a", "--b", "--c", "--d"].forEach((v) =>
      el.style.setProperty(v, gsap.utils.random(10, 90) + "%"),
    );
    el.style.fontSize = gsap.utils.random(0.9, 1.15) + "em";
  });
}
new MutationObserver(collage).observe(heroWordEl, { childList: true });
collage();

async function playIntro() {
  const preloader = document.getElementById("preloader");
  if (reduceMotion) return preloader.remove();

  const dot = document.getElementById("dot");
  const letters = [...heroWordEl.querySelectorAll(".letter")];
  const extras = "header, .kicker, .tags, .steps";

  history.scrollRestoration = "manual";
  scrollTo(0, 0);
  lenis.stop();

  gsap.killTweensOf([dot, "#mascot", ...letters]);
  gsap.set([...letters, "#mascot"], { clearProps: "transform,opacity" });
  gsap.set([extras, letters, "#mascot"], { autoAlpha: 0 });
  gsap.set(".paper", { yPercent: 110 });
  preloader.style.background = "transparent";
  await document.fonts.ready;

  // Line in the middle of the screen where letters first appear
  const step = (innerWidth * 0.8) / letters.length;
  const xAt = (i) => innerWidth * 0.1 + step * i;
  const box = letters.map((el) => el.getBoundingClientRect());

  gsap.set(letters, {
    x: (i) => xAt(i) - (box[i].left + box[i].width / 2),
    y: (i) => innerHeight / 2 - (box[i].top + box[i].height / 2),
    scale: 0.45,
    rotation: () => gsap.utils.random(-25, 25),
  });

  const tl = gsap.timeline({
    onComplete: () => {
      preloader.remove();
      lenis.start();
    },
  });

  // 1. Dot waits, then moves to the left
  tl.to(
    dot,
    {
      x: xAt(0) - innerWidth / 2 - step / 2,
      duration: 0.7,
      ease: "power3.inOut",
    },
    1,
  );

  // 2. Dot travels right and drops one letter at a time
  letters.forEach((el, i) => {
    tl.to(dot, {
      x: xAt(i) - innerWidth / 2 + step / 2,
      duration: 0.14,
      ease: "none",
    }).to(el, { autoAlpha: 1, duration: 0.14 }, "<");
  });

  // 3. Letters jump into place, then paper and character arrive
  tl.to(dot, { scale: 0, duration: 0.2 }, "+=0.2")
    .to(letters, {
      x: 0,
      y: 0,
      scale: 1,
      rotation: 0,
      duration: 0.9,
      stagger: 0.04,
      ease: "back.out(1.4)",
    })
    .to(".paper", { yPercent: 0, duration: 0.8, ease: "power3.out" }, "-=0.5")
    .fromTo(
      "#mascot",
      { scale: 0, rotation: -200 },
      {
        scale: 1,
        rotation: 0,
        autoAlpha: 1,
        duration: 0.8,
        ease: "back.out(1.6)",
      },
      "-=0.4",
    )
    .to(extras, { autoAlpha: 1, duration: 0.4 });
}

playIntro();
