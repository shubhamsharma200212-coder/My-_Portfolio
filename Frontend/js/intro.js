async function playIntro() {
  const preloader = document.getElementById("preloader");
  const finish = () => {
    document.body.classList.remove("intro-running"); // photo hamesha wapas
    preloader.remove();
    lenis?.start();
  };
  if (reduceMotion) return preloader.remove();

  try {
    document.body.classList.add("intro-running");
    lenis.stop();
    scrollTo(0, 0);

    const dot = document.getElementById("dot");
    const letters = [...document.querySelectorAll("#heroWord .letter")];
    const extras = "header, .kicker, .tags, .steps";
    gsap.killTweensOf([dot, ...letters]);
    gsap.set(letters, { clearProps: "transform,opacity" });
    gsap.set(letters, { autoAlpha: 0 });
    gsap.set(extras, { autoAlpha: 0 });
    gsap.set(".paper", { yPercent: 110 });
    preloader.style.background = "transparent";

    // Font ke liye zyada se zyada 2 second ruko
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2000))]);

    const step = (innerWidth * 0.8) / letters.length;
    const xAt = (i) => innerWidth * 0.1 + step * i;
    const box = letters.map((el) => el.getBoundingClientRect());
    gsap.set(letters, {
      x: (i) => xAt(i) - (box[i].left + box[i].width / 2),
      y: (i) => innerHeight / 2 - (box[i].top + box[i].height / 2),
      scale: 0.45,
      rotation: () => gsap.utils.random(-25, 25),
    });

    const tl = gsap.timeline({ onComplete: finish });
    tl.to(dot, { x: xAt(0) - innerWidth / 2 - step / 2, duration: 0.7, ease: "power3.inOut" }, 1);
    letters.forEach((el, i) => {
      tl.to(dot, { x: xAt(i) - innerWidth / 2 + step / 2, duration: 0.14, ease: "none" })
        .to(el, { autoAlpha: 1, duration: 0.14 }, "<");
    });
    tl.to(dot, { scale: 0, duration: 0.2 }, "+=0.2")
      .to(letters, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.9, stagger: 0.04, ease: "back.out(1.4)" })
      .call(() => {
        document.body.classList.remove("intro-running");
        if (typeof unfold === "function") unfold();
      })
      .to(".paper", { yPercent: 0, duration: 0.8, ease: "power3.out" }, "+=0.5")
      .to(extras, { autoAlpha: 1, duration: 0.4 });
  } catch (err) {
    console.error(err);
    gsap.set("header, .kicker, .tags, .steps, #heroWord .letter", { clearProps: "all" });
    gsap.set(".paper", { yPercent: 0 });
    finish();
  }
}

playIntro();