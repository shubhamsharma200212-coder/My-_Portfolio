// Photo ko refresh par gum hone se bachata hai
(() => {
  const box = document.getElementById("mascot");

  // Saari persona photos pehle hi load kar lo
  personas.forEach((p) => p.img && (new Image().src = p.img));

  setInterval(() => {
    if (document.getElementById("preloader")) return; // intro chal raha hai

    // Intro ke baad photo hidden nahi rehni chahiye
    box.style.visibility = "";
    box.style.opacity = "";

    // Load fail hua ho to dobara mangao
    const img = box.querySelector("img");
    if (img && img.complete && !img.naturalWidth) {
      img.src = img.getAttribute("src").split("?")[0] + "?retry=" + Date.now();
    }
  }, 500);
})();
