const COVERS = {
  "The Night We Met": "images/night.png",
  "Young Dumb & Broke": "images/young.png",
  "Hope": "images/Hope.png",
  "Life Goes On": "images/life.png",
};

async function initMusic() {
  const $ = (id) => document.getElementById(id);
  let tracks;
  try {
    tracks = await getJSON("/api/tracks");
  } catch (err) {
    console.error(err);
    $("trackTitle").textContent = "Couldn't load tracks. Check the server.";
    return;
  }

  const audio = new Audio();
    window.player = audio;
  let index = 0,
    playing = false,
    synth = false,
    ctx,
    gain,
    timer,
    synthTime = 0,
    step = 0;

  // MP3 na chale to halki beat
  function beat() {
    const t = tracks[index];
    const osc = ctx.createOscillator(),
      env = ctx.createGain();
    osc.frequency.value =
      t.root_hz * [1, 1.25, 1.5, 1.875, 1.5, 1.25][step++ % 6];
    env.gain.setValueAtTime(0.25, ctx.currentTime);
    env.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(env).connect(gain);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
    synthTime += 60 / t.bpm;
    if (synthTime >= 32) finished();
  }

  function setPlaying(on) {
    playing = on;
    clearInterval(timer);
    if (!on) audio.pause();
    else if (synth) {
      ctx ??= new AudioContext();
      gain ??= ctx.createGain();
      gain.connect(ctx.destination);
      gain.gain.value = audio.muted ? 0 : audio.volume;
      ctx.resume();
      timer = setInterval(beat, 60000 / tracks[index].bpm);
    } else audio.play().catch((e) => console.warn(e));
    $("deck").classList.toggle("playing", on);
    $("playBtn").textContent = on ? "Pause" : "Play";
    draw();
  }

  function load(i, play = playing) {
    setPlaying(false);
    index = (i + tracks.length) % tracks.length;
    const t = tracks[index];
    synth = !t.audio_url;
    synthTime = 0;
    if (!synth) audio.src = t.audio_url;

    const cover = COVERS[t.title]
      ? `url("${COVERS[t.title]}")`
      : `linear-gradient(135deg, ${t.color}, #222)`;
    $("art").style.backgroundImage = cover;
    $("label").style.backgroundImage = cover;
    $("label").textContent = t.artist;
    $("trackTitle").textContent = t.title;
    $("trackArtist").textContent = t.artist;
    $("trackNo").textContent = `TRACK ${String(index + 1).padStart(2, "0")}`;
    [...$("thumbs").children].forEach((b, n) =>
      b.setAttribute("aria-pressed", n === index),
    );
    setPlaying(play);
  }

  const pressed = (id) => $(id).getAttribute("aria-pressed") === "true";
  function skip(dir) {
    if (pressed("shuffle") && tracks.length > 1) {
      dir = 1 + Math.floor(Math.random() * (tracks.length - 1));
    }
    load(index + dir);
  }
  function finished() {
    if (pressed("repeat")) load(index, true);
    else {
      skip(1);
      setPlaying(true);
    }
  }

  const total = () => (synth ? 32 : audio.duration || 0);
  const now = () => (synth ? synthTime : audio.currentTime);
  const clock = (s) =>
    `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  function draw() {
    const p = total() ? Math.min(1, now() / total()) : 0;
    $("seek").value = p * 1000;
    $("time").textContent = `${clock(now())} / ${clock(total())}`;
    $("arm").style.setProperty(
      "--angle",
      playing ? `${23 + p * 14}deg` : "0deg",
    );
  }
  setInterval(draw, 250);

  audio.addEventListener("ended", finished);
  audio.addEventListener("error", () => {
    synth = true;
    if (playing) setPlaying(true);
  });

  $("playBtn").onclick = $("disc").onclick = () => setPlaying(!playing);
  $("prev").onclick = () => skip(-1);
  $("next").onclick = () => skip(1);
  ["shuffle", "repeat", "mute"].forEach((id) => {
    $(id).onclick = () => {
      $(id).setAttribute("aria-pressed", !pressed(id));
      audio.muted = pressed("mute");
      if (gain) gain.gain.value = audio.muted ? 0 : audio.volume;
    };
  });
    function setVolume() {
    const value = Number($("volume").value);
    audio.volume = value;
    audio.muted = false;
    $("mute").setAttribute("aria-pressed", false);
    if (gain) gain.gain.value = value;
    $("mute").textContent = `Mute · ${Math.round(value * 100)}%`;
  }
  $("volume").addEventListener("input", setVolume);
  setVolume();
  $("seek").oninput = (e) => {
    const s = (e.target.value / 1000) * total();
    if (synth) synthTime = s;
    else audio.currentTime = s;
  };

  tracks.forEach((t, i) => {
    const btn = document.createElement("button");
    const cd = document.createElement("i");
        cd.style.setProperty("--color", t.color);
    if (COVERS[t.title]) cd.style.backgroundImage =
      `radial-gradient(circle, var(--cream) 0 9%, #999 10% 15%, #0000 16%), url("${COVERS[t.title]}")`;
    btn.append(cd, t.title);
    btn.onclick = () => load(i, true);
    $("thumbs").append(btn);
  });
  $("count").textContent = `CD COLLECTION · ${tracks.length} DISCS`;
  load(0, false);
  ScrollTrigger.refresh();
}

addEventListener("load", () => {
  const title = document.getElementById("mTitle");
  if (typeof collageSVG !== "function") return;
  title.innerHTML = [...title.textContent]
    .map((c) => `<span>${c === " " ? "" : collageSVG(c)}</span>`)
    .join("");
});

initMusic();
