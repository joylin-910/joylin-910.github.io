// Runs in the <head>, before the page is drawn: decides whether things may move on this page.
// Not for people who prefer less motion, and not when coming back from a project. If js/motion.js fails, everything simply shows.
(() => {
  let back = false; try { back = sessionStorage.getItem("returning") === "true"; } catch {}
  const root = document.documentElement;
  // Changing pages: the new page slides up over the old one; going back, the old one slides down again (css/motion.css). pageTurn: true if this page is sliding.
  window.pageTurn = new Promise((done) => {
    if (!("onpagereveal" in window)) return done(false);
    addEventListener("pagereveal", (e) => {
      const again = back || (window.navigation && navigation.activation && navigation.activation.navigationType === "traverse");
      if (e.viewTransition) { root.dataset.turn = again ? "back" : "on"; e.viewTransition.finished.finally(() => delete root.dataset.turn); }
      done(Boolean(e.viewTransition));
    });
    setTimeout(done, 1500, false);
  });
  if (back || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  root.classList.add("moves"); setTimeout(() => { if (!root.classList.contains("cut")) root.classList.remove("moves"); }, 3500);
})();
