const plugBtn = document.getElementById("plugBtn");
const cable = document.getElementById("cable");
const screenBox = document.getElementById("screen");

// make() comes from shelf.js
function link(text, href) {
  const a = make("a", "", text);
  a.href = href;
  if (href.startsWith("http")) {
    a.target = "_blank";
    a.rel = "noopener";
  }
  return a;
}

plugBtn.addEventListener("click", async () => {
  if (cable.classList.contains("in")) {
    // second click unplugs
    cable.classList.remove("in");
    screenBox.classList.remove("on");
    screenBox.replaceChildren(make("p", "", "No signal"));
    plugBtn.textContent = "Plug in cable";
    return;
  }

  plugBtn.disabled = true;
  cable.classList.add("in");
  try {
    const p = await getJSON("/api/profile");
    await new Promise((done) => setTimeout(done, 800)); // wait for the cable
    screenBox.replaceChildren(
      make("b", "", p.name),
      link(p.email, `mailto:${p.email}`),
      link(p.phone, `tel:${p.phone.replaceAll(" ", "")}`),
      ...p.socials.map((s) => link(s.label, s.url)),
    );
    screenBox.classList.add("on");
  } catch (err) {
    console.error(err);
    screenBox.replaceChildren(
      make("p", "", "Couldn't load details. Check the server."),
    );
  }
  plugBtn.textContent = "Unplug cable";
  plugBtn.disabled = false;
});

document.getElementById("contactForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const status = document.getElementById("formStatus");
  status.textContent = "Sending…";
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    status.textContent = "Message sent. Thank you!";
  } catch (err) {
    console.error(err);
    status.textContent = "Message not sent. Check your details and try again.";
  }
});
