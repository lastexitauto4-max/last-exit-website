/* ==========================================================
   LAST EXIT — AUTO SPA
   1) EDIT THE CONFIG BELOW (contact, services, packages, prices)
   2) Drop your Flow videos into /videos with the same file names
      (run tools/prepare-videos.sh first so scrubbing is buttery)
   ========================================================== */
const CONFIG = {
  whatsapp: "94770000000",               // EDIT: country code + number, no + or spaces
  phoneDisplay: "+94 77 000 0000",       // EDIT
  address: "No. 00, Your Road,<br>Your City, Sri Lanka", // EDIT
  hours: "Mon – Sat · 8.00 AM – 6.00 PM<br>Sunday · by appointment", // EDIT
  instagram: "https://instagram.com/",   // EDIT
  currency: "LKR",

  services: [
    ["01", "Exterior Wash", "Snow foam pre-wash, two-bucket hand wash, wheels, tyres and door shuts."],
    ["02", "Paint Correction", "Single or multi-stage machine polish that removes swirls, haze and light scratches."],
    ["03", "Ceramic Coating", "Hard glass-like protection. Insane gloss, hydrophobic, easier washes for years."],
    ["04", "Interior Detail", "Vacuum, steam, shampoo extraction, leather clean and condition, odour removal."],
    ["05", "Engine Bay", "Safe degrease, detail and dressing so it looks as good as it runs."],
    ["06", "Headlight Restore", "Yellowed, foggy lenses sanded, polished and sealed back to crystal clear."],
  ],

  // EDIT prices — these are placeholders
  packages: [
    { name: "Quick Exit", tag: "Maintenance wash", price: "4,500", time: "≈ 1 HOUR",
      items: ["Snow foam + hand wash", "Wheels & tyres", "Interior vacuum", "Glass inside & out"] },
    { name: "Full Exit", tag: "Wash + interior + polish", price: "18,500", time: "≈ 5 HOURS", hot: true,
      items: ["Everything in Quick Exit", "One-stage machine polish", "Interior steam & shampoo", "Leather & plastics care", "6-month sealant"] },
    { name: "Last Exit", tag: "Correction + ceramic", price: "65,000", time: "1–2 DAYS",
      items: ["Everything in Full Exit", "Multi-stage paint correction", "Ceramic coating (paint, glass, wheels)", "Engine bay detail", "Aftercare kit"] },
  ],
};

/* ---------- helpers ---------- */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- fill content from config ---------- */
$("#serviceCards").innerHTML = CONFIG.services.map(([n, t, d]) =>
  `<article class="card reveal"><em>${n}</em><h3>${t}</h3><p>${d}</p><span class="bar"></span></article>`).join("");

$("#pkgs").innerHTML = CONFIG.packages.map(p => `
  <article class="pkg reveal ${p.hot ? "hot" : ""}">
    <h3>${p.name}</h3><p class="tag">${p.tag}</p>
    <div class="price"><small>${CONFIG.currency}</small>${p.price}</div>
    <div class="time">${p.time}</div>
    <ul>${p.items.map(i => `<li>${i}</li>`).join("")}</ul>
    <a href="#book" class="btn" data-pkg="${p.name}">Book ${p.name}</a>
  </article>`).join("");

$("#pkgSelect").innerHTML = CONFIG.packages.map(p => `<option>${p.name}</option>`).join("") +
  `<option>Ceramic coating only</option><option>Not sure — advise me</option>`;

$("#fAddress").innerHTML = CONFIG.address;
$("#fHours").innerHTML = CONFIG.hours;
$("#fPhone").textContent = CONFIG.phoneDisplay;
$("#fPhone").href = `https://wa.me/${CONFIG.whatsapp}`;
$("#fInsta").href = CONFIG.instagram;
$("#yr").textContent = new Date().getFullYear();

/* ==========================================================
   SCROLL-SCRUBBED VIDEO SCENES
   ========================================================== */
const scenes = $$(".scene").map((el, i) => {
  el.style.setProperty("--len", el.dataset.len || 4);
  const video = $("video", el);
  const beats = $$(".beat, .scroll-hint", el).map(b => ({
    el: b, a: parseFloat(b.dataset.in), b: parseFloat(b.dataset.out),
  }));
  return { el, i, video, beats, stage: $(".stage", el), src: el.dataset.src, label: el.dataset.label,
           after: $("video.wipe", el), srcAfter: el.dataset.srcAfter,
           dur: 0, cur: 0, p: 0, top: 0, h: 0 };
});

/* Load each video fully into memory (blob) so every frame is seekable.
   Falls back to a normal src when fetch isn't allowed (e.g. opened via file://). */
