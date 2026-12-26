// Har letter ko collage SVG banata hai aur har line ko do hisson mein todta hai
const wordBox = document.getElementById("heroWord");
let uid = 0;
const rnd = (a, b) => a + Math.random() * (b - a);

function collageSVG(char) {
  const id = "l" + uid++;
  const text = `<text x="3" y="98" textLength="94" lengthAdjust="spacingAndGlyphs" font-family="Lilita One" font-size="138">${char}</text>`;
  const blobs = Array.from({ length: 6 }, () =>
    `<ellipse cx="${rnd(5, 95)}" cy="${rnd(5, 95)}" rx="${rnd(5, 22)}" ry="${rnd(4, 16)}" style="fill:var(--bg)"/>`).join("");

  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <clipPath id="${id}c">${text}</clipPath>
      <pattern id="${id}s" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="2" height="4" style="fill:var(--bg)"/></pattern>
      <pattern id="${id}d" width="6" height="6" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="2" style="fill:var(--bg)"/></pattern>
      <filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="${uid}"/>
        <feDisplacementMap in="SourceGraphic" scale="11" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </defs>
    <g filter="url(#${id}f)">
      <g clip-path="url(#${id}c)">
        <rect width="100" height="100" style="fill:var(--fg)"/>
        <rect x="${rnd(0, 50)}" y="${rnd(0, 60)}" width="50" height="40" fill="url(#${id}s)"/>
        <rect x="${rnd(0, 50)}" y="${rnd(0, 60)}" width="45" height="45" fill="url(#${id}d)"/>
        ${blobs}
      </g>
      <g fill="none" style="stroke:var(--fg)" stroke-width="1.5">${text}</g>
    </g>
  </svg>`;
}

function buildLetters() {
  wordBox.querySelectorAll(".line").forEach((line) => {
    const letters = [...line.querySelectorAll(".letter")];
    const cut = Math.floor(letters.length / 2);

    const halves = [letters.slice(0, cut), letters.slice(cut)].map((group) => {
      const half = document.createElement("span");
      half.className = "half";
      half.append(...group);
      return half;
    });
    line.replaceChildren(...halves);

    letters.forEach((el) => {
      const char = el.textContent.trim();
      if (char) el.innerHTML = collageSVG(char);
    });
  });
}

new MutationObserver(buildLetters).observe(wordBox, { childList: true });
buildLetters();