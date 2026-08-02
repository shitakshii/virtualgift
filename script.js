/* ============================================================
   FRIENDSHIP DAY WEBSITE BUILDER — script.js
   ------------------------------------------------------------
   ✨ HOW TO PERSONALIZE (no code needed):
     1. Open the Settings panel (gear icon bottom-right).
     2. Change names, messages, photos, music, theme colors,
        fonts, and toggles — everything previews instantly.
     3. Click "Save Changes" — everything is stored in your
        browser (Local Storage).
     4. Use Export / Import to back up or share your setup.

   ✨ ALTERNATIVELY edit the CONFIG object below directly.
   Only the CONFIG object needs to be edited to personalize
   the entire website — nothing else.
   ============================================================ */

const CONFIG = {
  // ---------- Names & messages ----------
  friendName: "Bestie",
  senderName: "Your Friend",
  welcomeTitle: "Happy Friendship Day!",
  mainMessage:
    "Some people make the world brighter just by being in it. You're one of those people. 💛",
  letter:
    "Dear friend,\n\nFrom the very first conversation, I knew you were someone special. You've been my cheerleader, my sounding board, and my partner in crime. Through every laugh, every late-night talk, and every adventure, you've made life infinitely better.\n\nThank you for being exactly who you are. Our friendship is one of the greatest gifts I've ever received.\n\nAlways & forever,",
  closingMessage:
    "No matter where life takes us, you'll always be my favorite person. Here's to a lifetime more of memories together! 🥂",

  // ---------- Music (place a file in assets/music/ or upload via Settings) ----------
  music: "assets/music/song.mp3",

  // ---------- Photos (12 default placeholders included) ----------
  photos: [
    "assets/images/1.jpg",
    "assets/images/2.jpg",
    "assets/images/3.jpg",
    "assets/images/4.jpg",
    "assets/images/5.jpg",
    "assets/images/6.jpg",
    "assets/images/7.jpg",
    "assets/images/8.jpg",
    "assets/images/9.jpg",
    "assets/images/10.jpg",
    "assets/images/11.jpg",
    "assets/images/12.jpg",
  ],

  // ---------- Memory timeline ----------
  timeline: [
    {
      title: "The day we met",
      date: "Where it began",
      description:
        "A random hello turned into a friendship that became my favorite story.",
    },
    {
      title: "Trouble × 2",
      date: "Our first adventure",
      description:
        "We got lost together and somehow that became our best day ever.",
    },
    {
      title: "3 AM talks",
      date: "Through thick & thin",
      description:
        "The late-night calls where nothing and everything was discussed.",
    },
    {
      title: "Laughter therapy",
      date: "The good times",
      description:
        "Laughing until we couldn't breathe — the purest kind of medicine.",
    },
    {
      title: "Big dreams",
      date: "Growing together",
      description:
        "We cheered each other on, celebrated wins, and lifted each other up.",
    },
    {
      title: "Forever friends",
      date: "Today & always",
      description:
        "No matter the distance, you'll always have a home in my heart.",
    },
  ],

  // ---------- Friendship quotes ----------
  quotes: [
    {
      text: "Friendship is born at that moment when one person says to another, 'What! You too? I thought I was the only one.'",
      author: "C.S. Lewis",
    },
    {
      text: "A real friend is one who walks in when the rest of the world walks out.",
      author: "Walter Winchell",
    },
    {
      text: "Friendship isn't about who you've known the longest. It's about who walked in and never left your side.",
      author: "Unknown",
    },
    {
      text: "A friend is someone who knows all about you and still loves you.",
      author: "Elbert Hubbard",
    },
    {
      text: "There is nothing on this earth more to be prized than true friendship.",
      author: "Thomas Aquinas",
    },
    {
      text: "Some people arrive and make such a beautiful impact on your life, you can barely remember what life was like without them.",
      author: "Anna Taylor",
    },
  ],

  // ---------- Theme ----------
  theme: {
    primary: "#fea9c0",
    secondary: "#a96bff",
    accent: "#6aa9ff",
    headingFont: "Poppins",
    bodyFont: "Poppins",
  },

  // ---------- Options ----------
  options: {
    animations: true,
    showMusic: true,
    showQuotes: true,
    particleEffect: "hearts", // "hearts" | "snow"
  },
};

/* ============================================================
   STATE + STORAGE
   ============================================================ */
const STORAGE_KEY = "friendshipDayConfig";

// True when this page was opened via a personalized share link
// (?data=... legacy URL blob, or ?id=... Firebase Firestore document)
const SHARED_MODE = (() => {
  try {
    const params = new URLSearchParams(window.location.search);
    return !!(params.get("data") || params.get("id"));
  } catch (e) {
    return false;
  }
})();

// Firestore document ID when opened via ?id=DOCUMENT_ID
const SHARED_DOC_ID = (() => {
  try {
    return new URLSearchParams(window.location.search).get("id") || null;
  } catch (e) {
    return null;
  }
})();

let config = loadConfig();

// Default placeholder images — used to detect slots the user can replace
// when uploading new photos (so uploads replace defaults, not just append).
const DEFAULT_PHOTOS = Object.freeze(JSON.parse(JSON.stringify(CONFIG)).photos);
const isDefaultPhoto = (src) => DEFAULT_PHOTOS.includes(src);

function loadConfig() {
  // 1) Shared-link mode: a friend opened a personalized link → use that config
  const shared = getSharedConfig();
  if (shared) return shared;

  // 2) Your own saved settings (made in the Settings panel) take priority over
  //    the baked personalize.js config, so you can keep customizing after
  //    downloading the site file.
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      return deepMerge(JSON.parse(JSON.stringify(CONFIG)), saved);
    }
  } catch (e) {
    console.warn("Could not load saved config", e);
  }

  // 3) Deployed personalized site: personalize.js sets window.EMBEDDED_CONFIG,
  //    so every visitor sees this exact content — no localStorage or long URL
  //    param needed. Works on any device, including phones.
  if (window.EMBEDDED_CONFIG && typeof window.EMBEDDED_CONFIG === "object") {
    return deepMerge(JSON.parse(JSON.stringify(CONFIG)), window.EMBEDDED_CONFIG);
  }

  return JSON.parse(JSON.stringify(CONFIG));
}

/* --- Share-link encoding (config → URL, and back) --- */
function encodeConfig(cfg) {
  try {
    return btoa(unescape(encodeURIComponent(JSON.stringify(cfg))))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  } catch (e) {
    console.warn("Could not encode config", e);
    return "";
  }
}

function decodeConfig(str) {
  try {
    const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(escape(atob(base64)));
    const data = JSON.parse(json);
    return deepMerge(JSON.parse(JSON.stringify(CONFIG)), data);
  } catch (e) {
    console.warn("Could not decode shared config", e);
    return null;
  }
}

function getSharedConfig() {
  if (!SHARED_MODE) return null;
  try {
    const data = new URLSearchParams(window.location.search).get("data");
    return data ? decodeConfig(data) : null;
  } catch (e) {
    return null;
  }
}

