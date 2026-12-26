async function playIntro() {
  const preloader = document.getElementById("preloader");
  if (reduceMotion) return preloader.remove();

  const dot = document.getElementById("dot");
  const mascot = document.getElementById("mascot");
  const letters = [...document.querySelectorAll("#heroWord .letter")];
  const extras = "header, .kicker, .tags, .steps";

  history.scrollRestoration = "manual";
  scrollTo(0, 0);
  lenis.stop();

  // Pehle sab kuch chhupao, sirf dot dikhe
  gsap.killTweensOf([dot, mascot, ...letters]);
  gsap.set([mascot, ...letters], { clearProps: "transform,opacity" });
  gsap.set([mascot, ...letters], { autoAlpha: 0 });
  gsap.set(extras, { autoAlpha: 0 });
  gsap.set(".paper", { yPercent: 110 });
  preloader.style.background = "transparent";

  // Font aur photo load hone tak ruko
  await document.fonts.ready;
  await mascot.querySelector("img")?.decode().catch(() => {});

  const step = (innerWidth * 0.8) / letters.length;
  const xAt = (i) => innerWidth * 0.1 + step * i;
  const box = letters.map((el) => el.getBoundingClientRect());

  gsap.set(letters, {
    x: (i) => xAt(i) - (box[i].left + box[i].width / 2),
    y: (i) => innerHeight / 2 - (box[i].top + box[i].height / 2),
    scale: 0.45,
    rotation: () => gsap.utils.random(-25, 25),
  });

  const tl = gsap.timeline({ onComplete: () => { preloader.remove(); lenis.start(); } });

  // 1. Dot
  tl.to(dot, { x: xAt(0) - innerWidth / 2 - step / 2, duration: 0.7, ease: "power3.inOut" }, 1);

  // 2. Letters ek-ek karke
  letters.forEach((el, i) => {
    tl.to(dot, { x: xAt(i) - innerWidth / 2 + step / 2, duration: 0.14, ease: "none" })
      .to(el, { autoAlpha: 1, duration: 0.14 }, "<");
  });
  tl.to(dot, { scale: 0, duration: 0.2 }, "+=0.2")
    .to(letters, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.9,
      stagger: 0.04, ease: "back.out(1.4)" });

  // 3. Photo, letters jamne ke baad
  tl.set(mascot, { autoAlpha: 1 })
    .call(() => { if (typeof unfold === "function") unfold(); });

  // 4. Kagaz aur baaki cheezein
  tl.to(".paper", { yPercent: 0, duration: 0.8, ease: "power3.out" }, "+=0.5")
    .to(extras, { autoAlpha: 1, duration: 0.4 });
}

playIntro();