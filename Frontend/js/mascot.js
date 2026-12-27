const mascotBox = document.getElementById("mascot");

// Har shape mein 8 points hain, taaki ek se doosri mein smoothly badle
const BALL =
  "polygon(42% 40%, 52% 36%, 62% 43%, 57% 50%, 63% 61%, 49% 58%, 38% 63%, 41% 49%)";
const HALF =
  "polygon(20% 12%, 48% 24%, 86% 6%, 74% 46%, 96% 84%, 55% 74%, 8% 96%, 24% 52%)";
const FULL =
  "polygon(0% 0%, 50% 0%, 100% 0%, 100% 50%, 100% 100%, 50% 100%, 0% 100%, 0% 50%)";

function unfold() {
  const art = mascotBox.firstElementChild || mascotBox;
  if (reduceMotion) return;
    if (isTouch) {
    art.animate([{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "scale(1)" }], 220);
    return;
  }

  const open = art.animate(
    [
      {
        clipPath: BALL,
        transform: "translateY(-30%) scale(.5) rotate(-50deg)",
        filter: "brightness(.55)",
      },
      {
        clipPath: BALL,
        transform: "translateY(0) scale(.7) rotate(15deg)",
        filter: "brightness(.7)",
        offset: 0.3,
      },
      {
        clipPath: HALF,
        transform: "scale(.9, 1.05) rotate(-6deg)",
        filter: "brightness(.85)",
        offset: 0.6,
      },
      {
        clipPath: FULL,
        transform: "scale(1.06, .95) rotate(1deg)",
        filter: "brightness(1)",
        offset: 0.85,
      },
      { clipPath: FULL, transform: "scale(1) rotate(0)" },
    ],
    { duration: 900, easing: "ease-out" },
  );

  // Khulne ke baad halki "saans" wali movement
  open.onfinish = () =>
    art.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.012, 1.025)" }],
      {
        duration: 1600,
        iterations: Infinity,
        direction: "alternate",
        easing: "ease-in-out",
      },
    );
}

// Persona badalte hi photo badalti hai, tab animation chalao
new MutationObserver(unfold).observe(mascotBox, { childList: true });
