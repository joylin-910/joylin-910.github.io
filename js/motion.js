// Movement, on every page. The looks and timings are in css/motion.css; this file only says when.
(() => {
  const root = document.documentElement, home = document.body.dataset.page === "home";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ---- Smooth scrolling with a mouse or trackpad (Lenis). It still moves the real page, so sticky parts, Ctrl+F and the scroll bar work as usual. Phones already scroll smoothly by themselves ----
  // lerp: how much of the remaining way is covered in each frame. Lower is softer, higher follows the hand more closely.
  if (window.Lenis && mouse && !calm) new Lenis({
    autoRaf: true, lerp: 0.11, anchors: true,
    prevent: (n) => n.matches?.("dialog") || (n.scrollHeight > n.clientHeight + 1 && n !== document.body && n !== document.documentElement && /auto|scroll/.test(getComputedStyle(n).overflowY)), // whatever scrolls by itself: the laptop, the phone, the long page on Roadshow
  });

  // ---- Each star is drawn towards the mouse from where it hangs, so with the mouse in the middle they lean in from both sides ----
  // The large one is nearer and moves more. Not on touch screens.
  // They follow a point that the mouse pulls along on a 70px leash, so small movements of the hand do nothing.
  const about = document.body.dataset.page === "about";
  if ((home || about) && mouse && !calm) {
    const stars = (home ? [[".cut-star.at-left", 11], [".cut-star.at-right", 18]] : [[".me h1", 8]]).map(([s, far]) => ({ el: document.querySelector(s), far, x: 0, y: 0 })); // on About, "I'm Joy!" does the same, only a little
    let mx = null, my, last = 0, on = false;
    const follow = (now) => {
      const k = 1 - Math.exp(-Math.min(now - last, 50) / 80); last = now; // the same speed on every screen
      on = false;
      stars.forEach((s) => {
        s.x += (s.tx - s.x) * k; s.y += (s.ty - s.y) * k;
        if (Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) > .05) on = true;
        s.el.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`;
      });
      if (on) requestAnimationFrame(follow);
    };
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || scrollY > innerHeight) return;
      if (mx === null) { mx = e.clientX; my = e.clientY; return; }
      const dx = e.clientX - mx, dy = e.clientY - my, d = Math.hypot(dx, dy), pull = d - 70;
      if (pull <= 0) return;
      mx += dx / d * pull; my += dy / d * pull;
      stars.forEach((s) => {
        const b = s.el.getBoundingClientRect(), w = Math.max(innerWidth, 1000);
        s.tx = (mx - (b.left + b.width / 2 - s.x)) / w * s.far;
        s.ty = (my - (b.top + b.height / 2 - s.y)) / w * s.far;
      });
      if (!on) { on = true; last = performance.now(); requestAnimationFrame(follow); }
    }, { passive: true });
  }

  // ---- Home and About, the white part at the top: a soft glow follows the mouse. It thins out on the way down to the first folder and is gone before it gets there ----
  if ((home || about) && mouse && !calm) {
    const size = home ? 1 : .78; // About: a smaller glow
    const room = document.querySelector(home ? ".hero" : "main"), last = document.querySelector(home ? ".hero" : ".belief"), glow = document.createElement("i");
    glow.className = "glow"; glow.setAttribute("aria-hidden", "true"); room.prepend(glow);
    // Each star has its own light, at the place of the mouse: there the star gets a little paler and grainy, the rest stays as it is.
    const lamps = [...room.querySelectorAll(".cut-star")].map((svg, i) => {
      const path = svg.querySelector("path"), here = `gradientUnits="userSpaceOnUse"`; path.id = `star${i}`;
      svg.insertAdjacentHTML("afterbegin", `<defs>
        <radialGradient id="lamp${i}" ${here}><stop offset="0" stop-color="#cce5f7"/><stop offset=".45" stop-color="#cce5f7"/><stop offset="1" stop-color="#cce5f7"/></radialGradient>
        <radialGradient id="spot${i}" ${here}><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <mask id="near${i}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120"><rect x="-10" y="-10" width="120" height="120" fill="url(#spot${i})"/></mask>
        <pattern id="grain${i}" patternUnits="userSpaceOnUse"><image href="images/icon/grain.png"/></pattern></defs>`);
      svg.style.fill = `url(#lamp${i})`;
      path.insertAdjacentHTML("afterend", `<g mask="url(#near${i})" opacity="0"><use href="#star${i}" style="fill:url(#grain${i})"/></g>`);
      return { svg, lights: svg.querySelectorAll("radialGradient"), stops: svg.querySelectorAll(`#lamp${i} stop`), grain: svg.querySelector("g"), tile: svg.querySelector("pattern"), turn: -parseFloat(getComputedStyle(svg).rotate) * Math.PI / 180 };
    });
    const paler = (t) => `rgb(${[204, 229, 247].map((c) => Math.round(c + (255 - c) * t)).join(" ")})`;
    const shine = () => lamps.forEach(({ svg, lights, stops, grain, tile, turn }) => {
      const b = svg.getBoundingClientRect(), k = 100 / svg.clientWidth;
      const dx = (sx - b.left - b.width / 2) * k, dy = (sy - b.top - b.height / 2) * k;
      lights.forEach((l) => { l.setAttribute("cx", 50 + dx * Math.cos(turn) - dy * Math.sin(turn)); l.setAttribute("cy", 50 + dx * Math.sin(turn) + dy * Math.cos(turn)); l.setAttribute("r", 260 * k); });
      stops[0].setAttribute("stop-color", paler(.58 * spark)); stops[1].setAttribute("stop-color", paler(.26 * spark));
      grain.setAttribute("opacity", (.2 * spark).toFixed(3));
      [tile, tile.firstChild].forEach((t) => { t.setAttribute("width", 128 * k); t.setAttribute("height", 128 * k); });
    });
    let mx = 0, my = 0, inside = false, x = 0, y = 0, light = 0, sx = 0, sy = 0, spark = 0, before = 0, on = false; // sx, sy, spark: the light on the stars, much quicker than the glow
    const step = (now) => {
      const dt = Math.min(now - before, 50), box = room.getBoundingClientRect(), end = last.getBoundingClientRect().bottom; before = now;
      const goal = inside ? Math.min(1, Math.max(0, (end - 90 - my) / 200)) * Math.min(1, Math.max(0, (my - 60) / 40)) : 0;
      const tx = mx - box.left, ty = my - box.top, ease = (ms) => 1 - Math.exp(-dt / ms);
      if (light < .01 && goal > 0) { x = tx; y = ty; sx = mx; sy = my; } // it lights up where the mouse is, it does not fly in
      x += (tx - x) * ease(110); y += (ty - y) * ease(110); light += (goal - light) * ease(goal > light ? 260 : 380);
      sx += (mx - sx) * ease(35); sy += (my - sy) * ease(35); spark += (goal - spark) * ease(goal > spark ? 70 : 160);
      on = Math.abs(tx - x) + Math.abs(ty - y) > .3 && light > .01 || Math.abs(goal - light) > .004;
      glow.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${size})`; glow.style.opacity = on || goal ? light.toFixed(3) : 0; shine();
      if (on) requestAnimationFrame(step);
    };
    const wake = () => { if (!on) { on = true; before = performance.now(); requestAnimationFrame(step); } };
    const near = () => light > 0 || last.getBoundingClientRect().bottom > 0;
    addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; mx = e.clientX; my = e.clientY; inside = true; if (near()) wake(); }, { passive: true });
    addEventListener("scroll", () => { if (inside && near()) wake(); }, { passive: true });
    root.addEventListener("mouseleave", () => { inside = false; wake(); });
  }

  if (!root.classList.contains("moves")) return;

  // When the page slides in from below (css/motion.css), everything on it waits until it is nearly there. js/moves.js knows whether it does.
  const turned = (window.pageTurn || Promise.resolve(false)).then((slides) => slides && new Promise((r) => setTimeout(r, 90)));

  const top = document.querySelector(".hero, .case-head, .page-head");
  if (top) {
  // ---- Stars: a dot appears and its points grow out while it is still getting bigger, one side a touch earlier ----
  const spring = (t) => t <= 0 ? 0 : 1 - Math.exp(-6 * t) * (Math.cos(9 * t) + .67 * Math.sin(9 * t)); // goes a little too far, then settles
  const morph = (svg, wait, turn) => {
    const path = svg.querySelector("path"), star = path.getAttribute("d"), n = star.match(/[\d.]+/g).map(Number), pts = [], step = 8, r = 25;
    const tips = n.length / 2, at = (i) => [n[(i % tips) * 2] - 50, n[(i % tips) * 2 + 1] - 50];
    for (let i = 0; i < tips; i++) {
      const [ax, ay] = at(i), [bx, by] = at(i + 1), a = Math.atan2(ay, ax);
      let turnBy = Math.atan2(by, bx) - a; if (turnBy < 0) turnBy += 2 * Math.PI;
      for (let k = 0; k < step; k++) { const f = k / step, w = a + turnBy * f; pts.push([Math.cos(w) * r, Math.sin(w) * r, ax + (bx - ax) * f, ay + (by - ay) * f, (1 - Math.cos((i + f) / tips * 2 * Math.PI)) / 2]); }
    }
    path.setAttribute("d", "");
    const t0 = performance.now() + wait;
    const draw = (now) => {
      const t = (now - t0) / 1000;
      if (t > 1.7) { path.setAttribute("d", star); path.removeAttribute("transform"); return; }
      if (t > 0) {
        const size = 1 - Math.pow(1 - Math.min(t / .24, 1), 3);
        path.setAttribute("d", "M" + pts.map(([cx, cy, sx, sy, order]) => { const m = spring(t - .03 - order * .05); return `${(50 + (cx + (sx - cx) * m) * size).toFixed(2)} ${(50 + (cy + (sy - cy) * m) * size).toFixed(2)}`; }).join("L") + "Z");
        path.setAttribute("transform", `rotate(${(turn * (1 - spring(t - .03))).toFixed(2)} 50 50)`);
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  };

  // ---- Opening: every word waits behind an edge; words on the same line rise together ----
  const h1 = top.querySelector("h1"), before = h1.innerHTML;
  const cut = (node) => [...node.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const bits = document.createDocumentFragment();
      n.data.split(/(\s+)/).forEach((t) => {
        if (!t.trim()) return bits.append(t);
        const w = document.createElement("span"), s = document.createElement("span"); w.className = "word"; s.textContent = t; w.append(s); bits.append(w);
      });
      n.replaceWith(bits);
    } else if (n.nodeName !== "svg" && n.nodeType === 1) cut(n);
  });
  const open = () => {
    cut(h1);
    let line = -1, y = -1e9;
    h1.querySelectorAll(".word").forEach((w) => { const t = w.getBoundingClientRect().bottom; if (t > y + 12) { line++; y = t; } w.style.setProperty("--line", line); });
    root.classList.add("cut"); h1.offsetWidth; // the words must be seen waiting before they move
    requestAnimationFrame(() => root.classList.add("play"));
    if (home) { morph(document.querySelector(".cut-star.at-left"), 250, -50); morph(document.querySelector(".cut-star.at-right"), 380, 60); }
    // afterwards the heading is plain text again, so it wraps freely when the window changes
    setTimeout(() => { root.classList.remove("moves", "play", "cut"); h1.innerHTML = before; }, 2700);
  };
  Promise.all([turned, document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]) : 0]).then(open);

  } else root.classList.remove("moves"); 

  // ---- Scrolling: each part waits just below the edge of the screen and arrives once ----
  const FIRST = 380; // FIRST: how long a tab is on its way before anything under it may come, however fast the page is scrolled
  const LAYERS = "[data-tab], .layer:has(.ear)";
  // Everything stands in one line: a part never starts before the one above it, also when they come into sight at different moments. After a big jump the line is at most half a second long.
  let turn = 0;
  const arrive = (el) => {
    const now = performance.now(), start = Math.min(Math.max(now, turn), now + 500), d = Math.round(start - now);
    turn = start + (el.matches(".folder") ? 80 : 120);
    el.style.setProperty("--d", `${d}ms`);
    el.classList.add("go"); el.offsetWidth; el.classList.remove("wait");
    setTimeout(() => { el.classList.remove("go"); el.style.removeProperty("--d"); }, 1500 + d);
  };
  const gates = new Map(); // layer -> { open, queue }
  const come = (els) => els.filter((el) => el.getBoundingClientRect().bottom < 0 ? el.classList.remove("wait") : true).forEach(arrive); // already passed: just be there
  // the 99999px: whatever is already above the screen counts as seen, so nothing is skipped by a very fast scroll
  const watch = (margin) => new IntersectionObserver((list, seen) => {
    const free = [];
    list.forEach((e) => {
      if (!e.isIntersecting && e.boundingClientRect.bottom >= 0) return;
      seen.unobserve(e.target);
      const gate = gates.get(e.target.closest(LAYERS));
      if (!gate || gate.open) free.push(e.target); else { gate.queue.push(e.target); grow(e.target.closest(LAYERS)); }
    });
    come(free);
  }, { rootMargin: `99999px 0px -${margin}% 0px` });
  const early = watch(3), late = watch(9), seen = { observe: (el) => (el.matches(".folder") ? early : late).observe(el) };
  let rest = home ? document.querySelector("[data-tab]") : null; // on Home the first tab holds still during the opening
  const grow = (el) => {
    if (el === rest || !el.classList.contains("wait")) return;
    tabs.unobserve(el);
    const passed = el.getBoundingClientRect().top < 0, gate = gates.get(el); // the tab is above the screen: nobody can see it come, so nothing waits for it
    if (!passed) { el.classList.add("go"); el.offsetWidth; setTimeout(() => el.classList.remove("go"), 1200); }
    el.classList.remove("wait");
    if (el.matches(".site-footer")) { gate.queue = [...el.querySelectorAll(".bit")]; } // the page ends here, so these come with their tab
    setTimeout(() => { gate.open = true; come(gate.queue); }, passed ? 0 : FIRST);
  };
  const tabs = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.top < 0) grow(e.target); }), { rootMargin: "99999px 0px -14% 0px" });

  // What lies under a tab, in pieces: everything beside the title. The title itself moves with its tab.
  // Groups of pictures come one by one, and a box taller than most of the screen is taken apart, so that words further down also move when you get to them. Parts that react to the scroll or the mouse stay whole.
  const GROUPS = ".vol, .vol-two, .vol-slides, .vol-posters, .off, .brief, .brief-text, .look, .look-steps, .look-steps > li, .tour, .tour-points, .tour-point, .rows, .goals, .gaps, .shots, .shots > *, .beside, .beside > div, .phones.four";
  const WHOLE = ".tap, .book, .sitemap, .side, figure, ul, ol, dl, table, svg, img, video, p, a, h2, h3, h4";
  const tall = (el) => !el.matches(WHOLE) && el.children.length && el.offsetHeight > 480 && ![...el.querySelectorAll("*")].some((n) => getComputedStyle(n).position === "sticky");
  const pieces = (box) => [...box.children].flatMap((el) => el.matches(".ear, .edge, .tour-link, .tour-wire") ? [] : el.querySelector(".ear") || el.matches(GROUPS) || tall(el) ? pieces(el) : [el]);
  const bits = [...document.querySelectorAll(".contact-links > *, .sheet .btn, .belief h2, .belief blockquote, .filter-hint, .filters"), ...[...document.querySelectorAll(".layer:has(.ear), .phase")].flatMap(pieces)];
  bits.forEach((el) => el.classList.add("bit"));
  document.querySelectorAll(".tour .stage, .tour-window, .look-pin").forEach((el) => el.classList.add("flat"));
  document.querySelectorAll(LAYERS).forEach((el) => { gates.set(el, { open: false, queue: [] }); el.classList.add("wait"); });
  turned.then(() => gates.forEach((gate, el) => tabs.observe(el)));
  document.querySelectorAll(".folder, .bit").forEach((el) => { el.classList.add("wait"); });
  turned.then(() => {
  document.querySelectorAll(".folder, .bit").forEach((el) => { if (!el.closest(".site-footer, .belief, #work-grid") && !el.matches(".filter-hint, .filters")) seen.observe(el); });
  setTimeout(() => document.querySelectorAll(".filter-hint, .filters, #work-grid .folder").forEach((el) => seen.observe(el)), 180); // Work: after the title
  setTimeout(() => document.querySelectorAll(".belief .bit").forEach((el) => seen.observe(el)), 1300); // About: the quote waits for the introduction
  });
  // last beat of the opening on Home: if the first tab is in sight, it comes up by itself after a rest, as an invitation to scroll; scrolling brings it at once
  if (rest) {
    const first = rest, call = (part) => { rest = null; if (first.getBoundingClientRect().top < innerHeight * part) grow(first); };
    addEventListener("scroll", () => call(.86), { once: true, passive: true });
    setTimeout(() => call(1), 3400);
  }
})();