/** Build a compact config for the share link.
    Uploaded photos (data:/blob: URLs) are swapped for the built-in placeholders
    so the link stays short enough for any chat app. To share your own photos on
    any device, deploy the site with personalize.js and share its plain URL. */
function buildShareConfig() {
  const shareCfg = JSON.parse(JSON.stringify(config));
  const defaultPhotos = JSON.parse(JSON.stringify(CONFIG)).photos;

  shareCfg.photos = (shareCfg.photos || []).map((src, i) => {
    if (typeof src === "string" && !/^data:/i.test(src) && !/^blob:/i.test(src)) return src;
    return defaultPhotos[i % defaultPhotos.length] || defaultPhotos[0];
  });

  // Uploaded music can't travel either → fall back to the synthesized melody
  if (typeof shareCfg.music === "string" && /^blob:/i.test(shareCfg.music)) {
    shareCfg.music = "none";
  }
  return shareCfg;
}

function saveConfig() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    return true;
  } catch (e) {
    console.warn("Could not save config", e);
    const isQuota = e && (e.name === "QuotaExceededError" || e.code === 22 || e.code === 1014);
    showToast(
      isQuota
        ? "Storage full — uploaded photos are too large to save. Use smaller images."
        : "Could not save your changes.",
      "error"
    );
    return false;
  }
}

function resetConfig() {
  localStorage.removeItem(STORAGE_KEY);
  config = JSON.parse(JSON.stringify(CONFIG));
  location.reload();
}

/** Deep-merge `saved` over `base` (preserves default arrays/objects). */
function deepMerge(base, saved) {
  const out = { ...base };
  for (const key of Object.keys(saved)) {
    if (
      saved[key] &&
      typeof saved[key] === "object" &&
      !Array.isArray(saved[key]) &&
      base[key] &&
      typeof base[key] === "object" &&
      !Array.isArray(base[key])
    ) {
      out[key] = deepMerge(base[key], saved[key]);
    } else {
      out[key] = saved[key];
    }
  }
  return out;
}

/* ============================================================
   HELPERS
   ============================================================ */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

/* --- Lightweight toast notification --- */
let toastEl = null;
function showToast(message, type = "success") {
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.id = "toast";
    toastEl.className = "toast";
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = message;
  toastEl.className = `toast ${type}`;
  requestAnimationFrame(() => toastEl.classList.add("show"));
  clearTimeout(toastEl._timer);
  toastEl._timer = setTimeout(() => toastEl.classList.remove("show"), 3000);
}

/* ============================================================
   LOADING SCREEN
   ============================================================ */
const loader = $("#loader");
const loaderFill = $("#loaderBarFill");
const loaderText = $("#loaderText");

const loadingSteps = [
  "Preparing your surprise...",
  "Wrapping the memories...",
  "Adding a little sparkle...",
  "Almost ready...",
];

function initLoader() {
  let progress = 0;
  let step = 0;
  const thresholds = [30, 60, 82, 100];

  const interval = setInterval(() => {
    progress += randInt(4, 10);
    if (progress >= thresholds[step] && step < loadingSteps.length - 1) {
      step++;
      loaderText.textContent = loadingSteps[step];
    }
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      loaderFill.style.width = "100%";
      loaderText.textContent = "Surprise ready! 💛";
      setTimeout(hideLoader, 550);
    }
    loaderFill.style.width = progress + "%";
  }, 140);
}

function hideLoader() {
  loader.classList.add("fade-out");
  setTimeout(() => {
    loader.style.display = "none";
    startExperience();
  }, 850);
}

/* ============================================================
   SCROLL PROGRESS BAR
   ============================================================ */
const scrollProgress = $("#scrollProgress");
function updateScrollProgress() {
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
  scrollProgress.style.width = pct + "%";
}
window.addEventListener("scroll", updateScrollProgress, { passive: true });

/* ============================================================
   BACKGROUND CANVASES
   ============================================================ */
const starsCanvas = $("#starsCanvas");
const starsCtx = starsCanvas.getContext("2d");
let stars = [];

function resizeStars() {
  starsCanvas.width = window.innerWidth;
  starsCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeStars);

function initStars() {
  resizeStars();
  const count = Math.floor((window.innerWidth * window.innerHeight) / 6000);
  stars = Array.from({ length: count }, () => ({
    x: rand(0, starsCanvas.width),
    y: rand(0, starsCanvas.height),
    r: rand(0.3, 1.6),
    speed: rand(0.02, 0.08),
    twinkle: rand(0, Math.PI * 2),
  }));
}

function animateStars() {
  starsCtx.clearRect(0, 0, starsCanvas.width, starsCanvas.height);
  stars.forEach((s) => {
    s.y -= s.speed;
    s.twinkle += 0.02;
    if (s.y < -5) {
      s.y = starsCanvas.height + 5;
      s.x = rand(0, starsCanvas.width);
    }
    const alpha = 0.4 + 0.6 * Math.abs(Math.sin(s.twinkle));
    starsCtx.beginPath();
    starsCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    starsCtx.fillStyle = `rgba(255,255,255,${alpha})`;
    starsCtx.fill();
  });
  requestAnimationFrame(animateStars);
}

/* ============================================================
   FLOATING HEARTS / SNOW PARTICLES
   ============================================================ */
const particlesCanvas = $("#particlesCanvas");
const partsCtx = particlesCanvas ? particlesCanvas.getContext("2d") : null;
let particles = [];

const HEART_COLORS = ["#ff5e8a", "#a96bff", "#6aa9ff", "#ffd166", "#ff8fb3"];

function resizeParticles() {
  if (!particlesCanvas) return;
  particlesCanvas.width = window.innerWidth;
  particlesCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeParticles);

function makeParticle(initial = false) {
  if (!particlesCanvas) return null;
  if (config.options.particleEffect === "snow") {
    return {
      type: "snow",
      x: rand(0, particlesCanvas.width),
      y: initial ? rand(0, particlesCanvas.height) : -10,
      r: rand(1, 3.5),
      speed: rand(0.15, 0.6),
      drift: rand(-0.2, 0.2),
      opacity: rand(0.5, 0.95),
    };
  }
  return {
    type: "heart",
    x: rand(0, particlesCanvas.width),
    y: initial ? rand(0, particlesCanvas.height) : particlesCanvas.height + 20,
    size: rand(0.5, 1.6),
    speed: rand(0.08, 0.35),
    drift: rand(-0.25, 0.25),
    phase: rand(0, Math.PI * 2),
    color: pick(HEART_COLORS),
    opacity: rand(0.2, 0.55),
  };
}

