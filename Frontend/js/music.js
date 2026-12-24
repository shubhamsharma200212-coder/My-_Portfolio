async function initMusic() {
  const $ = (id) => document.getElementById(id);
  const SYNTH_LENGTH = 32; // seconds

  let tracks;
  try {
    tracks = await getJSON("/api/tracks");
  } catch (err) {
    console.error(err);
    $("trackTitle").textContent = "Couldn't load tracks. Check the server.";
    return;
  }

  const audio = new Audio();
  let track, playing = false, useSynth = false;
  let ctx, gain, beatTimer, startedAt = 0, offset = 0, nextBeat = 0, step = 0;

  // ---------- Synth fallback ----------
  function note(freq, when, length, level) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.frequency.value = freq;
    env.gain.setValueAtTime(level, when);
    env.gain.exponentialRampToValueAtTime(0.001, when + length);
    osc.connect(env).connect(gain);
    osc.start(when);
    osc.stop(when + length);
  }

  function startSynth() {
    if (!ctx) {
      ctx = new AudioContext(); // browsers only allow this after a click
      gain = ctx.createGain();
      gain.connect(ctx.destination);
    }
    ctx.resume();
    gain.gain.value = $("volume").value;
    startedAt = ctx.currentTime - offset;
    nextBeat = ctx.currentTime + 0.05;
    clearInterval(beatTimer);
    beatTimer = setInterval(() => {
      // Schedule beats slightly ahead so the timing stays steady
      while (nextBeat < ctx.currentTime + 0.1) {
        const melody = [1, 1.25, 1.5, 1.875, 1.5, 1.25, 1.125, 1.5];
        note(track.root_hz * melody[step % 8], nextBeat, 0.5, 0.2);
        if (step % 2 === 0) note(60, nextBeat, 0.25, 0.6); // soft kick
        nextBeat += 60 / track.bpm;
        step++;
      }
    }, 25);
  }

  // ---------- One set of controls for both sources ----------
  const duration = () => (useSynth ? SYNTH_LENGTH : audio.duration || 0);
  const position = () =>
    useSynth ? (playing ? ctx.currentTime - startedAt : offset) : audio.currentTime;

  function setPlaying(on) {
    if (useSynth) {
      if (on) startSynth();
      else {
        offset = position();
        clearInterval(beatTimer);
      }
    } else if (on) {
      audio.play().catch((err) => console.warn(err));
    } else {
      audio.pause();
    }
    playing = on;
    $("deck").classList.toggle("playing", on);
    $("playBtn").textContent = on ? "Pause" : "Play";
  }

  function seekTo(seconds) {
    if (!useSynth) { audio.currentTime = seconds; return; }
    offset = seconds;
    if (playing) startedAt = ctx.currentTime - seconds;
  }

  function load(i) {
    const wasPlaying = playing;
    setPlaying(false);
    track = tracks[i];
    offset = 0;
    step = 0;
    useSynth = !track.audio_url;
    if (useSynth) audio.removeAttribute("src");
    else audio.src = track.audio_url;

    $("trackTitle").textContent = track.title;
    $("trackArtist").textContent = track.artist;
    $("label").textContent = track.title;
    $("label").style.background = track.color;
    [...$("thumbs").children].forEach((b, n) => b.setAttribute("aria-current", n === i));
    if (wasPlaying) setPlaying(true);
  }

  // A missing or broken MP3 falls back to the synth
  audio.addEventListener("error", () => {
    if (!track.audio_url || useSynth) return;
    useSynth = true;
    if (playing) startSynth();
  });
  audio.addEventListener("ended", () => { audio.currentTime = 0; setPlaying(false); });

  $("playBtn").addEventListener("click", () => setPlaying(!playing));
  $("seek").addEventListener("input", (e) => seekTo((e.target.value / 1000) * duration()));
  $("volume").addEventListener("input", (e) => {
    audio.volume = e.target.value;
    if (gain) gain.gain.value = e.target.value;
  });
  audio.volume = $("volume").value;

  tracks.forEach((t, i) => {
    const btn = document.createElement("button");
    btn.style.setProperty("--color", t.color);
    btn.setAttribute("aria-label", `Choose ${t.title}`);
    btn.addEventListener("click", () => load(i));
    $("thumbs").appendChild(btn);
  });

  const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  // Keep the progress bar and time up to date
  setInterval(() => {
    if (useSynth && playing && position() >= SYNTH_LENGTH) {
      setPlaying(false);
      offset = 0;
    }
    const total = duration();
    $("seek").value = total ? (position() / total) * 1000 : 0;
    $("time").textContent = `${clock(position())} / ${clock(total)}`;
  }, 200);

  load(0);
  ScrollTrigger.refresh();
}

initMusic();