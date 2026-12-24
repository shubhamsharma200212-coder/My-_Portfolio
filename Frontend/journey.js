async function initJourney() {
  const section = document.getElementById("journey");
  const track = document.getElementById("track");
  const route = document.getElementById("route");
  const path = document.getElementById("routePath");
  const fill = document.getElementById("barFill");
  const stops = document.getElementById("stops");

  let items;
  try {
    items = await getJSON("/api/timeline");
  } catch (err) {
    console.error(err);
    track.textContent = "Couldn't load the timeline. Check that the server is running.";
    return;
  }

  const cards = items.map((item) => {
    const card = document.createElement("article");
    card.className = "card";
    // textContent treats your data as plain text, never as HTML
    [["strong", item.year], ["h3", item.title], ["p", item.description], ["em", item.note]]
      .forEach(([tag, text]) => {
        const el = document.createElement(tag);
        el.textContent = text;
        card.appendChild(el);
      });
    track.appendChild(card);
    return card;
  });

  // How far the cards need to travel sideways
  const distance = () => track.scrollWidth - track.parentElement.clientWidth;

  // Draw a curve through the centre of every card
  function drawPath() {
    route.setAttribute("width", track.scrollWidth);
    route.setAttribute("height", track.offsetHeight);
    const points = cards.map((c) => [c.offsetLeft + c.offsetWidth / 2, c.offsetTop + c.offsetHeight / 2]);
    let d = `M ${points[0]}`;
    for (let i = 1; i < points.length; i++) {
      const [x1, y1] = points[i - 1];
      const [x2, y2] = points[i];
      const mid = (x1 + x2) / 2;
      const wobble = i % 2 ? 110 : -110;
      d += ` C ${mid},${y1 + wobble} ${mid},${y2 - wobble} ${x2},${y2}`;
    }
    path.setAttribute("d", d);
  }

  // Update the line, the progress bar and the active year
  function update(progress) {
    path.style.strokeDashoffset = 1 - (0.1 + 0.9 * progress);
    fill.style.transform = `scaleX(${progress})`;
    const active = Math.round(progress * (items.length - 1));
    [...stops.children].forEach((b, i) => b.setAttribute("aria-current", i === active));
  }

  const tween = gsap.to(track, {
    x: () => -distance(),
    ease: "none",
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: () => "+=" + distance(),
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
      onRefresh: (self) => { drawPath(); update(self.progress); },
      onUpdate: (self) => update(self.progress),
    },
  });

  items.forEach((item, i) => {
    const btn = document.createElement("button");
    btn.textContent = item.year;
    btn.addEventListener("click", () => {
      const st = tween.scrollTrigger;
      const y = st.start + (i / Math.max(1, items.length - 1)) * (st.end - st.start);
      if (lenis) lenis.scrollTo(y);
      else window.scrollTo(0, y);
    });
    stops.appendChild(btn);
  });

  drawPath();
  update(0);
  // Recalculate once fonts have loaded, since they change card sizes
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}

initJourney();