function drawHeart(ctx, x, y, size, color, opacity) {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  ctx.moveTo(x, y + size / 4);
  ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + topCurveHeight);
  ctx.bezierCurveTo(x - size / 2, y + (size + topCurveHeight) / 2, x, y + (size + topCurveHeight * 2) / 2, x, y + size);
  ctx.bezierCurveTo(x, y + (size + topCurveHeight * 2) / 2, x + size / 2, y + (size + topCurveHeight) / 2, x + size / 2, y + topCurveHeight);
  ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + size / 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function animateParticles() {
  if (!partsCtx || !particlesCanvas) return;
  partsCtx.clearRect(0, 0, particlesCanvas.width, particlesCanvas.height);
  particles.forEach((p, i) => {
    if (!p) return;
    p.y -= p.speed;
    p.phase = (p.phase || 0) + 0.02;
    const wobble = Math.sin(p.phase) * p.drift;
    if (p.type === "snow") {
      partsCtx.beginPath();
      partsCtx.arc(p.x + wobble, p.y, p.r, 0, Math.PI * 2);
      partsCtx.fillStyle = `rgba(255,255,255,${p.opacity})`;
      partsCtx.fill();
    } else {
      drawHeart(partsCtx, p.x + wobble, p.y, p.size * 12, p.color, p.opacity);
    }
    if (p.y < -30 || p.y > particlesCanvas.height + 30) particles[i] = makeParticle();
  });
  requestAnimationFrame(animateParticles);
}

function initParticles() {
  if (!particlesCanvas) return;
  resizeParticles();
  particles = Array.from({ length: 30 }, () => makeParticle(true));
  animateParticles();
}

/* ============================================================
   MOUSE GLOW + CURSOR TRAIL
   ============================================================ */
const mouseGlow = $("#mouseGlow");
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

window.addEventListener("mousemove", (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  mouseGlow.style.left = mouseX + "px";
  mouseGlow.style.top = mouseY + "px";
  mouseGlow.classList.add("visible");
});

// Cursor trail particles
const trailCanvas = $("#trailCanvas");
const trailCtx = trailCanvas.getContext("2d");
let trailPoints = [];

function resizeTrail() {
  trailCanvas.width = window.innerWidth;
  trailCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeTrail);

function animateTrail() {
  trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
  trailPoints.forEach((p) => {
    p.life -= 0.03;
    p.size += 0.15;
  });
  trailPoints = trailPoints.filter((p) => p.life > 0);
  trailPoints.forEach((p) => {
    trailCtx.beginPath();
    trailCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    trailCtx.fillStyle = `rgba(255, 94, 138, ${p.life * 0.5})`;
    trailCtx.fill();
  });
  requestAnimationFrame(animateTrail);
}

let lastTrailTime = 0;
window.addEventListener("mousemove", (e) => {
  const now = performance.now();
  if (now - lastTrailTime > 40) {
    trailPoints.push({ x: e.clientX, y: e.clientY, life: 1, size: rand(1, 3) });
    lastTrailTime = now;
    if (trailPoints.length > 60) trailPoints.shift();
  }
});

/* ============================================================
   FLOATING BUTTERFLIES
   ============================================================ */
const butterfliesBox = $("#butterflies");
function spawnButterfly() {
  const b = document.createElement("span");
  b.className = "butterfly";
  b.textContent = pick(["🦋", "🦋", "🦋", "💫"]);
  b.style.left = rand(0, 100) + "vw";
  b.style.bottom = "-40px";
  b.style.animationDuration = rand(9, 18) + "s";
  b.style.animationDelay = rand(0, 6) + "s";
  butterfliesBox.appendChild(b);
  setTimeout(() => b.remove(), 20000);
}
function initButterflies() {
  for (let i = 0; i < 5; i++) spawnButterfly();
  setInterval(spawnButterfly, 4500);
}

/* ============================================================
   GIFT BOX OPEN SEQUENCE
   ============================================================ */
const giftBox = $("#giftBox");
const giftHint = $("#giftHint");
const surpriseBurst = $("#surpriseBurst");
const mainContent = $("#mainContent");
const giftGlow = $("#giftGlow");
const giftSection = $("#giftSection");

const burstEmojis = ["💛", "🎉", "💖", "✨", "🥳", "💝", "🎊", "💜", "🎈", "🌟", "💕", "🎂"];
let giftOpened = false;

function openGift() {
  if (giftOpened) return;
  giftOpened = true;

  giftBox.classList.add("opened");
  giftHint.textContent = "🎉 Surprise!";
  giftGlow.style.opacity = "0.3";

  // Emoji burst
  for (let i = 0; i < 16; i++) {
    setTimeout(() => {
      const item = document.createElement("span");
      item.className = "burst-item";
      item.textContent = pick(burstEmojis);
      const angle = rand(-Math.PI, 0);
      const dist = rand(80, 240);
      item.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      item.style.setProperty("--ty", `${Math.sin(angle) * dist}px`);
      item.style.setProperty("--rot", `${rand(-260, 260)}deg`);
      surpriseBurst.appendChild(item);
      setTimeout(() => item.remove(), 1500);
    }, i * 45);
  }

  // Confetti + fireworks
  fireConfetti(60);
  setTimeout(() => fireFireworks(6), 400);

  // Reveal main content
  setTimeout(() => {
    mainContent.classList.remove("hidden");
    initScrollReveal();
    requestAnimationFrame(() => {
      mainContent.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    giftSection.style.transition = "opacity 0.8s ease, min-height 1s ease, padding 1s ease";
    giftSection.style.opacity = "0";
    giftSection.style.minHeight = "0";
    giftSection.style.padding = "0";
    setTimeout(() => (giftSection.style.display = "none"), 1000);
  }, 1200);
}

giftBox.addEventListener("click", openGift);
giftBox.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openGift();
  }
});

/* ============================================================
   TYPEWRITER
   ============================================================ */
const typewriterEl = $("#typewriter");

function startTypewriter() {
  const msg = config.mainMessage;
  let index = 0;
  function type() {
    if (index <= msg.length) {
      typewriterEl.textContent = msg.slice(0, index);
      index++;
      setTimeout(type, 45);
    }
  }
  setTimeout(type, 400);
}

/* ============================================================
   HERO RENDER
   ============================================================ */
function renderHero() {
  $("#heroTitle").textContent = config.welcomeTitle;
  $("#friendNameDisplay").textContent = config.friendName;
  typewriterEl.textContent = "";
}

/* ============================================================
   TIMELINE
   ============================================================ */
function renderTimeline() {
  const timeline = $("#timeline");
  timeline.innerHTML = "";
  config.timeline.forEach((m, i) => {
    const item = document.createElement("div");
    item.className = "timeline-item";
    item.style.transitionDelay = `${i * 90}ms`;

    const dot = document.createElement("span");
    dot.className = "timeline-dot";

    const card = document.createElement("div");
    card.className = "timeline-card";
    card.innerHTML = `
      <span class="timeline-date">${escapeHtml(m.date || "")}</span>
      <h3>${escapeHtml(m.title || "")}</h3>
      <p>${escapeHtml(m.description || "")}</p>
    `;

    item.appendChild(dot);
    item.appendChild(card);
    timeline.appendChild(item);
  });
}

/* ============================================================
   GALLERY
   ============================================================ */
