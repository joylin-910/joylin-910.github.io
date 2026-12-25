// Shared header/footer + rendering of project cards and the Work filter.
// Pages in /projects/ set <body data-root="../"> so links still work.
{
  const root = document.body.dataset.root || "";
  const page = document.body.dataset.page || "";

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ICONS = {
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2.5"/><path d="m2.8 6 9.2 7 9.2-7"/></svg>',
    linkedin: '<svg class="in" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M12 0a12 12 0 1 0 0 24a12 12 0 1 0 0-24zM17.068 17.143h-2.132v-3.341c0 -0.797 -0.016 -1.822 -1.111 -1.822 -1.112 0 -1.282 0.867 -1.282 1.763v3.4H10.411V10.272h2.048v0.937h0.028c0.286 -0.54 0.982 -1.11 2.022 -1.11 2.161 0 2.56 1.422 2.56 3.273v3.772zM8.002 9.332a1.237 1.237 0 1 1 0 -2.477 1.237 1.237 0 0 1 0 2.477zM9.071 17.143H6.933V10.272h2.138v6.871z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="8.5" y="8.5" width="12.5" height="12.5" rx="2.5"/><path d="M15.500 8.500V5.500A2.500 2.500 0 0 0 13 3H5.500A2.500 2.500 0 0 0 3 5.500V13a2.500 2.500 0 0 0 2.500 2.500h3"/></svg>',
    page: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M14 2H6.5A2.5 2.5 0 0 0 4 4.500v15A2.5 2.5 0 0 0 6.500 22h11a2.500 2.500 0 0 0 2.500-2.500V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>',
  };
  const EMAIL = "chihyiii910@gmail.com";
  const LINKEDIN = "https://www.linkedin.com/in/joyyy11999";

  // The home page. Online the short address is used, without index.html; opened from a folder it needs the file name.
  const HOME = location.hostname.endsWith("github.io") ? "./" : "index.html";

  // ---- Header ----
  const header = document.getElementById("site-header");
  if (header) {
    const links = [[HOME, "Home", "home"], ["work.html", "Work", "work"], ["about.html", "About", "about"]];
    header.className = "site-header";
    header.innerHTML = `<div class="wrap">
      <a class="logo" href="${root}${HOME}">Joy Lin</a>
      <nav aria-label="Main">${links.map(([href, label, key]) =>
        `<a href="${root}${href}"${key === page ? ' aria-current="page"' : ""}>${label}</a>`).join("")}<a class="nav-icon" href="${LINKEDIN}" target="_blank" rel="noopener" aria-label="LinkedIn (opens in a new tab)">${ICONS.linkedin}</a></nav>
    </div>`;
    // A clicked page keeps its line from that moment on, also when the mouse moves away before the new page is there; the line under the old one goes back.
    const pages = [...header.querySelectorAll("nav a:not(.nav-icon)")], first = header.querySelector("[aria-current]");
    const mark = (a) => pages.forEach((p) => p === a ? p.setAttribute("aria-current", "page") : p.removeAttribute("aria-current"));
    header.addEventListener("click", (e) => {
      const a = e.target.closest("nav a:not(.nav-icon), .logo");
      if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) mark(a.matches(".logo") ? pages[0] : a);
    });
    addEventListener("pageshow", (e) => { if (e.persisted) mark(first); }); // back with the browser's own button: the line returns to this page
  }

  // ---- Back button on project pages: returns to the page the visitor came from ----
  // Home, Work and About note down their address and how far they were scrolled. Coming from anywhere else, it goes to All work, as written in the HTML.
  const LISTS = { home: [HOME, "Home"], work: ["work.html", "All work"], about: ["about.html", "About"] };
  const store = { get: (k) => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const back = document.querySelector(".btn.back");
  if (back) {
    const from = store.get("from"), list = from && Object.hasOwn(LISTS, from.page) && LISTS[from.page];
    if (list) {
      back.href = root + list[0] + (from.page === "work" && from.hash ? from.hash : "");
      back.lastChild.textContent = list[1];
      back.addEventListener("click", (e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) store.set("returning", true); });
    }
  } else if (LISTS[page]) {
    addEventListener("pagehide", () => store.set("from", { page, hash: location.hash, y: scrollY }));
    const from = store.get("from");
    if (store.get("returning") && from && from.page === page) { const put = () => scrollTo({ top: from.y, behavior: "instant" }); requestAnimationFrame(put); addEventListener("load", put); } // before the first picture of the page, so nothing jumps
    store.set("returning", false);
  }

  // ---- Footer ----
  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.dataset.tab = "left";
    footer.innerHTML = `<div class="wrap">
      <h2>Let's Connect!</h2>
      <p class="contact-links">
        <span class="mail"><a href="mailto:${EMAIL}">${ICONS.mail}${EMAIL}</a><button type="button" class="copy" aria-label="Copy email address" title="Copy">${ICONS.copy}</button><span class="copied" role="status"></span></span>
        <a href="${LINKEDIN}" target="_blank" rel="noopener">${ICONS.linkedin}LinkedIn</a>
        <a href="${root}Joy-Lin-Resume.pdf" target="_blank" rel="noopener">${ICONS.page}View my resume</a>
      </p>
    </div>`;
    // copy the address; "Copied!" shows beside the button for 1.5 seconds
    const note = footer.querySelector(".copied");
    let timer = 0;
    footer.querySelector(".copy").addEventListener("click", async (e) => {
      const button = e.currentTarget;
      let done = true;
      try { await navigator.clipboard.writeText(EMAIL); } catch { // older browsers, or a page shown inside another page
        const box = document.createElement("textarea");
        box.value = EMAIL; box.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        document.body.append(box); box.select();
        done = document.execCommand("copy");
        box.remove(); button.focus({ preventScroll: true });
      }
      if (!done) return;
      note.textContent = "Copied!";
      note.classList.add("on");
      clearTimeout(timer);
      timer = setTimeout(() => note.classList.remove("on"), 1500);
    });
  }

  const tagList = (tags) => `<ul class="tags">${tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
  // Each project is drawn as a folder. The real things from the project (laptop, card, brochure) stick out of it and pop up on hover.
  const SHEETS = [[[9, 20, 80, 2], [6, 31, 80, -1.6]], [[8, 20, 80, -2], [11, 31, 80, 1.4]]]; // plain sheets for projects without pictures
  const place = ([left, top, width, turn], i) => `left:${left}%;top:${top}%;width:${width}%;--turn:${turn}deg;--i:${i}`;
  const folder = (p, desc, spot = PROJECTS.indexOf(p), short = false) => { // short: without the topics at the bottom
    const pic = (src, cls = "") => `<img${cls && ` class="${cls}"`} src="${root}${esc(src)}" alt="" loading="lazy">`;
    const thing = (t) => t.fold || t.spread
      ? `<i class="fold${t.spread ? " two" : ""}" style="aspect-ratio:${t.shape};--pic:url(${new URL(root + (t.fold || t.spread), location.href).href})"><i class="leaf l"></i>${t.fold ? '<i class="leaf m"></i>' : ""}<i class="leaf r"></i></i>`
      : t.envelope ? pic(t.envelope + "-back.webp") + pic(t.envelope + "-cards.webp", "cards") + pic(t.envelope + "-front.webp") : pic(t.src);
    const things = p.pop
      ? p.pop.map((t, i) => `<i class="thing" style="${place(t.at, i)}${t.lean ? `;--lean:${t.lean}deg` : ""}">${thing(t)}</i>`)
      : SHEETS[PROJECTS.indexOf(p) % 2].map((at, i) => `<i class="thing sheet-paper" style="${place(at, i)}">${i ? "Coming soon..." : ""}</i>`);
    const inner = `<div class="things"${p.url ? ' aria-hidden="true"' : ""}>${things.join("")}</div>
      <div class="pocket"><svg class="back" aria-hidden="true"></svg><i class="paper"></i><svg class="back near" aria-hidden="true"></svg><div class="lid"><svg class="face" aria-hidden="true"></svg>
      <div class="front">
        <h3>${esc(p.title)}</h3>
        <p class="desc">${esc(desc || p.short || "")}</p>
        ${short ? "" : `<div class="foot"><p class="words">${p.tags.map((t) => `<span>${esc(t.slice(1).replace(/([a-z])([A-Z])/g, "$1 $2"))}</span>`).join(" · ")}</p></div>`}
      </div></div>${p.url ? `<span class="more"><b>Learn more</b><svg class="grows" viewBox="0 0 18 12" aria-hidden="true"><path class="line" d="M2 6h13.6"/><path class="tip" d="M16 6 11.500 1.500M16 6l-4.500 4.500"/></svg></span>` : ""}</div>`;
    const cls = `folder f-${p.color || "blue"} tab-${1 + spot % 4}`;
    return p.url ? `<a class="${cls}" href="${root}${esc(p.url)}">${inner}</a>` : `<div class="${cls} soon">${inner}</div>`;
  };

  // Touch screens have no hover, so a folder opens while the things above it are in the middle of the screen.
  const watcher = matchMedia("(hover: none)").matches && "IntersectionObserver" in window
    ? new IntersectionObserver((list) => list.forEach((e) => e.target.parentElement.classList.toggle("out", e.isIntersecting)), { rootMargin: "-10% 0px -28% 0px", threshold: 0.6 }) : null;
  // ---- Folder shapes: drawn to the exact size, so the tab keeps its curves at every width ----
  // w, h: size.  x, tab: where the tab starts and how wide it is.  t: how high the tab stands.
  const outline = (w, h, x, tab, t) => {
    const r = 16, k = Math.min(14, t * .3), s = t * .66, end = x + tab;
    const left = x < s + r, right = end > w - s - r;
    let d = left ? `M0 ${r}Q0 0 ${r} 0` : `M0 ${t + r}Q0 ${t} ${r} ${t}`;
    if (!left) d += `H${x - s - k}Q${x - s} ${t} ${x - s * .72} ${t * .74}L${x - s * .28} ${t * .26}Q${x} 0 ${x + k} 0`;
    d += right ? `H${w - r}Q${w} 0 ${w} ${r}` : `H${end - k}Q${end} 0 ${end + s * .28} ${t * .26}L${end + s * .72} ${t * .74}Q${end + s} ${t} ${end + s + k} ${t}`;
    if (!right) d += `H${w - r}Q${w} ${t} ${w} ${t + r}`;
    return d + `V${h - r}Q${w} ${h} ${w - r} ${h}H${r}Q0 ${h} 0 ${h - r}Z`;
  };
  // A page-wide layer with one or more tabs standing on it.  tabs: [start, width]
  const skyline = (w, h, tabs, t) => {
    const k = Math.min(14, t * .3), s = t * .66;
    return tabs.reduce((d, [x, tab]) => d + `H${x - s - k}Q${x - s} ${t} ${x - s * .72} ${t * .74}L${x - s * .28} ${t * .26}Q${x} 0 ${x + k} 0H${x + tab - k}Q${x + tab} 0 ${x + tab + s * .28} ${t * .26}L${x + tab + s * .72} ${t * .74}Q${x + tab + s} ${t} ${x + tab + s + k} ${t}`, `M-40 ${t}`) + `H${w + 40}V${h}H-40Z`;
  };
  let ids = 0;
  // Plain, clean colour with one thin light line along the cut edge; the depth comes from the layers and their soft shadows.
  const paint = (svg, w, h, d) => {
    const id = svg.dataset.id ||= "f" + ids++;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.innerHTML = `<defs><clipPath id="${id}c"><path d="${d}"/></clipPath></defs><path class="base" d="${d}"/><path class="cut" d="${d}" fill="none" stroke-width="2" clip-path="url(#${id}c)"/>`;
  };
  const TAB = 38;
  const drawFolder = (el) => {
    const face = el.querySelector(".face"), place = (+el.className.match(/tab-(\d)/)[1] - 1) % 3;
    const w = face.clientWidth, h = face.clientHeight, tab = w * .27, at = [0, w * .365, w - tab]; // three tab places: left, middle, right
    if (!w) return;
    const d = outline(w, h, at[place], tab, TAB);
    paint(face, w, h, d);
    // The front is thick card: its cut edge is a light rim along the top.
    face.querySelector(".cut").remove();
    face.querySelector(".base").insertAdjacentHTML("afterend", `<g clip-path="url(#${face.dataset.id}c)"><path class="card" d="${d}" transform="translate(0 4)"/></g>`);
    // Two more folders with their tabs in the other two places: both behind the pictures.
    const rest = [0, 1, 2].filter((n) => n !== place).reverse(); // the outer place goes behind
    el.querySelectorAll(".back").forEach((svg, i) => paint(svg, w, svg.clientHeight, outline(w, svg.clientHeight, at[rest[i]], tab, TAB)));
  };
  const LAYERS = "[data-tab], .layer:has(.ear)";
  const sizes = new ResizeObserver((list) => list.forEach((e) => e.target.matches(".folder") ? drawFolder(e.target) : drawLayer(e.target.closest(LAYERS))));
  // A layer of the page: its title stands on a tab, with a second sheet just behind.  data-tab: left or right.
  // On project pages the titles are .ear; two columns (Challenge, Goal) get a tab each, except on phones, where the second title is an ordinary one.
  const titles = (el) => [...el.querySelectorAll(el.dataset.tab ? "h2" : ".ear")];
  const drawLayer = (el) => {
    const [under, top] = el.querySelectorAll(":scope > .edge > svg"), heads = titles(el).filter((n) => getComputedStyle(n).position === "absolute");
    if (!heads.length) return;
    const w = el.clientWidth, t = heads[0].offsetHeight + 28, h = t + 26, from = el.getBoundingClientRect().left, shift = el.dataset.tab === "right" ? -14 : 14;
    const tabs = heads.map((n) => { const box = n.getBoundingClientRect(); return [box.left - from - 22, box.width + 44]; });
    el.style.setProperty("--tab", t + "px");
    [under, top].forEach((svg, i) => { svg.style.height = h + "px"; paint(svg, w, h, skyline(w, h + 30, i ? tabs : tabs.map(([x, tab]) => [x + shift, tab]), t)); });
  };
  document.querySelectorAll(LAYERS).forEach((el) => {
    el.insertAdjacentHTML("afterbegin", '<div class="edge" aria-hidden="true"><svg></svg><svg></svg></div>');
    [el, ...titles(el)].forEach((n) => sizes.observe(n));
  });

  const watch = (box) => { box.querySelectorAll(".folder").forEach((f) => sizes.observe(f)); if (watcher) box.querySelectorAll("a.folder > .things").forEach((f) => watcher.observe(f)); };

  // ---- Home: featured ----
  const featuredEl = document.getElementById("featured");
  if (featuredEl && typeof PROJECTS !== "undefined") {
    featuredEl.innerHTML = PROJECTS.filter((p) => p.featured)
      .map((p) => folder(p, p.desc)).join("");
    watch(featuredEl);
  }

  // ---- Home: more ----
  const moreEl = document.getElementById("more");
  if (moreEl && typeof PROJECTS !== "undefined") {
    moreEl.innerHTML = `<div class="belt">${PROJECTS.filter((p) => p.more).map((p, i) => folder(p, p.short, i, true)).join("")}</div>`;
    watch(moreEl);
    // Three folders at a time (two or one on small screens). The arrows move the row by one; it goes round without an end: the folder that leaves on one side joins on the other.
    const row = moreEl.firstElementChild, arrow = (label, d) => `<button type="button" aria-label="${label}"><svg viewBox="0 0 18 12" aria-hidden="true"><path d="${d}"/></svg></button>`;
    moreEl.insertAdjacentHTML("afterend", `<div class="turns">${arrow("Previous project", "M16 6H2M6.500 1.500 2 6l4.500 4.500")}${arrow("Next project", "M2 6h14M11.500 1.500 16 6l-4.500 4.500")}</div>`);
    const shown = () => Math.round(moreEl.clientWidth / step()), step = () => row.children[1].offsetLeft - row.children[0].offsetLeft;
    const rest = () => [...row.children].forEach((f, i) => { f.inert = i >= shown(); }); // the ones out of sight cannot be reached with the keyboard
    let slide = null, settle = () => {};
    const go = (way) => {
      settle(); // a quick second click: the first move is done at once
      row.querySelectorAll(".wait").forEach((f) => f.classList.remove("wait")); // they slide in, so they do not have to appear as well
      const by = step();
      if (way < 0) row.prepend(row.lastElementChild);
      rest();
      const at = way > 0 ? [0, -by] : [-by, 0];
      slide = row.animate(at.map((x) => ({ transform: `translateX(${x}px)` })), { duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 620, easing: "cubic-bezier(.3, .75, .25, 1)", fill: "forwards" });
      settle = () => { settle = () => {}; slide.onfinish = null; if (way > 0) row.append(row.firstElementChild); slide.cancel(); rest(); };
      slide.onfinish = () => settle();
    };
    const [prev, next] = moreEl.nextElementSibling.children;
    prev.addEventListener("click", () => go(-1)); next.addEventListener("click", () => go(1));
    let x0 = null, y0 = 0; // on a phone: swipe
    moreEl.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    moreEl.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) go(dx < 0 ? 1 : -1); });
    addEventListener("resize", rest); rest();
    // By itself it moves on every 3 seconds, but not while someone is looking closer (mouse, keyboard or finger on it), while it is out of sight, or with less motion switched on.
    const area = moreEl.parentElement;
    let seen = false, held = false, last = performance.now();
    const touch = () => { last = performance.now(); };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; touch(); }, { threshold: 0.6 }).observe(moreEl);
    area.addEventListener("click", touch);
    area.addEventListener("touchstart", () => { held = true; }, { passive: true });
    ["touchend", "touchcancel"].forEach((n) => area.addEventListener(n, () => { held = false; touch(); }));
    area.addEventListener("pointerleave", touch); area.addEventListener("focusout", touch);
    setInterval(() => {
      if (!seen || held || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches || area.matches(":has(:focus-visible)") || (matchMedia("(hover: hover)").matches && area.matches(":hover"))) return touch();
      if (performance.now() - last >= 3000) { touch(); go(1); }
    }, 200);
  }

  // ---- Work: filter + grid ----
  const gridEl = document.getElementById("work-grid");
  const filterEl = document.getElementById("filters");
  if (gridEl && filterEl && typeof PROJECTS !== "undefined") {
    // The chosen topic is kept in the address (work.html#Research), so the Back button returns to it.
    const fromAddress = () => (TAGS.includes(location.hash) ? location.hash : "All");
    let current = fromAddress();
    const render = () => {
      const list = current === "All" ? PROJECTS : PROJECTS.filter((p) => p.tags.includes(current));
      gridEl.innerHTML = list.length
        ? list.map((p) => folder(p, p.short)).join("")
        : `<p class="empty">No projects with this tag yet.</p>`;
      watch(gridEl);
      filterEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tag === current)));
    };
    filterEl.innerHTML = ["All", ...TAGS].map((t) => `<button type="button" data-tag="${esc(t)}">${esc(t)}</button>`).join("").replace("</button>", '</button><i class="filter-line" aria-hidden="true"></i>'); // a thin line after All
    filterEl.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      current = b.dataset.tag;
      history.replaceState(null, "", current === "All" ? location.pathname + location.search : current);
      render();
    });
    window.addEventListener("hashchange", () => { current = fromAddress(); render(); });
    render();
  }

  // ---- Case study: the line in the left rail fills up on the way from Phase 1 to Phase 2 ----
  // A phase counts as reached when its top has passed 40% of the screen height.
  const rail = document.querySelector(".rail");
  if (rail) {
    const links = [...rail.querySelectorAll("a")], track = rail.querySelector(".track");
    const phases = [...document.querySelectorAll(".phase")];
    let ticking = false;
    const update = () => {
      ticking = false;
      const line = innerHeight * 0.4, [one, two] = phases.map((ph) => ph.getBoundingClientRect().top);
      const part = Math.min(1, Math.max(0, (line - one) / (two - one)));
      track.firstElementChild.style.setProperty("--part", part * 100 + "%");
      track.classList.toggle("end", part === 1);
      links.forEach((a, i) => a.classList.toggle("active", i === (part === 1 ? 1 : 0)));
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener("resize", update);
    update();
  }

  // ---- Brochure: one tab per page; the notes themselves are written in the HTML ----
  document.querySelectorAll(".brochure .side").forEach((side, n) => {
    const view = side.querySelector(".side-view");
    const notes = [...side.querySelectorAll("[data-page-note]")];
    const tabs = document.createElement("div");
    tabs.className = "page-tabs";
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", "Brochure pages");
    let column = 0;
    const items = notes.map((note, i) => {
      const span = note.classList.contains("span-2") ? 2 : 1;
      const tab = document.createElement("button");
      tab.type = "button";
      tab.id = `page-tab-${n}-${i}`;
      tab.style.gridColumn = `span ${span}`;
      tab.setAttribute("role", "tab");
      note.id = `page-note-${n}-${i}`;
      note.setAttribute("role", "tabpanel");
      note.setAttribute("aria-labelledby", tab.id);
      tab.setAttribute("aria-controls", note.id);
      const number = document.createElement("span");
      number.className = "page-no";
      number.textContent = note.dataset.pages;
      const name = document.createElement("span");
      name.className = "page-name";
      name.textContent = note.querySelector("h4").textContent;
      tab.append(number, name);
      tabs.append(tab);
      // the page itself can be clicked too
      const area = document.createElement("div");
      area.className = "page-area";
      area.style.left = `${column / 3 * 100}%`;
      area.style.width = `${span / 3 * 100}%`;
      view.append(area);
      const item = { tab, note, area, column, span };
      column += span;
      return item;
    });
    const select = (item, focus) => {
      items.forEach((it) => {
        const on = it === item;
        it.tab.setAttribute("aria-selected", String(on));
        it.tab.tabIndex = on ? 0 : -1;
        it.area.classList.toggle("on", on);
        it.note.hidden = !on;
      });
      // on phones the picture zooms in to the chosen page
      view.style.setProperty("--zoom", 3 / item.span);
      view.style.setProperty("--shift", item.column / item.span);
      view.style.setProperty("--span", item.span);
      side.style.setProperty("--mid", (item.column + item.span / 2) / 3 * 100 + "%"); // where the line from the page to its note stands
      if (focus) item.tab.focus();
    };
    items.forEach((it, i) => {
      const pick = () => { side.classList.add("touched"); select(it); };
      it.tab.addEventListener("click", pick);
      it.area.addEventListener("click", pick);
      it.tab.addEventListener("keydown", (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        side.classList.add("touched");
        select(items[(i + step + items.length) % items.length], true);
      });
    });
    side.prepend(tabs);
    side.classList.add("ready");
    select(items.find((it) => "start" in it.note.dataset) || items[0]);
  });

  // ---- Enlarge a picture: add class="enlarge" to a link around it ----
  // The whole picture fills the screen as far as it can. A click anywhere, Enter, the space bar or Esc closes it.
  const enlargeLinks = document.querySelectorAll("a.enlarge");
  if (enlargeLinks.length && window.HTMLDialogElement) {
    const box = document.createElement("dialog");
    box.className = "lightbox";
    box.tabIndex = -1; box.setAttribute("aria-label", "Enlarged picture. Press Escape to close.");
    box.innerHTML = '<img alt="">';
    document.body.append(box);
    const big = box.querySelector("img");
    enlargeLinks.forEach((a) => a.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (a.matches(".flip") && matchMedia("(hover: none)").matches) { a.classList.toggle("flipped"); return; } // on touch screens a tap turns the flyer over
      const both = a.classList.contains("both"); // front and back in one wide picture
      const small = a.querySelector("img") || a.closest("figure").querySelector("img");
      big.src = a.href;
      big.alt = small.alt;
      if (small.naturalWidth) big.style.setProperty("--ratio", small.naturalWidth * (both ? 2 : 1) / small.naturalHeight); // until the large one has loaded
      box.classList.toggle("fit", a.classList.contains("fit")); // on white
      box.showModal();
      box.focus();
    }));
    big.addEventListener("load", () => big.style.setProperty("--ratio", big.naturalWidth / big.naturalHeight));
    box.addEventListener("click", () => box.close());
    box.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); box.close(); } else if (/^(Arrow|Page|Home|End)/.test(e.key)) e.preventDefault(); });
    // the page behind stays where it is; two fingers still zoom on a phone
    box.addEventListener("wheel", (e) => { if (!e.ctrlKey) e.preventDefault(); }, { passive: false });
    box.addEventListener("touchmove", (e) => { if (e.touches.length < 2 && !(window.visualViewport?.scale > 1)) e.preventDefault(); }, { passive: false });
  }

  // ---- Site map: a point and its part of the map light up together, whichever one is pointed at ----
  // Mouse and keyboard work while on it; a tap or click keeps it on until the next one.
  const sitemap = document.querySelector(".sitemap");
  if (sitemap) {
    const KEYS = ["story", "days", "time"];
    const points = [...document.querySelectorAll("[data-lights]")];
    const parts = [...sitemap.querySelectorAll(".is-story, .is-days, .is-time")];
    let kept = [];
    const light = (keys) => {
      if (keys.length) sitemap.dataset.on = keys.join(" "); else delete sitemap.dataset.on;
      points.forEach((pt) => pt.classList.toggle("on", keys.includes(pt.dataset.lights)));
      parts.forEach((el) => el.classList.toggle("lit", keys.some((k) => el.classList.contains("is-" + k))));
    };
    const keep = (keys) => { kept = kept.join() === keys.join() ? [] : keys; light(kept); };
    points.forEach((pt) => {
      const keys = [pt.dataset.lights];
      pt.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") light(keys); });
      pt.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") light(kept); });
      pt.addEventListener("focus", () => { if (pt.matches(":focus-visible")) light(keys); });
      pt.addEventListener("blur", () => light(kept));
      pt.addEventListener("click", () => keep(keys));
    });
    // Schedule opens both the sub-pages and the timetable, so it lights both points
    const keysAt = (el) => {
      const part = el.closest(".is-story, .is-days, .is-time");
      return part ? KEYS.filter((k) => part.classList.contains("is-" + k)) : [];
    };
    sitemap.addEventListener("pointerover", (e) => {
      if (e.pointerType !== "mouse") return;
      const keys = keysAt(e.target);
      light(keys.length ? keys : kept);
    });
    sitemap.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") light(kept); });
    sitemap.addEventListener("click", (e) => { const keys = keysAt(e.target); if (keys.length) keep(keys); });
  }

  // ---- A long page inside a phone opens part-way down ----
  document.querySelectorAll(".ip-scroll[data-start]").forEach((box) => {
    const img = box.querySelector("img");
    const go = () => { box.scrollTop = img.offsetHeight * Number(box.dataset.start); };
    if (img.complete && img.naturalHeight) go(); else img.addEventListener("load", go, { once: true });
  });

  // ---- Tour of the full page: it glides to the part each point is about, then waits there ----
  const tour = document.querySelector(".tour");
  if (tour) {
    const view = tour.querySelector(".tour-view"), page = tour.querySelector(".tour-page"), spot = tour.querySelector(".tour-spot");
    const frame = tour.querySelector(".tour-window"), wire = tour.querySelector(".tour-wire");
    const link = tour.querySelector(".tour-link"), list = tour.querySelector(".tour-points");
    const points = [...tour.querySelectorAll(".tour-point")].map((el) => ({
      el, stage: el.querySelector(".stage"), from: +el.dataset.from, to: +el.dataset.to, linked: "link" in el.dataset,
    }));
    const wide = matchMedia("(min-width: 1001px)");
    let now = null, y = 0, timer = 0;

    const go = (point) => {
      now = point;
      const long = page.offsetHeight, high = view.offsetHeight;
      const next = point ? Math.max(0, Math.min(long - high, ((point.from + point.to) / 2) * long - high / 2)) : 0;
      const settle = () => {
        if (!now) return;
        spot.style.top = now.from * 100 + "%";
        spot.style.height = (now.to - now.from) * 100 + "%";
        wire.style.top = 30 + (Math.max(now.from * long - y, 0) + Math.min(now.to * long - y, high)) / 2 + "px";
        tour.classList.add("still");
        check();
      };
      clearTimeout(timer);
      if (point && Math.abs(next - y) < 1 && tour.classList.contains("still")) { settle(); return; }
      y = next;
      tour.classList.remove("still", "wired");
      page.style.transform = `translateY(${-y}px)`;
      timer = setTimeout(settle, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 480); // the line starts as the page slows down
    };

    // the line shows while the point is right beside it
    const check = () => {
      if (!now || now.linked || !tour.classList.contains("still")) { tour.classList.remove("wired"); return; }
      const at = frame.getBoundingClientRect().top + parseFloat(wire.style.top), s = now.el.getBoundingClientRect();
      tour.classList.toggle("wired", s.top < at - 6 && s.bottom > at + 24);
    };

    const look = () => {
      if (!wide.matches) { if (now) { clearTimeout(timer); now = null; y = 0; page.style.transform = ""; tour.classList.remove("still", "wired"); } return; }
      const h = innerHeight;
      let here = null;
      points.forEach((p, i) => { if (p.el.getBoundingClientRect().top < h * (i ? 0.66 : 0.3)) here = p; });
      if (here !== now) go(here); else check();
    };

    // the line from the timetable button inside the first picture straight down to the timetable point
    const join = () => {
      const i = points.findIndex((p) => p.linked);
      if (i < 1) return;
      const o = list.getBoundingClientRect(), a = points[i - 1].stage.querySelector(".shot img").getBoundingClientRect();
      const x = a.left + a.width * 0.537 - o.left, y1 = a.top + a.height * 0.958 - o.top, y2 = points[i].el.getBoundingClientRect().top - o.top - 14;
      link.querySelector("path").setAttribute("d", `M${x} ${y1}V${y2}`);
      link.querySelectorAll("circle").forEach((c, k) => { c.setAttribute("cx", x); c.setAttribute("cy", k ? y2 : y1); });
    };

    let queued = false;
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; look(); }); } }, { passive: true });
    const sizes = new ResizeObserver(() => { join(); if (wide.matches && now) { tour.classList.remove("still"); go(now); } else look(); }); [list, page, view].forEach((el) => sizes.observe(el)); // also when the long picture arrives late: before that its parts cannot be found
    look();
  }

  // ---- Lines that draw themselves in when they come into view ----
  const lines = [document.querySelector(".tour-link"), document.querySelector(".tap-line")].filter(Boolean);
  if (lines.length) {
    const draw = () => lines.forEach((el) => {
      const from = (el.querySelector("circle") || el).getBoundingClientRect().top;
      el.classList.toggle("drawn", from < innerHeight * 0.72);
    });
    addEventListener("scroll", draw, { passive: true });
    addEventListener("load", draw);
    draw();
  }
}

// ---- Pictures and videos: no right-click menu, no dragging out. Text and links work as usual ----
{
  const media = (e) => e.target.closest?.("img, video, a.enlarge, .lightbox");
  addEventListener("contextmenu", (e) => { if (media(e)) e.preventDefault(); });
  addEventListener("dragstart", (e) => { if (media(e)) e.preventDefault(); });
  document.querySelectorAll("video").forEach((v) => v.setAttribute("controlslist", "nodownload"));

  // ---- About timeline: the line grows down with the scroll; each point opens when the line gets to it ----
  // It only ever grows: scrolling back up keeps what is already there. Without JS, or with reduced motion, everything is simply shown.
  const path = document.querySelector(".path");
  if (path && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const items = [...path.children].map((li) => ({ li, dot: li.querySelector(".dot") }));
    path.classList.add("grow");
    let tip = null, last = 0, running = false;
    const step = (now) => {
      const top = path.getBoundingClientRect().top;
      const spots = items.map(({ li, dot }) => {
        const l = li.getBoundingClientRect(), y = l.top - top + dot.offsetTop + dot.offsetHeight / 2; // offsetTop: not moved by the dot's own animation
        return { start: l.top - top + parseFloat(getComputedStyle(li, "::before").top), y };
      });
      const end = spots[spots.length - 1].y;
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      const goal = bottom ? end : Math.min(end, innerHeight * 0.76 - top); // the end of the line stays about a quarter of the screen above the bottom edge
      if (tip === null) tip = goal; // opened half-way down the page: start from here
      else if (goal > tip) tip += (goal - tip) * (1 - Math.exp(-(Math.min(now - last, 50)) / 130)); // follows the scroll softly
      last = now;
      items.forEach(({ li }, i) => {
        li.style.setProperty("--cut", tip - spots[i].start + "px");
        if (tip >= spots[i].y - 3) li.classList.add("in");
      });
      running = goal - tip > 0.5;
      if (running) requestAnimationFrame(step);
    };
    const wake = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); } };
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    addEventListener("load", wake);
    wake();
  }
}

/* A Facebook video in a phone: until it is played there is only our own cover, so the page loads nothing from Facebook. */
document.querySelectorAll(".clip[data-fb]").forEach((clip) => {
  const cover = [...clip.childNodes];
  clip.querySelector("button").addEventListener("click", () => {
    document.querySelectorAll("video").forEach((v) => v.pause());
    const frame = document.createElement("iframe");
    frame.src = "https://www.facebook.com/plugins/video.php?" + new URLSearchParams({ href: clip.dataset.fb, show_text: "false", width: 267, height: 476, t: 0 }); // no autoplay: Facebook would start it without sound
    frame.title = clip.dataset.title;
    frame.allow = "autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share";
    frame.allowFullscreen = true;
    clip.replaceChildren(frame);
    frame.focus();
  });
  document.addEventListener("play", () => clip.replaceChildren(...cover), true); // another video starts: this one stops and shows its cover again
});

/* No line ends with a lone "I" or "a": the space after it does not break, so the word moves to the next line together with the one that follows. */
{
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, (n) => n.parentElement.closest("script, style, svg, pre") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
  while (walk.nextNode()) {
    const text = walk.currentNode.data, kept = text.replace(/(^|[\s("“‘])([IAa])\s+(?=\S)/g, "$1$2\u00a0");
    if (kept !== text) walk.currentNode.data = kept;
  }
}
