/* Motion helpers. All effects are optional and respect reduced-motion. */
window.SN = window.SN || {};

(function (SN) {
  "use strict";

  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  function reduced() { return mq.matches; }

  var observer = null;
  function observeReveals(root) {
    var nodes = (root || document).querySelectorAll(".reveal:not(.is-in)");
    if (!nodes.length) return;
    if (reduced() || !("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(nodes, function (n) { n.classList.add("is-in"); });
      return;
    }
    if (!observer) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("is-in"); observer.unobserve(e.target); }
        });
      }, { rootMargin: "0px 0px -40px 0px", threshold: .05 });
    }
    Array.prototype.forEach.call(nodes, function (n, i) {
      if (!n.style.getPropertyValue("--d")) n.style.setProperty("--d", Math.min(i * 45, 360) + "ms");
      observer.observe(n);
    });
  }

  function countUp(el, target, suffix, decimals) {
    if (!el) return;
    suffix = suffix || "";
    decimals = decimals || 0;
    if (reduced()) { el.textContent = Number(target).toFixed(decimals) + suffix; return; }
    var start = performance.now(), dur = 900;
    function frame(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function setRing(el, pct) {
    if (!el) return;
    var bar = el.querySelector(".bar");
    if (!bar) return;
    var circ = 2 * Math.PI * 42;
    bar.style.strokeDasharray = circ;
    bar.style.strokeDashoffset = reduced() ? circ * (1 - pct / 100) : circ;
    requestAnimationFrame(function () { bar.style.strokeDashoffset = circ * (1 - pct / 100); });
  }

  function setBar(el, pct) {
    if (!el) return;
    var bar = el.querySelector("span") || el;
    if (reduced()) { bar.style.width = pct + "%"; return; }
    bar.style.width = "0%";
    requestAnimationFrame(function () { requestAnimationFrame(function () { bar.style.width = pct + "%"; }); });
  }

  var toastHost = null;
  function toast(message, kind) {
    if (!toastHost || !document.body.contains(toastHost)) {
      toastHost = document.getElementById("toasts");
      if (!toastHost) {
        toastHost = document.createElement("div");
        toastHost.className = "toasts";
        toastHost.setAttribute("aria-live", "polite");
        document.body.appendChild(toastHost);
      }
    }
    var el = document.createElement("div");
    el.className = "toast";
    var icon = SN.icons.icon(kind === "bad" ? "alert" : "spark", 18);
    el.innerHTML = icon + "<span></span>";
    el.querySelector("span").textContent = message;
    toastHost.appendChild(el);
    setTimeout(function () {
      el.classList.add("leaving");
      setTimeout(function () { el.remove(); }, 240);
    }, 2600);
  }

  var live = null;
  function announce(message) {
    if (!live) {
      live = document.createElement("div");
      live.className = "sr-only";
      live.setAttribute("aria-live", "polite");
      document.body.appendChild(live);
    }
    live.textContent = "";
    setTimeout(function () { live.textContent = message; }, 30);
  }

  function pageIn(root) {
    if (reduced() || !root) return;
    root.classList.remove("page-enter");
    void root.offsetWidth;
    root.classList.add("page-enter");
  }

  function pop(el) {
    if (!el || reduced()) return;
    el.classList.remove("ill-pop");
    void el.offsetWidth;
    el.classList.add("ill-pop");
  }

  SN.anim = {
    reduced: reduced, observeReveals: observeReveals, countUp: countUp,
    setRing: setRing, setBar: setBar, toast: toast, announce: announce,
    pageIn: pageIn, pop: pop
  };
})(window.SN);