function renderGallery() {
  const grid = $("#galleryGrid");
  grid.innerHTML = "";
  config.photos.forEach((src, i) => {
    const item = document.createElement("figure");
    item.className = "gallery-item tilt-card";
    item.style.setProperty("--delay", `${i * 60}ms`);

    const img = document.createElement("img");
    img.src = src;
    img.alt = `Memory ${i + 1}`;
    img.loading = "lazy";
    img.onerror = () => {
      item.classList.add("error-img");
      item.style.background = "var(--grad-soft)";
      item.innerHTML = `<span style="font-size:3rem;">💛</span>`;
    };

    const caption = document.createElement("figcaption");
    caption.className = "gallery-caption";
    caption.innerHTML = `<span><i class="fa-solid fa-heart"></i> Memory ${i + 1}</span>`;

    item.appendChild(img);
    item.appendChild(caption);
    item.addEventListener("click", () => openLightbox(src, `Memory ${i + 1}`));
    grid.appendChild(item);
  });
}

/* ============================================================
   FRIENDSHIP LETTER (handwriting animation)
   ============================================================ */
function renderLetter() {
  const letterText = $("#letterText");
  const signature = $("#letterSignature");
  $("#letterRecipient").textContent = config.friendName;
  signature.textContent = `— ${config.senderName}`;

  letterText.innerHTML = "";
  const words = config.letter.split(" ");
  words.forEach((word, i) => {
    const span = document.createElement("span");
    span.className = "handwriting-anim";
    span.style.animationDelay = `${i * 35}ms`;
    span.textContent = word + " ";
    letterText.appendChild(span);
  });
}

/* ============================================================
   QUOTES CAROUSEL
   ============================================================ */
const quoteText = $("#quoteText");
const quoteAuthor = $("#quoteAuthor");
const quoteDots = $("#quoteDots");
let quoteIndex = 0;

function renderQuotes() {
  const quotesSection = $("#quotes");
  if (!config.options.showQuotes) {
    quotesSection.style.display = "none";
    return;
  }
  quotesSection.style.display = "";
  quoteDots.innerHTML = "";
  config.quotes.forEach((_, i) => {
    const dot = document.createElement("span");
    dot.className = "dot";
    dot.addEventListener("click", () => showQuote(i));
    quoteDots.appendChild(dot);
  });
  showQuote(0);
}

function showQuote(index) {
  if (!config.quotes.length) return;
  quoteIndex = (index + config.quotes.length) % config.quotes.length;
  quoteText.classList.add("fading");
  setTimeout(() => {
    quoteText.textContent = `“${config.quotes[quoteIndex].text}”`;
    quoteAuthor.textContent = `— ${config.quotes[quoteIndex].author}`;
    quoteText.classList.remove("fading");
    $$(".quote-dots .dot").forEach((d, i) => d.classList.toggle("active", i === quoteIndex));
  }, 400);
}

$("#quotePrev").addEventListener("click", () => showQuote(quoteIndex - 1));
$("#quoteNext").addEventListener("click", () => showQuote(quoteIndex + 1));

function startQuoteRotation() {
  if (!config.options.showQuotes || config.quotes.length < 2) return;
  setInterval(() => showQuote(quoteIndex + 1), 6000);
}

/* ============================================================
   MUSIC PLAYER (Web Audio + audio file support)
   ============================================================ */
const musicToggle = $("#musicToggle");
const musicPanel = $("#musicPanel");
const volumeSlider = $("#volumeSlider");
let audio = null;
let audioCtx = null;
let musicTimer = null;
let isPlaying = false;
let volume = 0.6;

function initAudioFile() {
  audio = new Audio(config.music);
  audio.loop = true;
  audio.volume = volume;
}

function toggleMusic() {
  if (isPlaying) {
    stopMusic();
  } else {
    startMusic();
  }
}

function startMusic() {
  if (config.music && config.music !== "none") {
    if (!audio) initAudioFile();
    audio.volume = volume;
    audio.play().catch(() => startSynthMusic());
    isPlaying = true;
  } else {
    startSynthMusic();
    isPlaying = true;
  }
  musicToggle.classList.add("playing");
  musicToggle.innerHTML = '<i class="fa-solid fa-pause"></i>';
  $("#musicEq").style.display = "flex";
}

function stopMusic() {
  if (audio) {
    audio.pause();
  }
  stopSynthMusic();
  isPlaying = false;
  musicToggle.classList.remove("playing");
  musicToggle.innerHTML = '<i class="fa-solid fa-music"></i>';
  $("#musicEq").style.display = "none";
}

function setVolume(v) {
  volume = v;
  if (audio) audio.volume = v;
  if (audioCtx) audioCtx.resume();
}
volumeSlider.addEventListener("input", (e) => setVolume(e.target.value / 100));

musicToggle.addEventListener("click", toggleMusic);
musicToggle.addEventListener("mouseenter", () => musicPanel.classList.add("open"));
musicToggle.addEventListener("mouseleave", () => musicPanel.classList.remove("open"));
musicPanel.addEventListener("mouseenter", () => musicPanel.classList.add("open"));
musicPanel.addEventListener("mouseleave", () => musicPanel.classList.remove("open"));

/* --- Synthesized ambient melody (fallback when no file) --- */
const chordFrequencies = [
  [261.63, 329.63, 392.0],
  [220.0, 261.63, 329.63],
  [174.61, 220.0, 261.63],
  [196.0, 246.94, 392.0],
];
const melodyNotes = [523.25, 659.25, 783.99, 659.25, 587.33, 783.99, 880.0, 783.99];

function initSynth() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

function playChord(progress) {
  const chord = chordFrequencies[Math.floor(progress % chordFrequencies.length)];
  const now = audioCtx.currentTime;

  chord.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.045 * volume, now + 0.8);
    gain.gain.linearRampToValueAtTime(0, now + 3.2);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 3.4);
  });

  const note = melodyNotes[Math.floor(progress) % melodyNotes.length];
  const osc2 = audioCtx.createOscillator();
  const gain2 = audioCtx.createGain();
  osc2.type = "triangle";
  osc2.frequency.value = note;
  gain2.gain.setValueAtTime(0, now);
  gain2.gain.linearRampToValueAtTime(0.06 * volume, now + 0.05);
  gain2.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
  osc2.connect(gain2);
  gain2.connect(audioCtx.destination);
  osc2.start(now);
  osc2.stop(now + 1.8);
}

function startSynthMusic() {
  initSynth();
  if (audioCtx.state === "suspended") audioCtx.resume();
  let progress = 0;
  playChord(progress);
  progress++;
  musicTimer = setInterval(() => {
    playChord(progress);
    progress++;
  }, 3200);
}

function stopSynthMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

/* ============================================================
   CONFETTI (canvas rain)
   ============================================================ */
const fxCanvas = $("#fxCanvas");
const fxCtx = fxCanvas.getContext("2d");
const FX_COLORS = ["#ff5e8a", "#a96bff", "#6aa9ff", "#ffd166", "#ff8fb3", "#4dffb8", "#ffffff"];
let fxParticles = [];
let fxRaf = null;

function resizeFx() {
  fxCanvas.width = window.innerWidth;
  fxCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeFx);

