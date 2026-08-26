/* ============================================================
   PREMIUM PORTFOLIO — Interactions & Animations
   ============================================================ */
(function () {
  "use strict";

  /* Flag JS as active so reveal animations only hide content when JS is confirmed running.
     If JS fails entirely, content stays fully visible (no blank page). */
  document.documentElement.classList.add("js");

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- PRELOADER ---------- */
  window.addEventListener("load", () => {
    setTimeout(() => $("#preloader")?.classList.add("hidden"), 1500);
  });
  /* Failsafe: never let the preloader get stuck, even if 'load' never fires. */
  setTimeout(() => $("#preloader")?.classList.add("hidden"), 3500);

  /* ---------- YEAR ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- CUSTOM CURSOR ---------- */
  const cursor = $("#cursor");
  const dot = $("#cursorDot");
  if (cursor && dot && window.matchMedia("(min-width:769px)").matches) {
    let mx = 0, my = 0, cx = 0, cy = 0;
    document.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
    });
    const loop = () => {
      cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18;
      cursor.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    $$("a,button,.chip,.prompt__copy,.gallery__item,input,textarea").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("grow"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("grow"));
    });
  }

  /* ---------- NAVBAR ---------- */
  const nav = $("#nav");
  const navToggle = $("#navToggle");
  const navLinks = $("#navLinks");
  navToggle?.addEventListener("click", () => {
    navToggle.classList.toggle("open");
    navLinks.classList.toggle("open");
  });
  $$(".nav__link").forEach((l) =>
    l.addEventListener("click", () => {
      navToggle?.classList.remove("open");
      navLinks?.classList.remove("open");
    })
  );
  const onScroll = () => {
    nav?.classList.toggle("scrolled", window.scrollY > 40);
    // progress bar
    const h = document.documentElement;
    const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    const sp = $("#scrollProgress");
    if (sp) sp.style.width = pct + "%";
    // back to top
    $("#toTop")?.classList.toggle("show", window.scrollY > 500);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* active link via IntersectionObserver */
  const sections = $$("section[id]");
  const linkMap = {};
  $$(".nav__link").forEach((l) => (linkMap[l.getAttribute("href")] = l));
  const secObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          Object.values(linkMap).forEach((l) => l?.classList.remove("active"));
          linkMap["#" + e.target.id]?.classList.add("active");
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => secObs.observe(s));

  /* ---------- REVEAL ON SCROLL ---------- */
  const revealEls = $$(".reveal, .reveal-line");
  const revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          revealObs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 0.08 + "s";
    revealObs.observe(el);
  });

  /* ---------- HERO TITLE STAGGER ---------- */
  setTimeout(() => {
    $$(".hero__title .reveal-line").forEach((l, i) => {
      setTimeout(() => l.classList.add("in"), i * 160);
    });
    $$(".hero__kicker, .hero__desc, .hero__actions, .hero__stats").forEach((el) =>
      el.classList.add("in")
    );
  }, 1700);

  /* ---------- COUNTERS ---------- */
  const counters = $$(".stat__num");
  const countObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = +el.dataset.count;
        const dur = 1600;
        const start = performance.now();
        const step = (t) => {
          const p = Math.min((t - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(eased * target);
          if (p < 1) requestAnimationFrame(step);
          else el.textContent = target + (target > 100 ? "+" : "");
        };
        requestAnimationFrame(step);
        countObs.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((c) => countObs.observe(c));

  /* ---------- SKILL BARS ---------- */
  const bars = $$(".skill__bar i");
  const barObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("go");
          barObs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  bars.forEach((b) => barObs.observe(b));

  /* ---------- PROMPT COPY ---------- */
  $$(".prompt__copy").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.previousElementSibling.textContent;
      navigator.clipboard?.writeText(code).then(() => {
        const t = btn.textContent;
        btn.textContent = "Copied ✓";
        setTimeout(() => (btn.textContent = t), 1600);
      });
    });
  });

  /* ---------- AI WEB DEMO (fetch Flask endpoints) ---------- */
  const out = $("#apiOut");
  $$("[data-fetch]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!out) return;
      out.textContent = "// loading...";
      const url = btn.dataset.fetch;
      try {
        let res;
        if (btn.dataset.msg) {
          res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: btn.dataset.msg }),
          });
        } else {
          res = await fetch(url);
        }
        const data = await res.json();
        out.textContent = JSON.stringify(data, null, 2);
      } catch (err) {
        out.textContent = "// Could not reach Flask endpoint. Is app.py running?\n" + err;
      }
    });
  });

  /* ---------- LIVE INDICATOR CHART ---------- */
  const canvas = $("#liveChart");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let series = [];

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = 260 * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }
    function draw() {
      const w = canvas.clientWidth, h = 260;
      ctx.clearRect(0, 0, w, h);
      if (!series.length) return;
      const min = Math.min(...series), max = Math.max(...series);
      const range = max - min || 1;
      const pad = 26;
      // grid
      ctx.strokeStyle = "#1c2a22";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = pad + ((h - pad * 2) / 4) * i;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      // area + line
      const pts = series.map((v, i) => {
        const x = (w / (series.length - 1)) * i;
        const y = pad + (h - pad * 2) * (1 - (v - min) / range);
        return [x, y];
      });
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "rgba(0,255,157,0.35)");
      grad.addColorStop(1, "rgba(0,255,157,0)");
      ctx.beginPath();
      ctx.moveTo(pts[0][0], h);
      pts.forEach((p, i) => (i === 0 ? ctx.lineTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.lineTo(pts[pts.length - 1][0], h);
      ctx.closePath();
      ctx.fillStyle = grad; ctx.fill();
      // line
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.strokeStyle = "#00ff9d";
      ctx.lineWidth = 2.2;
      ctx.shadowColor = "rgba(0,255,157,0.6)";
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
      // last point
      const last = pts[pts.length - 1];
      ctx.beginPath(); ctx.arc(last[0], last[1], 5, 0, Math.PI * 2);
      ctx.fillStyle = "#00ff9d"; ctx.fill();
    }
    async function loadChart() {
      try {
        const r = await fetch("/api/indicator");
        const d = await r.json();
        series = d.series;
        const rsi = $("#rsiVal");
        if (rsi) rsi.textContent = d.rsi;
        draw();
      } catch { /* silent */ }
    }
    window.addEventListener("resize", resize);
    $("#refreshChart")?.addEventListener("click", loadChart);
    setTimeout(() => { resize(); loadChart(); }, 600);
    // refresh every 6s
    setInterval(loadChart, 6000);
  }

  /* ---------- AI CHAT ---------- */
  const chatForm = $("#chatForm");
  const chatInput = $("#chatInput");
  const chatWindow = $("#chatWindow");
  function addMsg(text, who) {
    const wrap = document.createElement("div");
    wrap.className = "chat__msg chat__msg--" + who;
    const avatar = who === "bot" ? "AI" : "ME";
    wrap.innerHTML = `<span class="chat__avatar">${avatar}</span><p></p>`;
    wrap.querySelector("p").textContent = text;
    chatWindow.appendChild(wrap);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }
  async function sendChat(message) {
    if (!message.trim()) return;
    addMsg(message, "user");
    chatInput.value = "";
    // typing
    const typing = document.createElement("div");
    typing.className = "chat__msg chat__msg--bot chat__typing";
    typing.innerHTML = `<span class="chat__avatar">AI</span><p></p>`;
    chatWindow.appendChild(typing);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const d = await r.json();
      typing.remove();
      addMsg(d.reply || "Hmm, I didn't catch that.", "bot");
    } catch {
      typing.remove();
      addMsg("(Demo backend offline — start app.py to chat.)", "bot");
    }
  }
  chatForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    sendChat(chatInput.value);
  });
  $$(".chip").forEach((c) =>
    c.addEventListener("click", () => sendChat(c.dataset.q))
  );

  /* ---------- CONTACT FORM (demo) ---------- */
  const contactForm = $("#contactForm");
  const contactNote = $("#contactNote");
  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    contactNote.textContent = "✓ Thanks! This is a demo — your message wasn't sent, but it would reach me in production.";
    contactForm.reset();
    setTimeout(() => (contactNote.textContent = ""), 6000);
  });

  /* ---------- BACK TO TOP ---------- */
  $("#toTop")?.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  );

  /* ---------- TILT ON CARDS ---------- */
  $$(".card, .prompt").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `translateY(-6px) perspective(700px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
    });
    card.addEventListener("mouseleave", () => (card.style.transform = ""));
  });

  /* ---------- GALLERY MARQUEE + LIGHTBOX (images + video) ---------- */
  const gTrack = $("#gTrack");
  const lightbox = $("#lightbox");
  const lbContent = $("#lbContent");
  const origImageCards = gTrack ? [...gTrack.querySelectorAll(".gcard[data-img]")] : [];
  const imgUrls = origImageCards.map((c) => c.dataset.img);
  let lbIndex = 0;

  // Duplicate the cards once for a seamless infinite scroll loop
  if (gTrack && gTrack.children.length) {
    gTrack.innerHTML += gTrack.innerHTML;
    gTrack.style.animationDuration =
      (origImageCards.length > 0 ? origImageCards.length * 12 : 60) + "s";
  }

  function showNav(on) {
    const show = on && imgUrls.length > 1 ? "" : "none";
    const p = $("#lbPrev"), n = $("#lbNext");
    if (p) p.style.display = show;
    if (n) n.style.display = show;
  }
  function renderImage(i) {
    lbIndex = (i + imgUrls.length) % imgUrls.length;
    lbContent.innerHTML = `<img src="${imgUrls[lbIndex]}" alt="Gallery image" />`;
    showNav(true);
  }
  function openVideo(src) {
    showNav(false);
    if (!src) {
      lbContent.innerHTML =
        `<div class="lb-empty"><h3>Add your video</h3>` +
        `<p>Set <code>data-video</code> to a YouTube link, or a local file like ` +
        `<code>videos/showreel.mp4</code>.</p></div>`;
      return;
    }
    const yt = src.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
    const vm = src.match(/vimeo\.com\/(\d+)/);
    if (yt) {
      lbContent.innerHTML = `<iframe src="https://www.youtube.com/embed/${yt[1]}?rel=0&autoplay=1" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
    } else if (vm) {
      lbContent.innerHTML = `<iframe src="https://player.vimeo.com/video/${vm[1]}?autoplay=1" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
    } else {
      lbContent.innerHTML = `<video src="${src}" controls autoplay playsinline></video>`;
    }
  }
  function closeLightbox() {
    lightbox.classList.remove("open");
    setTimeout(() => (lbContent.innerHTML = ""), 300);
  }

  // Event delegation — works for originals AND the cloned cards
  gTrack?.addEventListener("click", (e) => {
    const card = e.target.closest(".gcard");
    if (!card || !lightbox) return;
    lightbox.classList.add("open");
    if (card.dataset.video !== undefined && card.dataset.video !== "") {
      openVideo(card.dataset.video);
    } else if (card.dataset.img) {
      renderImage(imgUrls.indexOf(card.dataset.img));
    }
  });
  $("#lbClose")?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  $("#lbPrev")?.addEventListener("click", (e) => { e.stopPropagation(); renderImage(lbIndex - 1); });
  $("#lbNext")?.addEventListener("click", (e) => { e.stopPropagation(); renderImage(lbIndex + 1); });
  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") renderImage(lbIndex - 1);
    if (e.key === "ArrowRight") renderImage(lbIndex + 1);
  });
})();

/* ---------- LIVE HERO PARTICLES ---------- */
(function () {
  const canvas = document.getElementById("liveCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w, h, pts = [], mouse = { x: -999, y: -999 };
  function resize() {
    const r = canvas.getBoundingClientRect();
    w = canvas.width = r.width; h = canvas.height = r.height;
    const n = Math.min(70, Math.floor((w * h) / 14000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
    }));
  }
  canvas.parentElement.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = "#00ff9d"; ctx.fill();
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.hypot(dx, dy);
        if (d < 120) {
          ctx.strokeStyle = "rgba(0,255,157," + ((1 - d / 120) * 0.16) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
        }
      }
      const mdx = pts[i].x - mouse.x, mdy = pts[i].y - mouse.y, md = Math.hypot(mdx, mdy);
      if (md < 170) {
        ctx.strokeStyle = "rgba(0,255,157," + ((1 - md / 170) * 0.45) + ")";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  }
  resize();
  if (!reduce) draw();
  addEventListener("resize", resize);
})();

/* ============================================================
   PREMIUM ADDITIONS — Dot-Nav · Magnetic · 3D Tilt · Marquee
   ============================================================ */
(function () {
  "use strict";
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- DOT NAV (navigation, always on) ---------- */
  const dotWrap = $("#dotNav");
  if (dotWrap) {
    const items = [
      ["hero","Home"],["profile","About"],["services","Services"],
      ["experience","Journey"],["poster","Posters"],["gallery","Work"],
      ["wall","Wall"],["suite","AI Suite"],["aiweb","AI Web"],["trading","Trading"],
      ["pricing","Pricing"],["testimonials","Reviews"],["blog","Blog"],
      ["chat","AI Chat"],["location","Location"],["contact","Contact"]
    ];
    const dots = [];
    items.forEach(function (pair) {
      var id = pair[0], label = pair[1];
      var sec = document.getElementById(id);
      if (!sec) return;
      var a = document.createElement("a");
      a.className = "dotnav__dot";
      a.href = "#" + id;
      a.setAttribute("data-label", label);
      a.setAttribute("aria-label", label);
      a.addEventListener("click", function (e) { e.preventDefault(); sec.scrollIntoView({ behavior: "smooth", block: "start" }); });
      dotWrap.appendChild(a);
      dots.push({ id: id, el: a });
    });
    var dotObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) dots.forEach(function (d) { d.el.classList.toggle("is-active", d.id === e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    dots.forEach(function (d) { var s = document.getElementById(d.id); if (s) dotObs.observe(s); });
  }

  if (reduce) return; /* skip decorative motion when user prefers reduced motion */

  /* ---------- MAGNETIC BUTTONS ---------- */
  $$(".magnetic").forEach(function (el) {
    el.addEventListener("mousemove", function (e) {
      var r = el.getBoundingClientRect();
      var x = e.clientX - r.left - r.width / 2;
      var y = e.clientY - r.top - r.height / 2;
      el.style.transform = "translate(" + (x * 0.25) + "px," + (y * 0.35) + "px)";
    });
    el.addEventListener("mouseleave", function () { el.style.transform = ""; });
  });

  /* ---------- 3D TILT ---------- */
  $$(".tilt").forEach(function (el) {
    el.addEventListener("mousemove", function (e) {
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      el.style.transform = "perspective(800px) rotateX(" + ((0.5 - py) * 7).toFixed(2) + "deg) rotateY(" + ((px - 0.5) * 7).toFixed(2) + "deg)";
    });
    el.addEventListener("mouseleave", function () { el.style.transform = ""; });
  });

  /* ---------- TESTIMONIAL MARQUEE (seamless loop) ---------- */
  $$(".js-dup").forEach(function (track) { if (track.children.length) track.innerHTML += track.innerHTML; });
})();

/* ============================================================
   VELARIS — WebGL animated simplex-noise gradient background
   (ported from the React/Velaris component to vanilla JS)
   ============================================================ */
(function () {
  "use strict";
  const canvas = document.getElementById("velaris");
  if (!canvas) return;
  const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
  if (!gl) { canvas.style.display = "none"; return; } /* WebGL unavailable — veil still darkens */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* color setting (green palette to match the theme) */
  const COLORS = ["#86efac", "#4ade80", "#059669", "#000000"];
  const BG = "#000000";
  const SPEED = 2.0;
  const GRAIN = 0.3;

  const VERT = `
attribute vec2 position;
varying vec2 vUv;
void main(){ vUv = position * 0.5 + 0.5; gl_Position = vec4(position, 0.0, 1.0); }`;

  const FRAG = `
precision highp float;
varying vec2 vUv;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_grain;
uniform vec3 u_colors[4];
uniform vec3 u_bg;
vec3 permute(vec3 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
float snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.0);
  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m; m = m*m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
void main(){
  vec2 uv = vUv;
  float ratio = u_resolution.x / u_resolution.y;
  vec2 p = uv - 0.5; p.x *= ratio;
  float t = u_time * 0.1;
  float n1 = snoise(p * 0.4 + vec2(t * 0.2, -t * 0.3));
  float n2 = snoise(p * 0.55 + vec2(-t * 0.15, t * 0.25) + n1 * 0.25);
  float n3 = snoise(p * 0.75 + vec2(t * 0.1, -t * 0.2) + n2 * 0.2);
  vec3 col = u_bg;
  float dist = length(p) * 1.5;
  float vignette = 1.0 - smoothstep(0.3, 1.2, dist);
  col = mix(col, u_colors[0], smoothstep(-0.2, 0.5, n1) * 0.85);
  col = mix(col, u_colors[1], smoothstep(-0.1, 0.6, n2) * 0.7);
  col = mix(col, u_colors[2], smoothstep(-0.3, 0.4, n3) * 0.6);
  col = mix(col, u_colors[3], smoothstep(0.0, 0.7, n1 * n2) * 0.5);
  float glow = smoothstep(0.8, 0.0, dist) * 0.3;
  col += u_colors[1] * glow;
  col = mix(col * 0.2, col, vignette);
  float grain = fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453 + u_time);
  col += (grain - 0.5) * u_grain * 0.1;
  gl_FragColor = vec4(col, 1.0);
}`;

  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const posLoc = gl.getAttribLocation(prog, "position");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, "u_resolution");
  const uTime = gl.getUniformLocation(prog, "u_time");
  const uGrain = gl.getUniformLocation(prog, "u_grain");
  const uColors = gl.getUniformLocation(prog, "u_colors");
  const uBg = gl.getUniformLocation(prog, "u_bg");

  function hexToRgb(hex) {
    const h = hex.replace("#", "");
    return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
  }
  const flat = new Float32Array(12);
  COLORS.slice(0, 4).forEach(function (hex, i) {
    const c = hexToRgb(hex);
    flat[i * 3] = c[0]; flat[i * 3 + 1] = c[1]; flat[i * 3 + 2] = c[2];
  });
  const bgRgb = hexToRgb(BG);

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    canvas.width = w; canvas.height = h;
    gl.viewport(0, 0, w, h);
  }
  resize();
  window.addEventListener("resize", resize);

  function render(t) {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, t * 0.001 * SPEED);
    gl.uniform1f(uGrain, GRAIN);
    gl.uniform3f(uBg, bgRgb[0], bgRgb[1], bgRgb[2]);
    gl.uniform3fv(uColors, flat);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!reduce) requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
})();
