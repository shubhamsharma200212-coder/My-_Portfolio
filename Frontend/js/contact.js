async function initContact() {
  const $ = (id) => document.getElementById(id);
  const screenBox = $("screen"), cable = $("cable"), plug = $("plugBtn"), device = $("device");
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const show = (mode, ...content) => {
    screenBox.className = `screen ${mode}`;
    screenBox.replaceChildren(...content);
  };
  show("off");

  // Contact section mein site ka header chhupao
  new IntersectionObserver(([e]) => document.body.classList.toggle("in-contact", e.isIntersecting),
    { threshold: 0.45 }).observe($("contact"));

  device.addEventListener("pointermove", (e) => {
    const r = device.getBoundingClientRect();
    device.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 28}deg`);
    device.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 20}deg`);
  });

  let p;
  try {
    p = await getJSON("/api/profile");
  } catch (err) {
    console.error(err);
    show("", make("div", "center", "Couldn't load details. Check the server."));
    return;
  }

  // make() shelf.js se aata hai
  const link = (cls, href) => {
    const a = make("a", cls);
    a.href = href;
    if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  };
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const icons = {
    GitHub: "M8 6l-6 6 6 6M16 6l6 6-6 6",
    LinkedIn: "M3 8h18v12H3zM9 8V4h6v4",
    Instagram: "M3 7h18v13H3zM12 10a3.5 3.5 0 100 7 3.5 3.5 0 000-7M8 7l2-3h4l2 3",
  };
  $("social").replaceChildren(...p.socials.slice(0, 3).map((s) => {
    const a = link("", s.url);
    a.innerHTML = icon(icons[s.label] || "M4 12h16M12 4v16");
    a.setAttribute("aria-label", s.label);
    return a;
  }));

  function beep() {
    const ctx = new AudioContext();
    [520, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.value = 0.08;
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.1);
      osc.stop(ctx.currentTime + i * 0.1 + 0.08);
    });
    setTimeout(() => ctx.close(), 500);
  }

  function card() {
    const top = make("div", "top");
    const copy = make("button", "", "copy email");
    copy.onclick = () => navigator.clipboard.writeText(p.email)
      .then(() => (copy.textContent = "copied ✓"), () => (copy.textContent = "couldn't copy"));
    top.append(make("span", "", "● ONLINE"), copy);
    const row = (cls, label, value, href) => {
      const a = link(cls, href);
      a.append(make("small", "", label), value);
      return a;
    };
    show("", top, make("div", "name", p.name),
      row("row", "MAIL · TAP TO WRITE", p.email, `mailto:${p.email}`),
      row("row hot", "PHONE · TAP TO CALL", p.phone, `tel:${p.phone.replaceAll(" ", "")}`));
  }

  // Har stage: kitni der rukna hai
  async function boot() {
    const center = (...kids) => {
      const box = make("div", "center");
      box.append(...kids);
      return box;
    };
    await wait(700);
    beep();
    show("spark");
    await wait(500);
    show("", make("i"), make("i"), make("i"));
    await wait(900);
    show("", center(make("span", "spin"), make("div", "", "linking…")));
    await wait(1100);
    show("", center(make("b", "", "Say hello!"), make("div", "", "chai + good ideas welcome")));
    await wait(1400);
    card();
  }

  plug.onclick = async () => {
    if (!cable.classList.toggle("in")) {
      show("off");
      plug.textContent = "plug in cable";
      return;
    }
    plug.disabled = true;
    plug.textContent = "connecting…";
    await boot();
    plug.textContent = "unplug cable";
    plug.disabled = false;
  };

  $("contactForm").onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    $("formStatus").textContent = "Sending…";
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      $("formStatus").textContent = "Message sent. Thank you!";
    } catch (err) {
      console.error(err);
      $("formStatus").textContent = "Message not sent. Try again.";
    }
  };
}

initContact();