function loadInto(video, src, onProgress) {
  return new Promise(async resolve => {
    video.addEventListener("loadedmetadata", () => resolve(), { once: true });
    video.addEventListener("error", () => resolve(), { once: true });
    try {
      const res = await fetch(src);
      if (!res.ok || !res.body) throw 0;
      const total = +res.headers.get("content-length") || 0;
      const reader = res.body.getReader(); const chunks = []; let got = 0;
      for (;;) {
        const { done: end, value } = await reader.read();
        if (end) break;
        chunks.push(value); got += value.length;
        if (total) onProgress(got / total);
      }
      video.src = URL.createObjectURL(new Blob(chunks, { type: "video/mp4" }));
    } catch {
      video.src = src;
    }
    onProgress(1);
    video.load();
  });
}

// a scene may carry a second, frame-synced "after" video (data-src-after)
function loadVideo(s, onProgress) {
  const parts = [[s.video, s.src]];
  if (s.after && s.srcAfter) parts.push([s.after, s.srcAfter]);
  const got = parts.map(() => 0);
  return Promise.all(parts.map(([v, src], k) => loadInto(v, src, x => {
    got[k] = x; onProgress(got.reduce((a, b) => a + b, 0) / got.length);
  }))).then(() => { s.dur = s.video.duration || 0; });
}

const loaderBar = $("#loaderBar"), loaderPct = $("#loaderPct");
const prog = scenes.map(() => 0);
const showProgress = () => {
  // loader waits for the first scene only; the rest stream in behind it
  const need = prog.slice(0, 1);
  const v = need.reduce((a, b) => a + b, 0) / need.length;
  loaderBar.style.width = `${v * 100}%`; loaderPct.textContent = Math.round(v * 100);
};
document.body.classList.add("is-loading");
const firstTwo = scenes.slice(0, 1).map(s => loadVideo(s, v => { prog[s.i] = v; showProgress(); }));
const finishLoading = () => { $("#loader").classList.add("done"); document.body.classList.remove("is-loading"); };
Promise.all(firstTwo).then(() => {
  finishLoading();
  scenes.slice(1).reduce((chain, s) => chain.then(() => loadVideo(s, () => {})), Promise.resolve());
});
setTimeout(finishLoading, 8000); // never trap people behind the loader

// iOS needs a user gesture before it will paint frames from a paused video
addEventListener("touchstart", () => {
  scenes.forEach(s => [s.video, s.after].forEach(v => {
    if (!v) return; const p = v.play(); p && p.then(() => v.pause()).catch(() => {});
  }));
}, { once: true, passive: true });

/* progress rail */
const rail = $("#rail");
rail.innerHTML = scenes.map(s => `<button data-i="${s.i}"><span>${s.label}</span><i></i></button>`).join("");
const railBtns = $$("button", rail);
railBtns.forEach(b => b.addEventListener("click", () => {
  const s = scenes[+b.dataset.i];
  scrollTo({ top: s.top + 2, behavior: "smooth" });
}));

/* before/after wipe setup (any scene with data-wipe="start end") */
const WIPE_SKEW = 0.07;
scenes.forEach(s => {
  s.vEnd = parseFloat(s.el.dataset.videoEnd) || 1;
  if (!s.el.dataset.wipe) return;
  const [a, b] = s.el.dataset.wipe.split(/\s+/).map(Number);
  const w = s.wipe = { a, b, pos: 0, manual: null, dragging: false, pAtDrag: 0 };
  const knob = $(".wipe-handle b", s.el);
  const fromPointer = e => {
    const r = s.stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width + WIPE_SKEW * ((e.clientY - r.top) / r.height); // follow the slant
    return clamp(x / (1 + WIPE_SKEW));
  };
  knob.addEventListener("pointerdown", e => {
    w.dragging = true; knob.setPointerCapture(e.pointerId); w.manual = fromPointer(e); e.preventDefault();
  });
  knob.addEventListener("pointermove", e => { if (w.dragging) w.manual = fromPointer(e); });
  const stop = () => { w.dragging = false; w.pAtDrag = s.p; };
  knob.addEventListener("pointerup", stop);
  knob.addEventListener("pointercancel", stop);
});

function measure() {
  scenes.forEach(s => {
    s.top = s.el.offsetTop; s.h = Math.max(1, s.el.offsetHeight - innerHeight);
    if (s.wipe) s.stage.style.setProperty("--ang", `${Math.atan(WIPE_SKEW * innerWidth / innerHeight) * 180 / Math.PI}deg`);
  });
}
addEventListener("resize", measure);
addEventListener("load", measure);
measure();

/* ---------- main loop ---------- */
const nav = $("#nav");
let lastY = scrollY;

