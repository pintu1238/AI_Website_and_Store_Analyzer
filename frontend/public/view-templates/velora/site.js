/**
 * Velora multipage — countdown, hero slider, carousel drag tracks, PDP helpers.
 */
(function () {
  function bindDragTrack(track, cardSelector) {
    if (!track) return { scrollByDir: function () {} };
    if (track._vsDragBound) return track._vsDragBound;
    var dragging = false;
    var locked = false;
    var startX = 0;
    var startScroll = 0;
    var deltaX = 0;
    var didDrag = false;
    var animating = false;
    var activePointer = null;

    track.style.touchAction = "pan-x pan-y";

    function step() {
      var card = track.querySelector(cardSelector);
      if (!card) return track.clientWidth || 320;
      var styles = window.getComputedStyle(track);
      var gap = parseFloat(styles.columnGap || styles.gap) || 0;
      return card.getBoundingClientRect().width + gap;
    }

    function clamp(i) {
      var n = track.querySelectorAll(cardSelector).length;
      if (!n) return 0;
      return Math.max(0, Math.min(n - 1, i));
    }

    function nearest() {
      var s = step();
      if (!s) return 0;
      return clamp(Math.round(track.scrollLeft / s));
    }

    function slideTo(i, instant) {
      animating = true;
      track.scrollTo({
        left: clamp(i) * step(),
        behavior: instant ? "auto" : "smooth"
      });
      window.setTimeout(function () { animating = false; }, instant ? 40 : 420);
    }

    function scrollByDir(dir) {
      if (animating) return;
      slideTo(nearest() + dir, false);
    }

    var snapTimer = null;
    track.addEventListener("scroll", function () {
      if (dragging || animating) return;
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(function () {
        if (dragging || animating) return;
        slideTo(nearest(), false);
      }, 80);
    }, { passive: true });

    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      if (animating) return;
      if (e.target && e.target.closest && e.target.closest("input, label, select, textarea, button, a")) return;
      dragging = true;
      locked = false;
      didDrag = false;
      deltaX = 0;
      startX = e.clientX;
      startScroll = track.scrollLeft;
      activePointer = e.pointerId;
    });

    track.addEventListener("click", function (e) {
      if (!didDrag) return;
      e.preventDefault();
      e.stopPropagation();
      didDrag = false;
    }, true);

    track.addEventListener("pointermove", function (e) {
      if (!dragging || e.pointerType !== "mouse" || e.pointerId !== activePointer) return;
      var dx = e.clientX - startX;
      if (!locked) {
        if (Math.abs(dx) > 6) {
          locked = true;
          track.classList.add("is-dragging");
          try { track.setPointerCapture(e.pointerId); } catch (_) {}
        } else {
          return;
        }
      }
      deltaX = dx;
      didDrag = Math.abs(dx) > 4;
      track.scrollLeft = startScroll - dx;
    });

    function endDrag(e) {
      if (!dragging) return;
      if (e && activePointer != null && e.pointerId !== activePointer) return;
      var wasLocked = locked;
      dragging = false;
      locked = false;
      track.classList.remove("is-dragging");
      try {
        if (activePointer != null) track.releasePointerCapture(activePointer);
      } catch (_) {}
      activePointer = null;
      if (!wasLocked) {
        deltaX = 0;
        return;
      }
      var s = step() || 320;
      var base = Math.round(startScroll / s);
      var target = Math.abs(deltaX) >= 42
        ? clamp(deltaX < 0 ? base + 1 : base - 1)
        : nearest();
      slideTo(target, false);
      deltaX = 0;
    }

    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);

    var api = { scrollByDir: scrollByDir, slideTo: slideTo, nearest: nearest };
    track._vsDragBound = api;
    return api;
  }

  var announceTrack = document.querySelector("[data-vl-announce-track]");
  if (announceTrack) {
    var announceApi = bindDragTrack(announceTrack, ".vl-announce__slide");
    var announceTimer = setInterval(function () {
      if (announceTrack.classList.contains("is-dragging")) return;
      var n = announceTrack.querySelectorAll(".vl-announce__slide").length;
      if (!n) return;
      var next = (announceApi.nearest() + 1) % n;
      announceApi.slideTo(next, false);
    }, 5500);
    announceTrack.addEventListener("pointerdown", function () {
      clearInterval(announceTimer);
    }, { once: true });
  }

  var heroRoot = document.querySelector("[data-vl-hero-slider]");
  if (heroRoot) {
    var slides = heroRoot.querySelectorAll("[data-vl-hero-slide]");
    var dots = heroRoot.querySelectorAll("[data-vl-hero-dot]");
    var prev = heroRoot.querySelector("[data-vl-hero-prev]");
    var next = heroRoot.querySelector("[data-vl-hero-next]");
    var index = 0;
    var timer;
    var hDragging = false;
    var hLocked = false;
    var hIgnored = false;
    var hStartX = 0;
    var hStartY = 0;
    var hDeltaX = 0;

    function go(i) {
      if (!slides.length) return;
      index = (i + slides.length) % slides.length;
      slides.forEach(function (slide, n) {
        slide.classList.toggle("is-active", n === index);
      });
      dots.forEach(function (dot, n) {
        var on = n === index;
        dot.classList.toggle("is-active", on);
        dot.setAttribute("aria-selected", on ? "true" : "false");
      });
    }

    function startAutoplay() {
      clearInterval(timer);
      timer = setInterval(function () {
        go(index + 1);
      }, 6500);
    }

    go(0);
    startAutoplay();

    if (prev) {
      prev.addEventListener("click", function () {
        go(index - 1);
        startAutoplay();
      });
    }
    if (next) {
      next.addEventListener("click", function () {
        go(index + 1);
        startAutoplay();
      });
    }
    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        go(parseInt(dot.getAttribute("data-vl-hero-dot") || "0", 10) || 0);
        startAutoplay();
      });
    });

    heroRoot.style.touchAction = "pan-y";
    heroRoot.addEventListener("pointerdown", function (e) {
      if (e.target && e.target.closest && e.target.closest("a, button")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      hDragging = true;
      hLocked = false;
      hIgnored = false;
      hDeltaX = 0;
      hStartX = e.clientX;
      hStartY = e.clientY;
    });
    heroRoot.addEventListener("pointermove", function (e) {
      if (!hDragging || hIgnored) return;
      var dx = e.clientX - hStartX;
      var dy = e.clientY - hStartY;
      if (!hLocked) {
        if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) {
          hIgnored = true;
          hDragging = false;
          return;
        }
        if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
          hLocked = true;
        } else {
          return;
        }
      }
      hDeltaX = dx;
    }, { passive: true });
    function endHeroDrag() {
      if (!hDragging && !hLocked) {
        hIgnored = false;
        return;
      }
      var wasLocked = hLocked;
      hDragging = false;
      hLocked = false;
      if (!hIgnored && wasLocked && Math.abs(hDeltaX) >= 48) {
        go(hDeltaX < 0 ? index + 1 : index - 1);
        startAutoplay();
      }
      hDeltaX = 0;
      hIgnored = false;
    }
    heroRoot.addEventListener("pointerup", endHeroDrag);
    heroRoot.addEventListener("pointercancel", endHeroDrag);
  }

  document.querySelectorAll("[data-vs-countdown]").forEach(function (root) {
    var total = (parseInt(root.getAttribute("data-hours") || "8", 10) || 8) * 3600;
    function setUnit(sel, value, pad) {
      var el = root.querySelector(sel);
      if (!el) return;
      var suffix = el.getAttribute("data-suffix") || "";
      var text = pad ? String(value).padStart(2, "0") : String(value);
      el.textContent = text + suffix;
    }
    function tick() {
      if (total < 0) total = 0;
      var d = Math.floor(total / 86400);
      var h = Math.floor((total % 86400) / 3600);
      var m = Math.floor((total % 3600) / 60);
      var s = total % 60;
      setUnit("[data-d]", d, false);
      setUnit("[data-h]", h, true);
      setUnit("[data-m]", m, true);
      setUnit("[data-s]", s, true);
      total -= 1;
    }
    tick();
    setInterval(tick, 1000);
  });

  document.querySelectorAll("[data-vs-gallery]").forEach(function (gallery) {
    var stage = gallery.querySelector("[data-vs-gallery-stage]");
    var caption = gallery.querySelector("[data-vs-gallery-caption]");
    var thumbs = gallery.querySelectorAll("[data-vs-gallery-thumb]");
    var prevBtn = gallery.querySelector("[data-vs-gallery-prev]");
    var nextBtn = gallery.querySelector("[data-vs-gallery-next]");
    var index = 0;

    function go(i) {
      if (!thumbs.length) return;
      index = (i + thumbs.length) % thumbs.length;
      if (stage) stage.setAttribute("data-view", String(index));
      thumbs.forEach(function (thumb, n) {
        thumb.classList.toggle("is-active", n === index);
      });
      var active = thumbs[index];
      var photo = gallery.querySelector("[data-vs-gallery-photo]");
      if (photo && active) {
        var src = active.getAttribute("data-src");
        if (src) photo.setAttribute("src", src);
      }
      if (caption && active) {
        caption.textContent = active.getAttribute("data-caption") || "";
      }
    }

    thumbs.forEach(function (thumb) {
      thumb.addEventListener("click", function () {
        go(parseInt(thumb.getAttribute("data-index") || "0", 10) || 0);
      });
    });
    if (prevBtn) prevBtn.addEventListener("click", function () { go(index - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(index + 1); });
  });

  var bundle = document.querySelector("[data-vs-bundle]");
  if (bundle) {
    var atc = document.querySelector("[data-vs-atc]");
    var buyNow = document.querySelector("[data-vs-buy-now]");
    var priceDisplay = document.querySelector("[data-vs-price-display]");
    var compareDisplay = document.querySelector("[data-vs-compare-display]");
    var stickyPrice = document.querySelector("[data-vs-sticky-price]");
    var stickyAtc = document.querySelector("[data-vs-sticky-atc]");
    var options = bundle.querySelectorAll(".vs-bundle__option");

    function formatInr(n) {
      return "₹" + Number(n).toLocaleString("en-IN");
    }

    function syncBundle() {
      var checked = bundle.querySelector('input[type="radio"]:checked');
      if (!checked) return;
      var price = checked.getAttribute("data-price") || "2499";
      var compare = checked.getAttribute("data-compare") || "";
      var label = checked.getAttribute("data-label") || formatInr(price);
      options.forEach(function (opt) {
        opt.classList.toggle("is-selected", opt.contains(checked));
      });
      if (atc) atc.textContent = "Add to bag — " + label;
      if (buyNow) buyNow.textContent = "Buy now — " + label;
      if (priceDisplay) priceDisplay.textContent = label;
      if (compareDisplay && compare) compareDisplay.textContent = formatInr(compare);
      if (stickyPrice) stickyPrice.textContent = label + " · Tailored Blazer";
      if (stickyAtc) stickyAtc.textContent = "Add to bag";
    }

    bundle.addEventListener("change", syncBundle);
    syncBundle();
  }

  var stickyBar = document.querySelector(".vl-sticky-atc, .vs-sticky-atc");
  var pdpBuy = document.querySelector("[data-vs-atc]");
  if (stickyBar && pdpBuy) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          stickyBar.classList.toggle("is-visible", !entry.isIntersecting);
        });
      },
      { root: null, threshold: 0, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(pdpBuy);
  }

  document.querySelectorAll("[data-vl-carousel]").forEach(function (root) {
    var track = root.querySelector("[data-vl-carousel-track]");
    var cardSel = root.getAttribute("data-vl-carousel-card") || ".vl-pcard, .vl-cat, .vl-swatch-card, .vl-style-card, .vl-say-card, .vl-look-card";
    var api = bindDragTrack(track, cardSel);
    var prevBtn = root.querySelector("[data-vl-carousel-prev]");
    var nextBtn = root.querySelector("[data-vl-carousel-next]");
    if (prevBtn) prevBtn.addEventListener("click", function () { api.scrollByDir(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { api.scrollByDir(1); });
  });

  var reviewsTrack = document.querySelector("[data-vs-reviews-track]");
  if (reviewsTrack) {
    var reviewsApi = bindDragTrack(reviewsTrack, ".vs-athlete__card, .vl-say-card, .vl-love-card");
    var rPrev = document.querySelector("[data-vs-reviews-prev]");
    var rNext = document.querySelector("[data-vs-reviews-next]");
    if (rPrev) rPrev.addEventListener("click", function () { reviewsApi.scrollByDir(-1); });
    if (rNext) rNext.addEventListener("click", function () { reviewsApi.scrollByDir(1); });
  }

  document.querySelectorAll("[data-vs-wishlist]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var pressed = btn.getAttribute("aria-pressed") === "true";
      btn.setAttribute("aria-pressed", pressed ? "false" : "true");
      btn.classList.toggle("is-saved", !pressed);
      if (btn.classList.contains("vs-wish-btn")) {
        btn.textContent = pressed ? "♡ Wishlist" : "♥ Saved";
      }
    });
  });

  document.querySelectorAll("[data-vs-swatches]").forEach(function (group) {
    group.querySelectorAll("[data-vs-swatch]").forEach(function (swatch) {
      swatch.addEventListener("click", function () {
        group.querySelectorAll("[data-vs-swatch]").forEach(function (s) {
          s.classList.remove("is-selected");
          s.setAttribute("aria-pressed", "false");
        });
        swatch.classList.add("is-selected");
        swatch.setAttribute("aria-pressed", "true");
      });
    });
  });

  document.querySelectorAll("[data-vs-sizes]").forEach(function (group) {
    group.querySelectorAll("[data-vs-size]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        group.querySelectorAll("[data-vs-size]").forEach(function (c) {
          c.classList.remove("is-selected");
          c.setAttribute("aria-pressed", "false");
        });
        chip.classList.add("is-selected");
        chip.setAttribute("aria-pressed", "true");
      });
    });
  });
})();