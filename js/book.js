// A thin magazine whose pages turn. <div class="book" data-src="folder/name-{n}.webp" data-pages="18">: page 1 is the front cover, the last one the back cover, so the number is even.
// The turning page is drawn on a canvas in narrow upright strips. data-open: the page it lies open at.  data-bend: how much the paper bends, 0 = stiff card, 1 = thin paper.
(() => {
  const ARROW = (d) => `<svg viewBox="0 0 18 12" aria-hidden="true"><path d="${d}"/></svg>`;
  document.querySelectorAll(".book").forEach((el) => {
    const N = +el.dataset.pages, SHEETS = N / 2, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.innerHTML = `<div class="book-stage"><i class="edge-of l"></i><i class="edge-of r"></i><img class="side l" alt="" draggable="false"><img class="side r" alt="" draggable="false"><canvas aria-hidden="true"></canvas></div>
      <div class="book-bar"><button type="button" aria-label="Previous pages">${ARROW("M16 6H2M6.500 1.500 2 6l4.500 4.500")}</button><span role="status"></span><button type="button" aria-label="Next pages">${ARROW("M2 6h14M11.500 1.500 16 6l-4.500 4.500")}</button></div>`;
    const $ = (s) => el.querySelector(s), stage = $(".book-stage"), left = $(".side.l"), right = $(".side.r"), canvas = $("canvas"), pen = canvas.getContext("2d"), [prev, next] = el.querySelectorAll("button"), count = $("[role=status]");
    const pics = Array.from({ length: N }, () => null);
    const pic = (i) => { // i from 0; loaded when it is needed for the first time
      if (i < 0 || i >= N) return null;
      if (!pics[i]) { const m = new Image(); m.decoding = "async"; m.src = el.dataset.src.replace("{n}", i + 1); pics[i] = m; }
      return pics[i];
    };
    let k = Math.min(SHEETS, Math.floor((+el.dataset.open || 1) / 2)), turn = null, raf = 0; // k: how many sheets lie on the left.  turn: the sheet in the air
    const face = (img, i) => { const p = pic(i); img.hidden = !p; if (p) { img.src = p.src; img.alt = `Page ${i + 1}`; } };
    const pile = (node, n, side) => { // the sheets that still lie under a side: one fine edge each
      const shut = k === 0 || k === SHEETS, step = (stage.clientWidth < 560 ? .8 : 1.2) * (shut ? 1.35 : 1), out = [];
      for (let i = 1; i <= Math.min(n, 3); i++) { const d = i * step; out.push(`${side * (d - .6)}px ${d * .6 - .3}px 0 #fff`, `${side * d}px ${d * .6}px 0 #b4c5d6`); }
      node.style.boxShadow = out.join() || "none"; node.hidden = n < 0;
    };
    const place = (at) => { stage.classList.toggle("shut", at === 0); stage.classList.toggle("done", at === SHEETS); };
    const rest = () => { // nothing in the air
      face(left, 2 * k - 1); face(right, 2 * k); pile($(".edge-of.l"), k - 1, -1); pile($(".edge-of.r"), SHEETS - k - 1, 1); place(k);
      requestAnimationFrame(() => requestAnimationFrame(() => turn || pen.clearRect(0, 0, canvas.width, canvas.height))); // the pages below are drawn first, so nothing blinks
      count.textContent = k === 0 || k === SHEETS ? `${k ? N : 1} / ${N}` : `${2 * k}–${2 * k + 1} / ${N}`;
      prev.disabled = k === 0; next.setAttribute("aria-label", k === SHEETS ? "Back to the front cover" : "Next pages");
      for (let i = 2 * k - 3; i < 2 * k + 4; i++) pic(i); // the pages around are ready before they are needed
    };
    const draw = (p) => { // p: 0 the sheet lies on the right, 1 on the left
      const W = stage.clientWidth / 2, H = stage.clientHeight, M = Math.round(H * .1), dpr = Math.min(devicePixelRatio || 1, 2), front = pic(2 * turn.sheet), back = pic(2 * turn.sheet + 1);
      const cw = Math.round((2 * W + 2 * M) * dpr), ch = Math.round((H + 2 * M) * dpr);
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; canvas.style.cssText = `left:${-M}px;top:${-M}px;width:${2 * W + 2 * M}px;height:${H + 2 * M}px`; }
      pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, cw, ch); pen.setTransform(dpr, 0, 0, dpr, (W + M) * dpr, (M + H / 2) * dpr);
      const lift = Math.sin(Math.PI * p), base = Math.PI * p, bend = (+el.dataset.bend || 0) * lift, D = W * 8, n = Math.max(60, Math.round(W * dpr / 2)), ds = W / n;
      // where every strip stands, seen from above: x to the side, z towards the eye
      const at = [[0, 1]]; let x = 0, z = 0; const lean = [];
      for (let i = 0; i < n; i++) { const a = Math.min(Math.PI, Math.max(0, base + bend * (2 * (i + .5) / n - 1))); lean.push(a); x += Math.cos(a) * ds; z += Math.sin(a) * ds; const s = D / (D - z); at.push([x * s, s]); }
      // a soft shade on the page underneath, on the side the sheet leans to
      const reach = at[n][0], shade = .16 * lift; pen.save(); pen.beginPath(); pen.rect(reach < 0 ? -W : 0, -H / 2, W, H); pen.clip();
      const over = Math.max(-W, Math.min(W, reach * 1.12 + (reach < 0 ? -1 : 1) * 14 * lift)), g = pen.createLinearGradient(0, 0, over || 1, 0); g.addColorStop(0, `rgb(24 40 66 / ${shade})`); g.addColorStop(.8, `rgb(24 40 66 / ${shade * .7})`); g.addColorStop(1, "rgb(24 40 66 / 0)");
      const has = reach < 0 ? turn.sheet > 0 : turn.sheet < SHEETS - 1; if (has) { pen.fillStyle = g; pen.fillRect(-W, -H / 2, 2 * W, H); } pen.restore();
      // strips end exactly on pixels, so no fine lines show between them
      pen.setTransform(1, 0, 0, 1, 0, 0); const ox = Math.round((W + M) * dpr), oy = (M + H / 2) * dpr;
      for (let i = 0; i < n;) {
        const a = Math.round(at[i][0] * dpr); let j = i + 1; while (j < n && Math.round(at[j][0] * dpr) === a) j++;
        const b = Math.round(at[j][0] * dpr), seen = b > a ? front : back, h = H * dpr * (at[i][1] + at[j][1]) / 2;
        if (b !== a && seen && seen.naturalWidth) {
          const iw = seen.naturalWidth / n, x0 = ox + Math.min(a, b), w = Math.abs(b - a);
          pen.drawImage(seen, b > a ? i * iw : seen.naturalWidth - j * iw, 0, (j - i) * iw, seen.naturalHeight, x0, oy - h / 2, w, h);
          const dark = .2 * (1 - Math.abs(Math.cos(lean[i]))); // matt paper: it only gets a little darker as it turns away from the light, no shine
          if (dark > .004) { pen.fillStyle = `rgb(30 42 62 / ${dark.toFixed(3)})`; pen.fillRect(x0, oy - h / 2, w, h); }
        }
        i = j;
      }
    };
    const lift = (dir) => { // take the next (1) or the previous (-1) sheet up
      if (turn || (dir > 0 ? k === SHEETS : k === 0)) return false;
      turn = { dir, sheet: dir > 0 ? k : k - 1, p: dir > 0 ? 0 : 1 };
      const s = turn.sheet; [2 * s, 2 * s + 1].forEach(pic);
      draw(turn.p); face(left, 2 * s - 1); face(right, 2 * s + 2);
      pile($(".edge-of.l"), s - 1, -1); pile($(".edge-of.r"), SHEETS - s - 2, 1); stage.classList.remove("shut", "done");
      return true;
    };
    const drop = (to) => { // let it fall to the right (0) or to the left (1)
      const from = turn.p, ms = still ? 0 : 250 + (+el.dataset.time || 800) * .75 * Math.abs(to - from), t0 = performance.now(); place(turn.sheet + to);
      const step = (now) => {
        const t = ms ? Math.min(1, Math.max(0, (now - t0) / ms)) : 1, e = from === to ? 1 : t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
        turn.p = from + (to - from) * e; draw(turn.p);
        if (t < 1) raf = requestAnimationFrame(step); else { k = turn.sheet + to; turn = null; rest(); }
      };
      raf = requestAnimationFrame(step);
    };
    const again = () => { // from the back cover to the front cover: it fades out and lies there from the start
      if (turn || el.classList.contains("again")) return; el.classList.add("again");
      setTimeout(() => { stage.style.transition = "none"; k = 0; rest(); stage.offsetWidth; stage.style.transition = ""; setTimeout(() => el.classList.remove("again"), 60); }, still ? 0 : 260);
    };
    const go = (dir) => { if (dir > 0 && k === SHEETS && !turn) again(); else if (lift(dir)) drop(dir > 0 ? 1 : 0); };
    prev.addEventListener("click", () => go(-1)); next.addEventListener("click", () => go(1));
    el.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); });
    // drag a page, or just click it
    let hold = null;
    stage.addEventListener("pointerdown", (e) => {
      if (turn || e.button) return; const b = stage.getBoundingClientRect(), on = e.clientX - b.left > b.width / 2 ? 1 : -1;
      if (on < 0 && k === 0) return; hold = { on, x: e.clientX, y: e.clientY, w: b.width / 2, moved: false, last: e.clientX, v: 0 };
    });
    addEventListener("pointermove", (e) => {
      if (!hold) return; const d = e.clientX - hold.x;
      if (!hold.moved) { if (Math.abs(d) < 6) return; if (Math.sign(d) === hold.on || Math.abs(e.clientY - hold.y) > Math.abs(d) * 1.4) { hold = null; return; } if (!lift(hold.on)) { hold = null; return; } hold.moved = true; stage.setPointerCapture?.(e.pointerId); }
      hold.v = e.clientX - hold.last; hold.last = e.clientX;
      turn.p = Math.acos(Math.max(-1, Math.min(1, hold.on + d * 1.15 / hold.w))) / Math.PI; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => turn && draw(turn.p));
    });
    const end = (e) => {
      if (!hold) return; const h = hold; hold = null;
      if (!h.moved) { if (e.type === "pointerup") go(h.on); return; }
      cancelAnimationFrame(raf); drop(e.type === "pointerup" && Math.abs(h.v) > 3 ? (h.v < 0 ? 1 : 0) : turn.p > (h.on > 0 ? .35 : .65) ? 1 : 0);
    };
    addEventListener("pointerup", end); addEventListener("pointercancel", end);
    new ResizeObserver(() => { if (turn) draw(turn.p); else { pile($(".edge-of.l"), k - 1, -1); pile($(".edge-of.r"), SHEETS - k - 1, 1); } }).observe(stage);
    // the pictures are fetched shortly before the magazine comes into sight
    place(k); const start = () => rest();
    if ("IntersectionObserver" in window) new IntersectionObserver((list, io) => { if (list.some((x) => x.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: "900px 0px" }).observe(el); else start();
  });
})();