function makeConfettiPiece(originY = null) {
  return {
    type: "confetti",
    x: rand(0, fxCanvas.width),
    y: originY ?? rand(-fxCanvas.height * 0.4, -20),
    w: rand(6, 14),
    h: rand(8, 18),
    color: pick(FX_COLORS),
    rotation: rand(0, Math.PI * 2),
    rotSpeed: rand(-0.03, 0.03),
    vx: rand(-0.25, 0.25),
    vy: rand(0.2, 0.7),
    shape: Math.random() > 0.5 ? "rect" : "circle",
    opacity: rand(0.7, 1),
  };
}

function makeFireworkParticle(x, y) {
  const angle = rand(0, Math.PI * 2);
  const speed = rand(2, 8);
  return {
    type: "firework",
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 1,
    color: pick(FX_COLORS),
    size: rand(2, 4),
    gravity: 0.08,
  };
}

function makeHeartBurstParticle(x, y) {
  const angle = rand(0, Math.PI * 2);
  const speed = rand(2, 7);
  return {
    type: "heartFx",
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - 2,
    life: 1,
    size: rand(0.6, 1.4),
    color: pick(HEART_COLORS),
  };
}

function animateFx() {
  fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  fxParticles.forEach((p, i) => {
    p.x += p.vx;
    p.y += p.vy;

    if (p.type === "confetti") {
      p.rotation += p.rotSpeed;
      if (p.y > fxCanvas.height + 30) {
        fxParticles[i] = makeConfettiPiece();
      }
      fxCtx.save();
      fxCtx.globalAlpha = p.opacity;
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rotation);
      fxCtx.fillStyle = p.color;
      if (p.shape === "rect") fxCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      else {
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
    } else if (p.type === "firework" || p.type === "heartFx") {
      p.vy += p.gravity || 0;
      p.life -= 0.012;
      if (p.type === "heartFx") {
        // Draw a small heart
        fxCtx.save();
        fxCtx.globalAlpha = Math.max(p.life, 0);
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size * 6, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      } else {
        fxCtx.save();
        fxCtx.globalAlpha = Math.max(p.life, 0);
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      }
      if (p.life <= 0) fxParticles.splice(i, 1);
    }
  });
  if (fxParticles.length > 0) {
    fxRaf = requestAnimationFrame(animateFx);
  } else {
    fxRaf = null;
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  }
}

function ensureFxLoop() {
  if (!fxRaf && fxParticles.length > 0) animateFx();
}

function fireConfetti(count = 100) {
  resizeFx();
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      fxParticles.push(makeConfettiPiece());
      fxParticles[fxParticles.length - 1].y = rand(-40, -10);
    }, rand(0, 300));
  }
  ensureFxLoop();
}

function fireFireworks(count = 6) {
  resizeFx();
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const x = rand(fxCanvas.width * 0.15, fxCanvas.width * 0.85);
      const y = rand(fxCanvas.height * 0.15, fxCanvas.height * 0.5);
      for (let j = 0; j < 40; j++) {
        fxParticles.push(makeFireworkParticle(x, y));
      }
      ensureFxLoop();
    }, i * 250);
  }
}

function heartExplosion(x, y) {
  resizeFx();
  for (let i = 0; i < 50; i++) {
    fxParticles.push(makeHeartBurstParticle(x, y));
  }
  ensureFxLoop();
}

/* ============================================================
   SURPRISE BUTTON + MODAL
   ============================================================ */
const surpriseModal = $("#surpriseModal");
const modalMessage = $("#modalMessage");
const modalClose = $("#modalClose");

$("#surpriseBtn").addEventListener("click", () => {
  fireConfetti(80);
  fireFireworks(7);
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  heartExplosion(cx, cy);

  setTimeout(() => {
    $("#modalTitle").textContent = `Happy Friendship Day, ${config.friendName}! 🎉`;
    modalMessage.textContent = config.closingMessage;
    surpriseModal.classList.add("open");
  }, 600);
});

modalClose.addEventListener("click", () => surpriseModal.classList.remove("open"));
surpriseModal.addEventListener("click", (e) => {
  if (e.target === surpriseModal) surpriseModal.classList.remove("open");
});

/* ============================================================
   LIGHTBOX
   ============================================================ */
const lightbox = $("#lightbox");
const lightboxImg = lightbox.querySelector("img");
const lightboxCaption = $(".lightbox-caption");

function openLightbox(src, label) {
  lightboxImg.src = src;
  lightboxCaption.textContent = label;
  lightbox.classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeLightbox() {
  lightbox.classList.remove("open");
  document.body.style.overflow = "";
}
$(".lightbox-close").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeLightbox();
    surpriseModal.classList.remove("open");
  }
});

/* ============================================================
   SCROLL REVEAL
   ============================================================ */
function initScrollReveal() {
  const revealEls = $$(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => observer.observe(el));

  // Timeline items
  const tItems = $$(".timeline-item");
  const tObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          tObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  tItems.forEach((el) => tObs.observe(el));
}

/* ============================================================
   MOUSE TILT CARDS
   ============================================================ */