function frame() {
  const y = scrollY, vh = innerHeight;

  // nav: solid after hero, hide on scroll-down / show on scroll-up
  nav.classList.toggle("solid", y > 40);
  nav.classList.toggle("hide", y > vh && y > lastY + 2);
  if (y < lastY - 2) nav.classList.remove("hide");
  lastY = y;

  const lastScene = scenes[scenes.length - 1];
  rail.classList.toggle("off", y > lastScene.top + lastScene.h + vh * 0.5);

  for (const s of scenes) {
    const p = clamp((y - s.top) / s.h);
    s.p = p;
    const visible = y + vh > s.top && y < s.top + s.h + vh;
    railBtns[s.i].style.setProperty("--p", p);
    railBtns[s.i].classList.toggle("on", y >= s.top - vh / 2 && y < s.top + s.h + vh / 2);
    if (!visible) continue;

    // video time follows scroll with a little inertia
    if (s.dur) {
      const target = clamp(p / s.vEnd) * (s.dur - 0.04);
      s.cur += (target - s.cur) * (reduceMotion ? 1 : 0.14);
      if (!s.video.seeking && Math.abs(s.video.currentTime - s.cur) > 0.012) {
        s.video.currentTime = s.cur;
      }
      // keep the after video on exactly the same frame
      if (s.after && s.after.readyState && !s.after.seeking && Math.abs(s.after.currentTime - s.cur) > 0.012) {
        s.after.currentTime = s.cur;
      }
    }

    // before → after wipe (scroll-driven; the knob can be dragged)
    if (s.wipe) {
      const w = s.wipe;
      if (w.manual !== null && !w.dragging && Math.abs(p - w.pAtDrag) > 0.03) w.manual = null; // scroll takes over again
      const target = w.manual ?? smooth(w.a, w.b, p);
      w.pos += (target - w.pos) * (w.dragging ? 0.45 : reduceMotion ? 1 : 0.16);
      // knob + tags only while comparing
      const hv = smooth(w.a - 0.04, w.a, p) * (1 - smooth(w.b + 0.02, w.b + 0.08, p));
      s.stage.style.setProperty("--pos", w.pos.toFixed(4));
      s.stage.style.setProperty("--hv", w.dragging || w.manual !== null ? 1 : hv.toFixed(3));
    }

    // outgoing scene sinks back as the next one slides over it
    const out = s === lastScene ? 0 : smooth(0.9, 1, p);
    s.stage.style.transform = out ? `scale(${1 - out * 0.06})` : "";
    s.stage.style.filter = out ? `brightness(${1 - out * 0.6})` : "";

    // text beats
    for (const b of s.beats) {
      const f = 0.07;
      const fadeIn = b.a <= 0 ? 1 : smooth(b.a, b.a + f, p);
      const fadeOut = b.b > 1 ? 1 : 1 - smooth(b.b - f, b.b, p);
      const o = fadeIn * fadeOut;
      b.el.style.opacity = o.toFixed(3);
      b.el.style.pointerEvents = o > 0.5 ? "auto" : "none";
      const k = 1 - o;
      b.el.style.setProperty("--ty", `${k * 50}px`);
      b.el.style.setProperty("--tx", `${(p - (b.a + b.b) / 2) * -60}px`);
      if (b.el.classList.contains("beat--center")) b.el.style.transform = `translateY(calc(-50% + ${k * 30}px))`;
      else b.el.style.transform = `translateY(${k * 30}px)`;
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ==========================================================
   REVEALS, COUNTERS, CARD GLOW, FORM
   ========================================================== */
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  const n = $("[data-count]", e.target);
  if (n) countUp(n);
  io.unobserve(e.target);
}), { threshold: 0.2 });
$$(".reveal").forEach(el => io.observe(el));

function countUp(el) {
  const end = +el.dataset.count, t0 = performance.now(), d = 1600;
  const tick = t => {
    const k = clamp((t - t0) / d), e = 1 - Math.pow(1 - k, 4);
    el.textContent = Math.round(end * e).toLocaleString();
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

$$(".card").forEach(c => c.addEventListener("pointermove", e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", `${e.clientX - r.left}px`);
  c.style.setProperty("--my", `${e.clientY - r.top}px`);
}));

// "Book X" buttons preselect the package
$$("[data-pkg]").forEach(a => a.addEventListener("click", () => { $("#pkgSelect").value = a.dataset.pkg; }));

$("#bookForm").addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  const msg = [
    "Hi Last Exit! I'd like to book a detail.",
    `Name: ${d.name}`, `Phone: ${d.phone}`, `Vehicle: ${d.vehicle}`,
    `Package: ${d.pkg}`, `Date: ${d.date}`, d.notes ? `Notes: ${d.notes}` : "",
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
});
