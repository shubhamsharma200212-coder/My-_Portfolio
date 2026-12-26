async function initJourney() {
  const $ = (id) => document.getElementById(id);
  const section = $("journey"),
    track = $("track"),
    path = $("routePath");

  let items;
  try {
    items = await getJSON("/api/timeline");
  } catch (err) {
    console.error(err);
    track.textContent = "Couldn't load the timeline. Check the server.";
    return;
  }

  const no = (i) => String(i + 1).padStart(2, "0");
  const miles = items.map((item, i) => {
    const el = document.createElement("article");
    el.className = "mile";
    el.innerHTML = `<div class="year"><small>${no(i)}</small><b></b></div>
      <div class="kick"></div><h3></h3><p></p><i class="dot"></i><em></em>`;
    const put = (sel, text) => (el.querySelector(sel).textContent = text);
    put("b", item.year);
    put(".kick", item.kicker || `Chapter ${no(i)}`);
    put("h3", item.title);
    put("p", item.description);
    put("em", item.note);
    track.appendChild(el);
    return el;
  });

  // Line har dot se guzarti hai; har doosre hisse mein loop banta hai
  function drawPath() {
    $("route").setAttribute("width", track.scrollWidth);
    $("route").setAttribute("height", track.offsetHeight);
    const pts = miles.map((m) => {
      const d = m.querySelector(".dot");
      return [m.offsetLeft + d.offsetLeft + 7, m.offsetTop + d.offsetTop + 7];
    });
    let d = `M ${pts[0][0] - 220},${pts[0][1]} L ${pts[0]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1],
        [x2, y2] = pts[i];
      const g = x2 - x1,
        mx = (x1 + x2) / 2,
        my = (y1 + y2) / 2;
      d +=
        i % 2
          ? ` C ${x1 + g * 0.4},${y1} ${x2 - g * 0.4},${y2} ${x2},${y2}`
          : ` C ${x1 + g * 0.35},${y1} ${mx + 90},${my + 10} ${mx + 40},${my + 65}
            C ${mx - 10},${my + 120} ${mx - 70},${my + 40} ${mx},${my + 20}
            C ${mx + 70},${my} ${x2 - g * 0.25},${y2} ${x2},${y2}`;
    }
    path.setAttribute("d", d);
  }

  let active = 0;
  function update(progress) {
    active = Math.round(progress * (items.length - 1));
    path.style.strokeDashoffset = 1 - Math.min(1, 0.12 + progress * 0.9);
    miles.forEach((m, i) => m.classList.toggle("active", i === active));
    [...$("stops").children].forEach((b, i) =>
      b.setAttribute("aria-current", i === active),
    );
    $("jCount").textContent = `${no(active)} / ${no(items.length - 1)}`;
  }

  const distance = () => track.scrollWidth - track.parentElement.clientWidth;
  const st = gsap.to(track, {
    x: () => -distance(),
    ease: "none",
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: () => "+=" + distance(),
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
      onToggle: (s) => document.body.classList.toggle("in-journey", s.isActive),
      onRefresh: (s) => {
        drawPath();
        update(s.progress);
      },
      onUpdate: (s) => update(s.progress),
    },
  }).scrollTrigger;

  function goTo(i) {
    const n = Math.max(0, Math.min(items.length - 1, i));
    const y =
      st.start + (n / Math.max(1, items.length - 1)) * (st.end - st.start);
    if (lenis) lenis.scrollTo(y);
    else scrollTo(0, y);
  }

  items.forEach((item, i) => {
    const btn = document.createElement("button");
    btn.textContent = `${no(i)} · ${item.year}`;
    btn.addEventListener("click", () => goTo(i));
    $("stops").appendChild(btn);
  });

  addEventListener("keydown", (e) => {
    if (!st.isActive || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    goTo(active + (e.key === "ArrowRight" ? 1 : -1));
  });

  drawPath();
  update(0);
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}

// Title ko collage letters banao (collageSVG letters.js se aata hai)
addEventListener("load", () => {
  const title = document.getElementById("jTitle");
  title.innerHTML = [...title.textContent]
    .map((c) => `<span>${c === " " ? "" : collageSVG(c)}</span>`)
    .join("");
});

initJourney();