function initTilt() {
  const cards = $$(".tilt-card, .tilt-wrap .timeline-card");
  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      if (!config.options.animations) return;
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${px * 12}deg) rotateX(${py * -12}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

/* ============================================================
   SETTINGS PANEL
   ============================================================ */
const settingsPanel = $("#settingsPanel");
const settingsOverlay = $("#settingsOverlay");

function openSettings() {
  populateSettingsForm();
  settingsPanel.classList.add("open");
  settingsOverlay.classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeSettings() {
  settingsPanel.classList.remove("open");
  settingsOverlay.classList.remove("open");
  document.body.style.overflow = "";
}

$("#settingsBtn").addEventListener("click", openSettings);
$("#settingsClose").addEventListener("click", closeSettings);
settingsOverlay.addEventListener("click", closeSettings);

/* --- Populate the settings form from config --- */
function populateSettingsForm() {
  $("#setFriendName").value = config.friendName;
  $("#setSenderName").value = config.senderName;
  $("#setWelcomeTitle").value = config.welcomeTitle;
  $("#setMainMessage").value = config.mainMessage;
  $("#setLetter").value = config.letter;
  $("#setClosing").value = config.closingMessage;
  $("#setPrimary").value = config.theme.primary;
  $("#setSecondary").value = config.theme.secondary;
  $("#setAccent").value = config.theme.accent;
  $("#setHeadingFont").value = config.theme.headingFont;
  $("#setBodyFont").value = config.theme.bodyFont;
  $("#setAnimations").checked = config.options.animations;
  $("#setShowMusic").checked = config.options.showMusic;
  $("#setShowQuotes").checked = config.options.showQuotes;
  $("#setParticle").value = config.options.particleEffect;
  $("#musicFileName").textContent = config.music || "none";
  renderTimelineEditor();
  renderPhotoEditorList();
}

/* --- Timeline editor --- */
function renderTimelineEditor() {
  const wrap = $("#timelineEditor");
  wrap.innerHTML = "";
  config.timeline.forEach((entry, i) => {
    const row = document.createElement("div");
    row.className = "timeline-edit-row";
    row.innerHTML = `
      <label>Title</label>
      <input type="text" data-tl="title" data-idx="${i}" value="${escapeAttr(entry.title)}" />
      <label>Date</label>
      <input type="text" data-tl="date" data-idx="${i}" value="${escapeAttr(entry.date)}" />
      <label>Description</label>
      <input type="text" data-tl="description" data-idx="${i}" value="${escapeAttr(entry.description)}" />
      <button class="timeline-remove" data-idx="${i}"><i class="fa-solid fa-trash"></i> Remove</button>
    `;
    wrap.appendChild(row);
  });

  wrap.querySelectorAll("input[data-tl]").forEach((input) => {
    input.addEventListener("input", () => {
      const idx = +input.dataset.idx;
      const field = input.dataset.tl;
      config.timeline[idx][field] = input.value;
    });
  });
  wrap.querySelectorAll(".timeline-remove").forEach((btn) => {
    btn.addEventListener("click", () => {
      config.timeline.splice(+btn.dataset.idx, 1);
      renderTimelineEditor();
    });
  });
}

$("#addTimelineBtn").addEventListener("click", () => {
  config.timeline.push({ title: "New memory", date: "Someday", description: "Describe this memory..." });
  renderTimelineEditor();
});

/* --- Photo editor --- */
function photoLabel(src) {
  return /^(data|blob):/i.test(src) ? "Uploaded photo" : src.split("/").pop();
}

function renderPhotoEditorList() {
  const list = $("#photoEditorList");
  list.innerHTML = "";
  config.photos.forEach((src, i) => {
    const row = document.createElement("div");
    row.className = "photo-thumb-row";
    row.innerHTML = `
      <img src="${src}" alt="" />
      <span>${photoLabel(src)}</span>
      <button data-rm="${i}" aria-label="Remove photo"><i class="fa-solid fa-xmark"></i></button>
    `;
    list.appendChild(row);
  });
  list.querySelectorAll("button[data-rm]").forEach((btn) => {
    btn.addEventListener("click", () => {
      config.photos.splice(+btn.dataset.rm, 1);
      renderPhotoEditorList();
      renderGallery();
      saveConfig();
    });
  });
}

/* --- Photo upload (stored as persistent data URLs) --- */
$("#photoUpload").addEventListener("change", (e) => {
  const files = Array.from(e.target.files);
  if (!files.length) return;

  if (files.some((f) => f.size > 2.5 * 1024 * 1024)) {
    showToast("Large photos selected — they may be too big to save.", "error");
  }

  let pending = files.length;
  let added = 0;

  const finish = () => {
    renderGallery();
    renderPhotoEditorList();
    const saved = saveConfig();
    showToast(
      added > 0
        ? saved
          ? `Added ${added} photo${added !== 1 ? "s" : ""}! ✨`
          : "Photos shown now, but too large to save permanently."
        : "Could not read the selected photo(s).",
      saved && added > 0 ? "success" : "error"
    );
    e.target.value = "";
  };

  files.forEach((file) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      // Replace the first remaining default placeholder so the uploaded
      // photo appears in the gallery immediately
      const defaultIdx = config.photos.findIndex((src) => isDefaultPhoto(src));
      if (defaultIdx !== -1) config.photos[defaultIdx] = dataUrl;
      else config.photos.push(dataUrl);
      added++;
      if (--pending === 0) finish();
    };
    reader.onerror = () => {
      if (--pending === 0) finish();
    };
    reader.readAsDataURL(file);
  });
});

/* --- Music upload --- */
$("#musicUpload").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  config.music = url;
  $("#musicFileName").textContent = file.name;
  // Stop any current audio and re-init
  stopMusic();
  audio = null;
  e.target.value = "";
});

/* --- Save / preview --- */
function readSettingsForm() {
  config.friendName = $("#setFriendName").value.trim() || "Friend";
  config.senderName = $("#setSenderName").value.trim() || "Your Friend";
  config.welcomeTitle = $("#setWelcomeTitle").value.trim() || "Happy Friendship Day!";
  config.mainMessage = $("#setMainMessage").value.trim();
  config.letter = $("#setLetter").value;
  config.closingMessage = $("#setClosing").value.trim();
  config.theme.primary = $("#setPrimary").value;
  config.theme.secondary = $("#setSecondary").value;
  config.theme.accent = $("#setAccent").value;
  config.theme.headingFont = $("#setHeadingFont").value;
  config.theme.bodyFont = $("#setBodyFont").value;
  config.options.animations = $("#setAnimations").checked;
  config.options.showMusic = $("#setShowMusic").checked;
  config.options.showQuotes = $("#setShowQuotes").checked;
  config.options.particleEffect = $("#setParticle").value;
}

function applyTheme() {
  const root = document.documentElement;
  root.style.setProperty("--primary", config.theme.primary);
  root.style.setProperty("--secondary", config.theme.secondary);
  root.style.setProperty("--accent", config.theme.accent);
  root.style.setProperty("--font-heading", `"${config.theme.headingFont}", sans-serif`);
  root.style.setProperty("--font-body", `"${config.theme.bodyFont}", sans-serif`);
}

function applyOptions() {
  const mp = $("#musicPlayer");
  mp.style.display = config.options.showMusic ? "flex" : "none";
  // Re-render quotes visibility
  const qs = $("#quotes");
  qs.style.display = config.options.showQuotes ? "" : "none";
}

function saveSettings() {
  readSettingsForm();
  saveConfig();
  applyTheme();
  applyOptions();
  renderHero();
  renderTimeline();
  renderGallery();
  renderLetter();
  renderQuotes();
  // Restart particle system with new effect
  initParticles();
  closeSettings();
}

$("#saveSettingsBtn").addEventListener("click", saveSettings);

/* --- Reset --- */
$("#resetSettingsBtn").addEventListener("click", resetConfig);

/* ============================================================
   EXPORT / IMPORT
   ============================================================ */
