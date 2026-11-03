/**
 * Scroll to #vs-{code} and briefly highlight the section.
 * Retries after layout/images settle.
 */
(function () {
  function resolveTarget(hash) {
    if (!hash || hash.length < 2) return null;
    var key = hash.charAt(0) === "#" ? hash.slice(1) : hash;
    var el = document.getElementById(key);
    if (el) return el;
    try {
      el = document.querySelector(hash.charAt(0) === "#" ? hash : "#" + key);
    } catch (e) {
      el = null;
    }
    return el;
  }

  function clearTargets() {
    document.querySelectorAll(".vs-section.is-target").forEach(function (n) {
      n.classList.remove("is-target");
    });
  }

  function go() {
    var el = resolveTarget(location.hash);
    if (!el) return;
    clearTargets();
    el.classList.add("is-target");
    el.scrollIntoView({ block: "start", behavior: "smooth" });
    window.setTimeout(function () {
      el.classList.remove("is-target");
    }, 2500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", go);
  } else {
    go();
  }
  window.addEventListener("load", function () {
    window.setTimeout(go, 80);
    window.setTimeout(go, 400);
    window.setTimeout(go, 1200);
  });
  window.addEventListener("hashchange", go);
})();
