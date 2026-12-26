(() => {
  const $ = (id) => document.getElementById(id);
  const make2 = (tag, text) => Object.assign(document.createElement(tag), { textContent: text || "" });
  const button = (text, onclick, label = text) => {
    const b = Object.assign(make2("button", text), { type: "button", onclick });
    b.setAttribute("aria-label", label);
    return b;
  };

  const volume = $("volume"), oldBox = volume.parentElement;
  const out = make2("output");
  const show = () => (out.textContent = Math.round(volume.value * 100) + "%");
  const change = (by) => {
    volume.value = Math.min(1, Math.max(0, Number(volume.value) + by));
    volume.dispatchEvent(new Event("input"));
  };
  volume.addEventListener("input", show);

  // 10 second aage ya peeche
  const jump = (by) => {
    const audio = window.player;
    if (audio?.duration) audio.currentTime = Math.min(audio.duration, Math.max(0, audio.currentTime + by));
  };

  const speeds = [1, 1.25, 1.5, 0.75];
  let s = 0;
  const speed = button("1x", () => {
    s = (s + 1) % speeds.length;
    if (window.player) window.player.playbackRate = window.player.defaultPlaybackRate = speeds[s];
    speed.textContent = speeds[s] + "x";
  }, "Playback speed");

  const [shuffle, repeat] = [$("shuffle"), $("repeat")];
  shuffle.textContent = "Shuffle";
  repeat.textContent = "Repeat";
  shuffle.hidden = repeat.hidden = false;

  const tray = make2("div"), sound = make2("div"), extras = make2("div");
  tray.className = "tray";
  sound.append($("mute"), button("−", () => change(-0.1), "Volume down"), volume,
    button("+", () => change(0.1), "Volume up"), out);
  extras.append(button("−10s", () => jump(-10)), button("+10s", () => jump(10)), shuffle, repeat, speed);
  tray.append(sound, extras);
  oldBox.remove();

  const more = button("🎚", () => {
    tray.hidden = !tray.hidden;
    more.setAttribute("aria-expanded", !tray.hidden);
  }, "Sound and options");
  more.id = "moreBtn";
  more.setAttribute("aria-expanded", true);
  document.querySelector(".music .btns").append(more);
  document.querySelector(".music .box").append(tray);
  show();

  // Keyboard: K play, M mute, + / - volume
  addEventListener("keydown", (e) => {
    const r = $("soundtrack").getBoundingClientRect();
    if (e.target.matches("input, textarea") || r.top > innerHeight / 2 || r.bottom < innerHeight / 2) return;
    if (e.key === "k") $("playBtn").click();
    if (e.key === "m") $("mute").click();
    if (e.key === "+" || e.key === "=") change(0.1);
    if (e.key === "-") change(-0.1);
  });

  // Har CD ke neeche artist ka naam
  getJSON("/api/tracks").then((tracks) => {
    const label = () => [...$("thumbs").children].forEach((b, i) => {
      if (!b.querySelector("small")) b.append(make2("small", tracks[i]?.artist));
    });
    new MutationObserver(label).observe($("thumbs"), { childList: true });
    label();
  }).catch(console.error);
})();
// Turntable ka slider = volume
(() => {
  const volume = document.getElementById("volume");
  const fader = Object.assign(document.createElement("input"),
    { type: "range", min: 0, max: 1, step: 0.01, value: volume.value, className: "fader" });
  fader.setAttribute("aria-label", "Turntable volume");

  const tag = Object.assign(document.createElement("span"), { className: "vol-tag" });
  const show = () => {
    fader.value = volume.value;
    tag.textContent = `VOL ${Math.round(volume.value * 100)}`;
  };
  const set = (value) => {
    volume.value = value;
    volume.dispatchEvent(new Event("input")); // music.js awaaz badalta hai
  };

  fader.addEventListener("input", () => set(fader.value));
  // Mouse wheel se bhi
  fader.addEventListener("wheel", (e) => {
    e.preventDefault();
    e.stopPropagation(); // page scroll na ho
    set(Number(volume.value) + (e.deltaY < 0 ? 0.05 : -0.05));
  }, { passive: false });
  volume.addEventListener("input", show);

  fader.dataset.lenisPrevent = "";
  document.querySelector(".deck .pitch").replaceWith(fader);
  document.getElementById("deck").append(tag);
  document.getElementById("moreBtn").textContent = "•••";
  show();
})();