$("#exportBtn").addEventListener("click", () => {
  const data = JSON.stringify(config, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "friendship-day-config.json";
  a.click();
  URL.revokeObjectURL(url);
});

$("#importBtn").addEventListener("click", () => $("#importFile").click());

$("#importFile").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const imported = JSON.parse(ev.target.result);
      config = deepMerge(JSON.parse(JSON.stringify(CONFIG)), imported);
      saveConfig();
      applyTheme();
      applyOptions();
      renderHero();
      renderTimeline();
      renderGallery();
      renderLetter();
      renderQuotes();
      initParticles();
      populateSettingsForm();
      alert("Settings imported successfully! 🎉");
    } catch (err) {
      alert("Invalid JSON file. Please try again.");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

/* ============================================================
   SHARE LINK (Firebase Firestore + Cloudinary)
   ------------------------------------------------------------
   Clicking "Generate Share Link":
     1. Uploads uploaded photos + music to Cloudinary (unsigned preset).
     2. Saves the ENTIRE config (names, messages, timeline, quotes,
        photos, music, theme, options) into a Firestore document with
        an auto-generated ID.
     3. Produces: https://yoursite.com/?id=DOCUMENT_ID
   ============================================================ */
const shareModal = $("#shareModal");
const shareLinkInput = $("#shareLinkInput");
const shareCloseBtn = $("#shareCloseBtn");
const copyShareBtn = $("#copyShareBtn");
const shareSettingsBtn = $("#shareSettingsBtn");
const sharePreparing = $("#sharePreparing");
const shareSuccess = $("#shareSuccess");
const shareError = $("#shareError");
const shareProgressFill = $("#shareProgressFill");
const shareProgressText = $("#shareProgressText");
const shareErrorText = $("#shareErrorText");
const shareRetryBtn = $("#shareRetryBtn");
const shareErrorCloseBtn = $("#shareErrorCloseBtn");
const deleteProjectBtn = $("#deleteProjectBtn");
const newShareBtn = $("#newShareBtn");

let shareLinkReady = false; // true once a final link is available to copy
let publishing = false; // guards against double-submits
let lastPublishedId = null; // Firestore doc id of the project we just published

/* --- Share modal states --- */
function shareSetState(state) {
  sharePreparing.hidden = state !== "preparing";
  shareSuccess.hidden = state !== "success";
  shareError.hidden = state !== "error";
  if (state === "preparing") {
    shareProgressFill.style.width = "4%";
    shareProgressText.textContent = "Preparing…";
  }
}

function setShareProgress(pct, text) {
  shareProgressFill.style.width = clamp(pct, 0, 100) + "%";
  if (text) shareProgressText.textContent = text;
}

function openShareModal() {
  if (shareModal.classList.contains("open")) return;
  shareModal.classList.add("open");
  document.body.style.overflow = "hidden";
  shareSetState("preparing");
  publishProject();
}

function closeShareModal() {
  shareModal.classList.remove("open");
  document.body.style.overflow = "";
}

function copyShareLink() {
  if (!shareLinkReady || !shareLinkInput.value) return;
  const done = () => {
    const original = copyShareBtn.innerHTML;
    copyShareBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
    setTimeout(() => (copyShareBtn.innerHTML = original), 2000);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(shareLinkInput.value).then(done).catch(() => {
      shareLinkInput.select();
      document.execCommand("copy");
      done();
    });
  } else {
    shareLinkInput.select();
    document.execCommand("copy");
    done();
  }
}

/* --- Publish the current config to Firestore + Cloudinary --- */
async function publishProject() {
  if (publishing) return;
  publishing = true;
  shareLinkReady = false;

  // Persist whatever is currently typed in the settings panel
  readSettingsForm();
  saveConfig();

  shareSetState("preparing");

  try {
    if (typeof isCloudinaryConfigured !== "function" || !isCloudinaryConfigured()) {
      throw new Error("CLOUDINARY_NOT_CONFIGURED");
    }
    if (typeof isFirebaseConfigured !== "function" || !isFirebaseConfigured()) {
      throw new Error("NOT_CONFIGURED");
    }
    initFirebase();

    // 1) Create a document reference with a unique auto-generated ID
    const docRef = createProjectRef();
    const docId = docRef.id;
    lastPublishedId = docId;

    // 2) Deep-copy config and replace uploaded media with Cloudinary URLs
    const shareCfg = JSON.parse(JSON.stringify(config));
    const photos = shareCfg.photos || [];

    const uploadablePhotoCount = photos.filter((s) => /^(data|blob):/i.test(String(s))).length;
    const musicIsUploaded = typeof shareCfg.music === "string" && /^(data|blob):/i.test(shareCfg.music);
    const fileTaskCount = uploadablePhotoCount + (musicIsUploaded ? 1 : 0);
    let completedFiles = 0;

    const tickFile = (label) => {
      completedFiles++;
      const pct = fileTaskCount ? 5 + Math.round((completedFiles / fileTaskCount) * 80) : 88;
      setShareProgress(pct, label || `Uploading files… (${completedFiles}/${fileTaskCount})`);
    };

    // 3) Upload photos to Cloudinary (data:/blob: only — local assets stay as-is)
    for (let i = 0; i < photos.length; i++) {
      const src = photos[i];
      if (typeof src === "string" && /^(data|blob):/i.test(src)) {
        shareCfg.photos[i] = await uploadMediaToCloudinary(src, "image");
        tickFile("Uploading photos…");
      }
    }

    // 4) Upload music to Cloudinary (data:/blob: only — local assets stay as-is)
    if (musicIsUploaded) {
      shareCfg.music = await uploadMediaToCloudinary(shareCfg.music, "auto");
      tickFile("Uploading music…");
    }

    setShareProgress(88, "Saving your project…");

    // 5) Save EVERYTHING to Firestore
    await saveProjectToFirestore(docRef, {
      config: shareCfg,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      version: 2,
    });

    // 6) Build the share link https://yoursite.com/?id=DOCUMENT_ID
    const url = new URL(window.location.href.split("?")[0], window.location.href);
    url.search = "?id=" + encodeURIComponent(docId);
    url.hash = "";
    shareLinkInput.value = url.toString();
    shareLinkReady = true;

    setShareProgress(100, "Done!");
    setTimeout(() => {
      publishing = false;
      shareSetState("success");
      setTimeout(() => shareLinkInput.select(), 150);
    }, 350);
  } catch (err) {
    console.warn("Publishing failed", err);
    publishing = false;
    shareLinkReady = false;
    shareErrorText.textContent = friendlyFirebaseError(err);
    shareSetState("error");
  }
}

/* --- Delete the last published project permanently --- */
async function deleteCurrentProject() {
  if (!lastPublishedId) return;
  if (!confirm("Delete this shared project permanently? Its share link will stop working.")) return;

  deleteProjectBtn.disabled = true;
  deleteProjectBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Deleting…';

  try {
    if (typeof isFirebaseConfigured !== "function" || !isFirebaseConfigured()) {
      throw new Error("NOT_CONFIGURED");
    }
    initFirebase();
    await deleteProjectFromFirestore(lastPublishedId);
    lastPublishedId = null;
    showToast("Project deleted. The share link no longer works.", "success");
    closeShareModal();
  } catch (err) {
    console.warn("Delete failed", err);
    showToast("Could not delete the project. Please try again.", "error");
    deleteProjectBtn.disabled = false;
    deleteProjectBtn.innerHTML = '<i class="fa-solid fa-trash"></i> Delete My Project';
  }
}

function friendlyFirebaseError(err) {
  if (typeof isFirebaseConfigured === "function" && !isFirebaseConfigured()) {
    return "Firebase isn't configured yet. Open firebase.js, paste your Firebase project credentials, then redeploy the site.";
  }
  if (typeof isCloudinaryConfigured === "function" && !isCloudinaryConfigured()) {
    return "Cloudinary isn't configured yet. Open cloudinary.js and add your cloud name and unsigned upload preset.";
  }
  const msg = err && err.message ? String(err.message) : "";
  const code = err && err.code ? String(err.code) : "";
  if (msg.includes("CLOUDINARY_UPLOAD_FAILED")) {
    return "Could not upload your media to Cloudinary. Check your upload preset and try again.";
  }
  if (msg.includes("CLOUDINARY_NOT_CONFIGURED")) {
    return "Cloudinary isn't configured yet. Add your cloud name and unsigned upload preset in cloudinary.js.";
  }
  if (code.includes("permission-denied")) {
    return "Permission denied. Update your Firestore security rules to allow reads and writes.";
  }
  if (code.includes("unavailable") || code.includes("network")) {
    return "Network error. Check your internet connection and try again.";
  }
  if (code.includes("not-found")) {
    return "This project no longer exists. It may have been deleted.";
  }
  return msg || "Something went wrong. Please try again.";
}

shareSettingsBtn.addEventListener("click", openShareModal);
copyShareBtn.addEventListener("click", copyShareLink);
shareCloseBtn.addEventListener("click", closeShareModal);
shareErrorCloseBtn.addEventListener("click", closeShareModal);
shareRetryBtn.addEventListener("click", () => {
  shareSetState("preparing");
  publishProject();
});
newShareBtn.addEventListener("click", () => {
  shareSetState("preparing");
  publishProject();
});
deleteProjectBtn.addEventListener("click", deleteCurrentProject);
shareModal.addEventListener("click", (e) => {
  if (e.target === shareModal) closeShareModal();
});

/* ============================================================
   ERROR SCREEN + SHARED DOCUMENT LOADING
   ============================================================ */
const errorScreen = $("#errorScreen");
const errorTitle = $("#errorTitle");
const errorMessage = $("#errorMessage");
const errorRetryBtn = $("#errorRetryBtn");
const errorHomeBtn = $("#errorHomeBtn");

function showErrorScreen(title, message) {
  errorTitle.textContent = title || "Something went wrong";
  errorMessage.textContent = message || "We couldn't load this surprise.";
  errorScreen.hidden = false;
}
function hideErrorScreen() {
  errorScreen.hidden = true;
}

errorRetryBtn.addEventListener("click", () => window.location.reload());
errorHomeBtn.addEventListener("click", () => {
  const url = new URL(window.location.href);
  url.searchParams.delete("id");
  url.searchParams.delete("data");
  window.location.href = url.toString();
});

/* Set the loader to a "fetching" state for Firebase ?id= links. */
function showLoaderMessage(text) {
  loader.style.display = "flex";
  loader.classList.remove("fade-out");
  if (text) loaderText.textContent = text;
  loaderFill.style.width = "15%";
}

async function loadSharedDocFromFirestore() {
  showLoaderMessage("Fetching your surprise…");
  try {
    if (typeof isFirebaseConfigured !== "function" || !isFirebaseConfigured()) {
      throw new Error("NOT_CONFIGURED");
    }
    initFirebase();
    const fetched = await getProjectFromFirestore(SHARED_DOC_ID);
    if (!fetched) throw new Error("NOT_FOUND");

    config = deepMerge(JSON.parse(JSON.stringify(CONFIG)), fetched);
    loaderFill.style.width = "100%";
    loaderText.textContent = "Surprise ready! 💛";
    initParticles(); // apply the shared particle effect
    setTimeout(hideLoader, 550);
  } catch (err) {
    console.warn("Failed to load shared project", err);
    loader.style.display = "none";

    let title = "Couldn't Load Surprise";
    let message = "The link may be broken or the project was deleted.";
    if (typeof isFirebaseConfigured === "function" && !isFirebaseConfigured()) {
      title = "Sharing Not Configured";
      message =
        "This site owner hasn't connected Firebase yet. They need to paste their Firebase credentials into firebase.js and redeploy.";
    } else if (err && err.message === "NOT_FOUND") {
      message = "This surprise no longer exists. It may have been deleted by the creator.";
    }
    showErrorScreen(title, message);
  }
}

/* ============================================================
   DOWNLOAD SITE (personalize.js)
   ------------------------------------------------------------
   Bakes your exact settings — including uploaded photos — into a
   small personalize.js file. Drop it next to index.html and deploy;
   every visitor then sees your content from a short URL on any device.
   ============================================================ */
const downloadSiteBtn = $("#downloadSiteBtn");

function downloadPersonalize() {
  // Deep-copy config and normalize anything that can't travel in a file
  const embed = JSON.parse(JSON.stringify(config));
  // Uploaded music (blob:) can't be embedded → fall back to synthesized melody
  if (typeof embed.music === "string" && /^blob:/i.test(embed.music)) {
    embed.music = "none";
  }

  const js =
    "/* ============================================================\n" +
    "   personalize.js — your baked-in Friendship Day settings\n" +
    "   Generated automatically. Do not edit by hand.\n" +
    "   ============================================================ */\n" +
    "window.EMBEDDED_CONFIG = " +
    JSON.stringify(embed) +
    ";\n";

  const blob = new Blob([js], { type: "text/javascript" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "personalize.js";
  a.click();
  URL.revokeObjectURL(url);
  showToast("personalize.js downloaded — put it next to index.html and deploy! 🚀");
}

if (downloadSiteBtn) downloadSiteBtn.addEventListener("click", downloadPersonalize);

/* ============================================================
   ESCAPE HELPERS
   ============================================================ */
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}
function escapeAttr(str) {
  return escapeHtml(str).replace(/"/g, "\x26quot;");
}

/* ============================================================
   START EXPERIENCE
   ============================================================ */
function startExperience() {
  applyTheme();
  applyOptions();
  renderHero();
  renderTimeline();
  renderGallery();
  renderLetter();
  renderQuotes();
  startTypewriter();
  startQuoteRotation();
  initScrollReveal();
  initTilt();

  // Reveal gift section eyebrow
  setTimeout(() => {
    $$(".gift-section .reveal").forEach((el) => el.classList.add("visible"));
  }, 300);
}

/* ============================================================
   BOOT
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  resizeStars();
  resizeParticles();
  resizeTrail();
  resizeFx();

  initStars();
  initParticles();
  initButterflies();

  animateStars();
  animateParticles();
  animateTrail();

  updateScrollProgress();

  // In shared-link mode, hide the personalization controls (settings gear)
  if (SHARED_MODE) {
    const sb = $("#settingsBtn");
    if (sb) sb.style.display = "none";
  }

  // Open a Firebase ?id=DOCUMENT_ID link → fetch + render that project.
  // Otherwise run the standard local loader (default / localStorage / embed).
  if (SHARED_DOC_ID) {
    loadSharedDocFromFirestore();
  } else {
    initLoader();
  }

  // Gear button spins when clicked (kept simple)
  $("#settingsBtn").addEventListener("click", () => {
    const icon = $("#settingsBtn i");
    icon.style.transition = "transform 0.6s ease";
    icon.style.transform = "rotate(180deg)";
    setTimeout(() => (icon.style.transform = ""), 600);
  });
});

