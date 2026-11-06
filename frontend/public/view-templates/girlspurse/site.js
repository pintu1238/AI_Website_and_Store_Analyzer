/**
 * Girls Purse multipage — countdown, hero slider, carousel drag tracks, PDP helpers.
 */
(function () {
  function bindDragTrack(track, cardSelector) {
    if (!track) return { scrollByDir: function () {}, slideTo: function () {}, nearest: function () { return 0; } };
    if (track._vsDragBound) return track._vsDragBound;
    var dragging = false;
    var locked = false;
    var startX = 0;
    var startY = 0;
    var startScroll = 0;
    var deltaX = 0;
    var didDrag = false;
    var animating = false;
    var activePointer = null;
    var axisLocked = "";

    track.classList.add("vl-slide-track");
    track.style.touchAction = "pan-x pan-y";
    track.style.cursor = "grab";

    function step() {
      var card = track.querySelector(cardSelector);
      if (!card) return Math.max(160, track.clientWidth * 0.7);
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

    function isBlockedTarget(el) {
      if (!el || !el.closest) return false;
      if (el.closest("input, label, select, textarea, [data-vl-no-drag]")) return true;
      /* Allow drag on cards/links; block only explicit slider nav controls */
      if (el.closest("[data-vl-carousel-prev], [data-vl-carousel-next], [data-vs-reviews-prev], [data-vs-reviews-next], [data-vl-wear-prev], [data-vl-wear-next], [data-vs-gallery-prev], [data-vs-gallery-next], .vl-hero__nav, .vl-colour-rail__btn, .vl-wear__arrow, .vs-gallery__nav, .vl-pdp-say__btn, .gp-bs__nav, .gp-bs__heart, .gp-bs__add")) {
        return true;
      }
      return false;
    }

    var snapTimer = null;
    track.addEventListener("scroll", function () {
      if (dragging || animating) return;
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(function () {
        if (dragging || animating) return;
        slideTo(nearest(), false);
      }, 90);
    }, { passive: true });

    track.addEventListener("pointerdown", function (e) {
      if (e.button != null && e.button !== 0) return;
      if (animating) return;
      if (isBlockedTarget(e.target)) return;
      dragging = true;
      locked = false;
      didDrag = false;
      axisLocked = "";
      deltaX = 0;
      startX = e.clientX;
      startY = e.clientY;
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
      if (!dragging || e.pointerId !== activePointer) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;

      if (!axisLocked) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        axisLocked = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
        if (axisLocked === "y") {
          dragging = false;
          locked = false;
          activePointer = null;
          return;
        }
        locked = true;
        track.classList.add("is-dragging");
        track.style.cursor = "grabbing";
        try { track.setPointerCapture(e.pointerId); } catch (_) {}
      }

      if (axisLocked !== "x") return;
      e.preventDefault();
      deltaX = dx;
      didDrag = Math.abs(dx) > 5;
      track.scrollLeft = startScroll - dx;
    }, { passive: false });

    function endDrag(e) {
      if (!dragging && !locked) return;
      if (e && activePointer != null && e.pointerId !== activePointer) return;
      var wasLocked = locked;
      dragging = false;
      locked = false;
      axisLocked = "";
      track.classList.remove("is-dragging");
      track.style.cursor = "grab";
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
      var target = Math.abs(deltaX) >= 40
        ? clamp(deltaX < 0 ? base + 1 : base - 1)
        : nearest();
      slideTo(target, false);
      deltaX = 0;
    }

    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("lostpointercapture", endDrag);

    var api = { scrollByDir: scrollByDir, slideTo: slideTo, nearest: nearest };
    track._vsDragBound = api;
    return api;
  }

  function wireSlideSection(rootOrTrack, opts) {
    opts = opts || {};
    var root = rootOrTrack;
    var track = opts.track
      || (root && root.matches && root.matches("[data-vl-carousel-track], [data-vl-slide-track], [data-vs-reviews-track], [data-vl-wear-track], [data-vs-looks-track], [data-vl-related-track]")
        ? root
        : null)
      || (root && root.querySelector
        ? root.querySelector("[data-vl-carousel-track], [data-vl-slide-track], [data-vs-reviews-track], [data-vl-wear-track], [data-vs-looks-track], [data-vl-related-track]")
        : null);
    if (!track) return null;
    var cardSel = opts.card
      || (root && root.getAttribute && root.getAttribute("data-vl-carousel-card"))
      || (track.getAttribute && track.getAttribute("data-vl-slide-card"))
      || ".vl-pcard, .vl-cat, .vl-swatch-card, .vl-style-card, .vl-say-card, .vl-look-card, .vl-flash-look, .vl-colour-card, .vl-pdp-say__card, .vl-wear__card, .vl-pdp-looks__card, .vl-rel-card, .vl-say__avatar";
    var api = bindDragTrack(track, cardSel);
    var scope = root && root.querySelector ? root : track.parentElement;
    if (scope) {
      var prevBtn = scope.querySelector(opts.prev || "[data-vl-carousel-prev], [data-vs-reviews-prev], [data-vl-wear-prev], [data-vl-slide-prev]");
      var nextBtn = scope.querySelector(opts.next || "[data-vl-carousel-next], [data-vs-reviews-next], [data-vl-wear-next], [data-vl-slide-next]");
      if (prevBtn && !prevBtn._vsSlideWired) {
        prevBtn._vsSlideWired = true;
        prevBtn.addEventListener("click", function () { api.scrollByDir(-1); });
      }
      if (nextBtn && !nextBtn._vsSlideWired) {
        nextBtn._vsSlideWired = true;
        nextBtn.addEventListener("click", function () { api.scrollByDir(1); });
      }
    }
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

  document.querySelectorAll("[data-gp-sale-timer]").forEach(function (root) {
    if (root.dataset.bound === "true") return;
    root.dataset.bound = "true";
    var endRaw = root.getAttribute("data-end");
    if (!endRaw) return;
    var end = new Date(endRaw.replace(/\s+/g, ""));
    if (Number.isNaN(end.getTime())) return;
    var timeEl = root.querySelector("[data-gp-sale-time]");
    if (!timeEl) return;
    var pad = function (n) {
      return String(Math.max(0, n)).padStart(2, "0");
    };
    function tick() {
      var diff = Math.max(0, end.getTime() - Date.now());
      var total = Math.floor(diff / 1000);
      var d = Math.floor(total / 86400);
      var h = Math.floor((total % 86400) / 3600);
      var m = Math.floor((total % 3600) / 60);
      var s = total % 60;
      timeEl.textContent = d + "d " + h + "h " + pad(m) + "m " + pad(s) + "s";
    }
    tick();
    setInterval(tick, 1000);
  });

  document.querySelectorAll("[data-gp-pick]").forEach(function (root) {
    if (root.dataset.bound === "true") return;
    root.dataset.bound = "true";
    var headerTimer = document.querySelector("[data-gp-sale-timer]");
    var endRaw =
      (headerTimer && headerTimer.getAttribute("data-end")) || root.getAttribute("data-end") || "";
    endRaw = endRaw.trim().replace(/\s+/g, "");
    if (!endRaw) return;
    var end = new Date(endRaw);
    if (Number.isNaN(end.getTime())) return;
    var dEl = root.querySelector("[data-gp-pick-d]");
    var hEl = root.querySelector("[data-gp-pick-h]");
    var mEl = root.querySelector("[data-gp-pick-m]");
    var sEl = root.querySelector("[data-gp-pick-s]");
    if (!dEl || !hEl || !mEl || !sEl) return;
    var pad = function (n) {
      return String(Math.max(0, n)).padStart(2, "0");
    };
    function tick() {
      var diff = Math.max(0, end.getTime() - Date.now());
      var total = Math.floor(diff / 1000);
      dEl.textContent = String(Math.floor(total / 86400));
      hEl.textContent = pad(Math.floor((total % 86400) / 3600));
      mEl.textContent = pad(Math.floor((total % 3600) / 60));
      sEl.textContent = pad(total % 60);
    }
    tick();
    setInterval(tick, 1000);
  });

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
    var track = gallery.querySelector("[data-vs-gallery-track]") || gallery.querySelector(".vs-gallery__track");
    var thumbs = gallery.querySelectorAll("[data-vs-gallery-thumb]");
    var prevBtn = gallery.querySelector("[data-vs-gallery-prev]");
    var nextBtn = gallery.querySelector("[data-vs-gallery-next]");
    var index = 0;
    var animating = false;

    function scrollActiveIntoView(instant) {
      if (!track || !thumbs[index]) return;
      var thumb = thumbs[index];
      var left = thumb.offsetLeft - (track.clientWidth - thumb.offsetWidth) / 2;
      track.scrollTo({
        left: Math.max(0, left),
        behavior: instant ? "auto" : "smooth"
      });
    }

    function go(i, instant) {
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
        photo.setAttribute("alt", active.getAttribute("data-caption") || "Zip Hoodie");
      }
      if (caption && active) {
        caption.textContent = active.getAttribute("data-caption") || "";
      }
      scrollActiveIntoView(!!instant);
    }

    function stepDir(dir) {
      if (animating) return;
      animating = true;
      go(index + dir, false);
      window.setTimeout(function () { animating = false; }, 380);
    }

    thumbs.forEach(function (thumb) {
      thumb.addEventListener("click", function (e) {
        if (track && track._vsThumbDragged) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        go(parseInt(thumb.getAttribute("data-index") || "0", 10) || 0);
      });
    });
    if (prevBtn) prevBtn.addEventListener("click", function () { stepDir(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { stepDir(1); });

    /* Mouse drag + finger swipe on thumbnail track */
    if (track) {
      var dragging = false;
      var locked = false;
      var startX = 0;
      var startScroll = 0;
      var deltaX = 0;
      var pointerId = null;
      track._vsThumbDragged = false;

      track.addEventListener("pointerdown", function (e) {
        if (e.button != null && e.button !== 0) return;
        dragging = true;
        locked = false;
        track._vsThumbDragged = false;
        deltaX = 0;
        startX = e.clientX;
        startScroll = track.scrollLeft;
        pointerId = e.pointerId;
        try { track.setPointerCapture(e.pointerId); } catch (_) {}
      });

      track.addEventListener("pointermove", function (e) {
        if (!dragging || e.pointerId !== pointerId) return;
        var dx = e.clientX - startX;
        if (!locked) {
          if (Math.abs(dx) < 8) return;
          locked = true;
          track.classList.add("is-dragging");
          track._vsThumbDragged = true;
        }
        deltaX = dx;
        track.scrollLeft = startScroll - dx;
      });

      function endThumbDrag(e) {
        if (!dragging) return;
        if (e && pointerId != null && e.pointerId !== pointerId) return;
        var wasLocked = locked;
        dragging = false;
        locked = false;
        track.classList.remove("is-dragging");
        try {
          if (pointerId != null) track.releasePointerCapture(pointerId);
        } catch (_) {}
        pointerId = null;
        if (!wasLocked) {
          track._vsThumbDragged = false;
          return;
        }
        var thumbW = thumbs[0] ? thumbs[0].offsetWidth + 8 : 80;
        var target = Math.round(track.scrollLeft / thumbW);
        target = Math.max(0, Math.min(thumbs.length - 1, target));
        if (Math.abs(deltaX) >= 36) {
          target = deltaX < 0
            ? Math.min(thumbs.length - 1, Math.round(startScroll / thumbW) + 1)
            : Math.max(0, Math.round(startScroll / thumbW) - 1);
        }
        go(target, false);
        window.setTimeout(function () { track._vsThumbDragged = false; }, 40);
      }

      track.addEventListener("pointerup", endThumbDrag);
      track.addEventListener("pointercancel", endThumbDrag);
    }

    /* Swipe main photo left/right (mouse + finger) */
    if (stage) {
      var sDragging = false;
      var sStartX = 0;
      var sDelta = 0;
      var sPointer = null;
      stage.addEventListener("pointerdown", function (e) {
        if (e.button != null && e.button !== 0) return;
        if (e.target && e.target.closest && e.target.closest("button, a")) return;
        sDragging = true;
        sStartX = e.clientX;
        sDelta = 0;
        sPointer = e.pointerId;
        try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      });
      stage.addEventListener("pointermove", function (e) {
        if (!sDragging || e.pointerId !== sPointer) return;
        sDelta = e.clientX - sStartX;
      });
      function endStageSwipe(e) {
        if (!sDragging) return;
        if (e && sPointer != null && e.pointerId !== sPointer) return;
        sDragging = false;
        try {
          if (sPointer != null) stage.releasePointerCapture(sPointer);
        } catch (_) {}
        sPointer = null;
        if (Math.abs(sDelta) < 48) return;
        stepDir(sDelta < 0 ? 1 : -1);
      }
      stage.addEventListener("pointerup", endStageSwipe);
      stage.addEventListener("pointercancel", endStageSwipe);
    }

    go(0, true);
  });

  var bundle = document.querySelector("[data-vs-bundle]");
  if (bundle) {
    var atc = document.querySelector("[data-vs-atc]");
    var buyNow = document.querySelector("[data-vs-buy-now]");
    var priceDisplay = document.querySelector("[data-vs-price-display]");
    var compareDisplay = document.querySelector("[data-vs-compare-display]");
    var saveDisplay = document.querySelector("[data-vs-save-display]");
    var stickyPrice = document.querySelector("[data-vs-sticky-price]");
    var stickyCompare = document.querySelector("[data-vs-sticky-compare]");
    var stickySave = document.querySelector("[data-vs-sticky-save]");
    var stickyAtc = document.querySelector("[data-vs-sticky-atc]");
    var options = bundle.querySelectorAll(".vl-pdp-pack, .vs-bundle__option");

    function formatInr(n) {
      return "₹" + Number(n).toLocaleString("en-IN");
    }

    function syncBundle() {
      var checked = bundle.querySelector('input[type="radio"]:checked');
      if (!checked) return;
      var price = checked.getAttribute("data-price") || "2099";
      var compare = checked.getAttribute("data-compare") || "";
      var label = checked.getAttribute("data-label") || formatInr(price);
      var save = checked.getAttribute("data-save") || "Save 38%";
      options.forEach(function (opt) {
        opt.classList.toggle("is-selected", opt.contains(checked));
      });
      if (atc) atc.textContent = "Add to bag";
      if (buyNow) buyNow.textContent = "Buy now";
      if (priceDisplay) priceDisplay.textContent = label;
      if (compareDisplay && compare) compareDisplay.textContent = formatInr(compare);
      if (saveDisplay) saveDisplay.textContent = save;
      if (stickyPrice) stickyPrice.textContent = label;
      if (stickyCompare && compare) stickyCompare.textContent = formatInr(compare);
      if (stickySave) stickySave.textContent = save;
      if (stickyAtc) stickyAtc.textContent = "Add to cart";
    }

    bundle.addEventListener("change", syncBundle);
    syncBundle();
  }

  var stickyBar = document.querySelector(".vl-pdp-sticky, .vl-sticky-atc, .vs-sticky-atc");
  var pdpBuy = document.querySelector("[data-vs-atc]");
  if (stickyBar && pdpBuy) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var visible = !entry.isIntersecting;
          stickyBar.classList.toggle("is-visible", visible);
          stickyBar.setAttribute("aria-hidden", visible ? "false" : "true");
        });
      },
      { root: null, threshold: 0, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(pdpBuy);
  }

  /* All horizontal slide sections — mouse drag + finger swipe */
  document.querySelectorAll("[data-vl-carousel]").forEach(function (root) {
    wireSlideSection(root);
  });

  document.querySelectorAll("[data-gp-bestsellers], [data-gp-new-arrival]").forEach(function (root) {
    var track = root.querySelector("[data-vl-carousel-track]");
    var bar = root.querySelector("[data-gp-bs-meter-bar]");
    var prev = root.querySelector("[data-vl-carousel-prev]");
    var next = root.querySelector("[data-vl-carousel-next]");
    if (!track) return;

    function syncMeter() {
      if (!bar) return;
      var max = track.scrollWidth - track.clientWidth;
      var p = max > 0 ? track.scrollLeft / max : 0;
      bar.style.width = (18 + p * 82) + "%";
    }

    function syncNav() {
      var max = track.scrollWidth - track.clientWidth;
      var left = track.scrollLeft;
      if (prev) prev.disabled = left <= 2;
      if (next) next.disabled = max <= 2 || left >= max - 2;
    }

    function onScroll() {
      syncMeter();
      syncNav();
    }

    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
  });

  document.querySelectorAll("[data-vl-slide], [data-vl-slide-track], [data-vs-reviews-track], [data-vl-wear-track], [data-vs-looks-track], [data-vl-related-track]").forEach(function (el) {
    wireSlideSection(el.closest("[data-vl-slide], [data-vl-carousel], [data-vl-wear], [data-vl-looks], [data-vl-related], [data-vl-say]") || el, {
      card: el.getAttribute("data-vl-slide-card") || undefined
    });
  });

  document.querySelectorAll("[data-vl-say]").forEach(function (root) {
    var quoteEl = root.querySelector("[data-vl-say-quote]");
    var nameEl = root.querySelector("[data-vl-say-name]");
    var avatars = root.querySelector("[data-vl-say-avatars]");
    if (!avatars) return;
    var originals = Array.prototype.slice.call(avatars.querySelectorAll("[data-vl-say-tab]"));
    var n = originals.length;
    if (!n) return;

    function tag(btn, index, copy) {
      btn.setAttribute("data-vl-i", String(index));
      btn.setAttribute("data-vl-copy", String(copy));
    }

    originals.forEach(function (btn, i) { tag(btn, i, 1); });

    function makeClone(btn, index, copy) {
      var clone = btn.cloneNode(true);
      clone.classList.remove("is-active");
      clone.setAttribute("aria-selected", "false");
      clone.setAttribute("aria-hidden", "true");
      clone.setAttribute("tabindex", "-1");
      clone.setAttribute("data-vl-say-clone", "1");
      tag(clone, index, copy);
      return clone;
    }

    var first = originals[0];
    originals.forEach(function (btn, i) {
      avatars.insertBefore(makeClone(btn, i, 0), first);
    });
    originals.forEach(function (btn, i) {
      avatars.appendChild(makeClone(btn, i, 2));
    });

    var activeIndex = 0;
    originals.forEach(function (btn, i) {
      if (btn.classList.contains("is-active")) activeIndex = i;
    });
    var activeCopy = 1;
    var moveToken = 0;
    var timer = 0;
    var paused = false;
    var ignoreClick = false;
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function buttonAt(copy, index) {
      return avatars.querySelector('[data-vl-copy="' + copy + '"][data-vl-i="' + index + '"]');
    }

    function paint(copy, index) {
      Array.prototype.forEach.call(avatars.querySelectorAll("[data-vl-say-tab]"), function (btn) {
        var on = btn.getAttribute("data-vl-copy") === String(copy) && btn.getAttribute("data-vl-i") === String(index);
        btn.classList.toggle("is-active", on);
        if (btn.getAttribute("data-vl-copy") === "1" && !btn.hasAttribute("data-vl-say-clone")) {
          btn.setAttribute("aria-selected", btn.getAttribute("data-vl-i") === String(index) ? "true" : "false");
        }
      });
      var src = originals[index];
      if (!src) return;
      var quote = src.getAttribute("data-quote") || "";
      var person = src.getAttribute("data-name") || "";
      if (quoteEl) quoteEl.textContent = "“" + quote + "”";
      if (nameEl) nameEl.textContent = person ? "— " + person : "";
    }

    function center(copy, index, behavior) {
      var el = buttonAt(copy, index);
      if (!el) return;
      var elRect = el.getBoundingClientRect();
      var trackRect = avatars.getBoundingClientRect();
      var delta = (elRect.left + elRect.width / 2) - (trackRect.left + trackRect.width / 2);
      var left = avatars.scrollLeft + delta;
      if (behavior === "auto") {
        var prev = avatars.style.scrollBehavior;
        avatars.style.scrollBehavior = "auto";
        avatars.scrollLeft = left;
        avatars.style.scrollBehavior = prev;
        return;
      }
      avatars.scrollTo({ left: left, behavior: "smooth" });
    }

    function settleToMiddle(token, index, fromCopy) {
      if (token !== moveToken || fromCopy === 1) return;
      var from = buttonAt(fromCopy, index);
      var mid = buttonAt(1, index);
      if (!from || !mid) return;
      var delta = mid.offsetLeft - from.offsetLeft;
      avatars.style.scrollBehavior = "auto";
      avatars.scrollLeft += delta;
      activeCopy = 1;
      paint(1, index);
      requestAnimationFrame(function () {
        avatars.style.scrollBehavior = "";
      });
    }

    function go(index, dir, behavior) {
      index = ((index % n) + n) % n;
      var copy = 1;
      if (dir > 0 && activeIndex === n - 1 && index === 0) copy = Math.min(2, activeCopy + 1);
      else if (dir < 0 && activeIndex === 0 && index === n - 1) copy = Math.max(0, activeCopy - 1);
      else if (dir !== 0) copy = activeCopy;
      if (behavior === "auto") copy = 1;
      var token = ++moveToken;
      activeIndex = index;
      activeCopy = copy;
      paint(copy, index);
      center(copy, index, behavior || "smooth");
      if (copy === 1) return;
      var fromCopy = copy;
      if ("onscrollend" in window) {
        var onEnd = function () {
          avatars.removeEventListener("scrollend", onEnd);
          settleToMiddle(token, index, fromCopy);
        };
        avatars.addEventListener("scrollend", onEnd);
      } else {
        window.setTimeout(function () { settleToMiddle(token, index, fromCopy); }, behavior === "auto" ? 40 : 520);
      }
    }

    function startLoop() {
      window.clearInterval(timer);
      if (reduceMotion || n < 2) return;
      timer = window.setInterval(function () {
        if (paused || document.hidden) return;
        go(activeIndex + 1, 1, "smooth");
      }, 3200);
    }

    avatars.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-vl-say-tab]");
      if (!btn || !avatars.contains(btn) || ignoreClick) {
        ignoreClick = false;
        return;
      }
      var index = parseInt(btn.getAttribute("data-vl-i"), 10);
      var copy = parseInt(btn.getAttribute("data-vl-copy"), 10);
      if (isNaN(index) || isNaN(copy)) return;
      var token = ++moveToken;
      activeIndex = index;
      activeCopy = copy;
      paint(copy, index);
      center(copy, index, "smooth");
      if (copy !== 1) {
        var onEnd = function () {
          avatars.removeEventListener("scrollend", onEnd);
          settleToMiddle(token, index, copy);
        };
        if ("onscrollend" in window) avatars.addEventListener("scrollend", onEnd);
        else window.setTimeout(function () { settleToMiddle(token, index, copy); }, 520);
      }
      paused = true;
      window.setTimeout(function () { paused = false; }, 3600);
      startLoop();
    });

    var dragX = 0;
    var dragOn = false;
    avatars.addEventListener("pointerdown", function (e) {
      if (e.button != null && e.button !== 0) return;
      dragOn = true;
      ignoreClick = false;
      dragX = e.clientX;
      paused = true;
    });
    avatars.addEventListener("pointerup", function (e) {
      if (!dragOn) return;
      dragOn = false;
      var dx = e.clientX - dragX;
      if (Math.abs(dx) > 36) {
        ignoreClick = true;
        go(activeIndex + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, "smooth");
      }
      window.setTimeout(function () { paused = false; }, 2800);
    });
    avatars.addEventListener("pointercancel", function () {
      dragOn = false;
      window.setTimeout(function () { paused = false; }, 2800);
    });

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) startLoop();
    });

    requestAnimationFrame(function () {
      go(activeIndex, 0, "auto");
      startLoop();
    });
  });

  var reviewsTrack = document.querySelector("[data-vs-reviews-track]");
  if (reviewsTrack) {
    wireSlideSection(reviewsTrack.closest(".vl-pdp-say") || reviewsTrack, {
      track: reviewsTrack,
      card: ".vl-pdp-say__card, .vs-athlete__card, .vl-say-card, .vl-love-card",
      prev: "[data-vs-reviews-prev]",
      next: "[data-vs-reviews-next]"
    });
  }

  /* How she wears carousel (live Velora pdp-brand) */
  var wear = document.querySelector("[data-vl-wear]");
  if (wear) {
    wireSlideSection(wear, {
      track: wear.querySelector("[data-vl-wear-track]"),
      card: ".vl-wear__card",
      prev: "[data-vl-wear-prev]",
      next: "[data-vl-wear-next]"
    });
  }

  /* Lifestyle look videos strip */
  var looks = document.querySelector("[data-vl-looks]");
  if (looks) {
    wireSlideSection(looks, {
      track: looks.querySelector("[data-vs-looks-track]") || looks.querySelector(".vl-pdp-looks__grid"),
      card: ".vl-pdp-looks__card"
    });
  }

  /* Related products horizontal rail */
  var related = document.querySelector("[data-vl-related]");
  if (related) {
    wireSlideSection(related, {
      track: related.querySelector("[data-vl-related-track]") || related.querySelector(".vl-related__grid"),
      card: ".vl-rel-card",
      prev: "[data-vl-slide-prev]",
      next: "[data-vl-slide-next]"
    });
  }

  /* Shop-the-look / style rows on home */
  document.querySelectorAll("[data-vl-style-row]").forEach(function (row) {
    wireSlideSection(row, {
      track: row,
      card: ".vl-style-card"
    });
  });

  /* Review customer photos — show 6, expand rest via +more */
  var reviewPhotos = document.querySelector("[data-vl-review-photos]");
  if (reviewPhotos) {
    var moreBtn = reviewPhotos.querySelector("[data-vl-review-photos-more]");
    var extras = reviewPhotos.querySelectorAll(".vs-jdgm__photo.is-extra");
    if (moreBtn && extras.length) {
      moreBtn.textContent = "+" + extras.length + " more";
      moreBtn.addEventListener("click", function () {
        var expanded = reviewPhotos.classList.toggle("is-expanded");
        extras.forEach(function (el) {
          el.hidden = !expanded;
        });
        moreBtn.textContent = expanded ? "Show less" : "+" + extras.length + " more";
      });
    }
  }

  /* Write a review modal */
  var reviewModal = document.querySelector("[data-vl-review-modal]");
  if (reviewModal) {
    var openers = document.querySelectorAll("[data-vl-review-open]");
    var closers = reviewModal.querySelectorAll("[data-vl-review-close]");
    var starBtns = reviewModal.querySelectorAll("[data-vl-review-stars] [data-star]");
    var form = reviewModal.querySelector("[data-vl-review-form]");
    var rating = 5;

    function setStars(n) {
      rating = n;
      starBtns.forEach(function (btn) {
        var v = parseInt(btn.getAttribute("data-star") || "0", 10);
        var on = v <= n;
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-checked", on && v === n ? "true" : "false");
      });
    }

    function openModal() {
      reviewModal.hidden = false;
      document.body.style.overflow = "hidden";
      var first = reviewModal.querySelector("input[name='name']");
      if (first) first.focus();
    }

    function closeModal() {
      reviewModal.hidden = true;
      document.body.style.overflow = "";
    }

    openers.forEach(function (btn) {
      btn.addEventListener("click", openModal);
    });
    closers.forEach(function (el) {
      el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !reviewModal.hidden) closeModal();
    });
    starBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setStars(parseInt(btn.getAttribute("data-star") || "5", 10));
      });
    });
    setStars(5);
    if (form) {
      form.addEventListener("submit", function () {
        var submit = form.querySelector(".vl-review-modal__submit");
        if (submit) {
          submit.textContent = "Thanks!";
          submit.classList.add("is-done");
        }
        setTimeout(closeModal, 700);
        setTimeout(function () {
          form.reset();
          setStars(5);
          if (submit) {
            submit.textContent = "Submit review";
            submit.classList.remove("is-done");
          }
        }, 900);
      });
    }
  }

  /* PDP lifestyle look videos — muted autoplay when visible */
  document.querySelectorAll("[data-vl-looks] video").forEach(function (vid) {
    var play = function () {
      var p = vid.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
    };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) play();
            else vid.pause();
          });
        },
        { threshold: 0.35 }
      );
      io.observe(vid);
    } else {
      play();
    }
  });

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

  document.querySelectorAll("[data-gp-bags-menu]").forEach(function (root) {
    if (root.getAttribute("data-gp-bags-bound") === "true") return;
    root.setAttribute("data-gp-bags-bound", "true");
    var trigger = root.querySelector("[data-gp-bags-trigger]");
    var panel = root.querySelector("[data-gp-bags-panel]");
    if (!trigger || !panel) return;

    function setOpen(open) {
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      trigger.classList.toggle("is-open", open);
      if (open) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
      root.classList.toggle("is-open", open);
    }

  function closeAllBags(exceptRoot) {
      document.querySelectorAll("[data-gp-bags-menu].is-open").forEach(function (other) {
        if (exceptRoot && other === exceptRoot) return;
        var t = other.querySelector("[data-gp-bags-trigger]");
        var p = other.querySelector("[data-gp-bags-panel]");
        if (!t || !p) return;
        t.setAttribute("aria-expanded", "false");
        t.classList.remove("is-open");
        p.setAttribute("hidden", "");
        other.classList.remove("is-open");
      });
    }

    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var open = trigger.getAttribute("aria-expanded") === "true";
      if (open) setOpen(false);
      else {
        closeAllBags(root);
        setOpen(true);
      }
    });
    panel.addEventListener("click", function (e) {
      e.stopPropagation();
    });
  });

  document.addEventListener("click", function (e) {
    if (e.target instanceof Element && e.target.closest("[data-gp-bags-menu]")) return;
    document.querySelectorAll("[data-gp-bags-menu].is-open").forEach(function (root) {
      var trigger = root.querySelector("[data-gp-bags-trigger]");
      var panel = root.querySelector("[data-gp-bags-panel]");
      if (!trigger || !panel) return;
      trigger.setAttribute("aria-expanded", "false");
      trigger.classList.remove("is-open");
      panel.setAttribute("hidden", "");
      root.classList.remove("is-open");
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    document.querySelectorAll("[data-gp-bags-menu].is-open").forEach(function (root) {
      var trigger = root.querySelector("[data-gp-bags-trigger]");
      var panel = root.querySelector("[data-gp-bags-panel]");
      if (!trigger || !panel) return;
      trigger.setAttribute("aria-expanded", "false");
      trigger.classList.remove("is-open");
      panel.setAttribute("hidden", "");
      root.classList.remove("is-open");
    });
  });

  document.querySelectorAll(".vl-header").forEach(function (header) {
    var nav = header.querySelector(".vl-nav");
    var bar = header.querySelector(".gp-header__bar") || header.querySelector(".vs-header__bar");
    var brand = header.querySelector(".vl-brand");
    if (brand && !brand.getAttribute("aria-label")) brand.setAttribute("aria-label", "Girls Purse");
    if (!nav || !bar || header.querySelector("[data-vl-menu]")) return;
    var menuBtn = document.createElement("button");
    menuBtn.type = "button";
    menuBtn.className = "vl-menu";
    menuBtn.setAttribute("data-vl-menu", "");
    menuBtn.setAttribute("aria-label", "Menu");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.innerHTML = "<span></span><span></span><span></span>";
    bar.insertBefore(menuBtn, bar.firstChild);
    menuBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = header.classList.toggle("is-menu-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (!e.target.closest("a")) return;
      header.classList.remove("is-menu-open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  document.querySelectorAll(".gp-header__nav .gp-nav__link[href]").forEach(function (link) {
    try {
      var here = window.location.pathname.split("/").pop() || "index.html";
      var target = (link.getAttribute("href") || "").split("/").pop().split("#")[0];
      if (target && target === here) link.setAttribute("aria-current", "page");
    } catch (_err) {
      /* ignore */
    }
  });

  document.addEventListener("click", function (e) {
    document.querySelectorAll(".vl-header.is-menu-open").forEach(function (header) {
      if (header.contains(e.target)) return;
      header.classList.remove("is-menu-open");
      var menuBtn = header.querySelector("[data-vl-menu]");
      if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  /* Collection filters — frontend UI calls backend filter API */
  document.querySelectorAll("[data-vl-collection]").forEach(function (root) {
    var grid = root.querySelector("[data-vl-product-grid]");
    var head = root.querySelector(".vl-collection__head");
    root.classList.add("is-filter-closed");
    if (head && !head.querySelector("[data-vl-filter-toggle]")) {
      var toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "vl-filter-toggle";
      toggle.setAttribute("data-vl-filter-toggle", "");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "Filter";
      head.appendChild(toggle);
      toggle.addEventListener("click", function () {
        var closed = root.classList.toggle("is-filter-closed");
        toggle.setAttribute("aria-expanded", closed ? "false" : "true");
      });
    }
    var sortEl = root.querySelector("[data-vl-sort]");
    var priceEl = root.querySelector("[data-vl-price-max]");
    var priceLabel = root.querySelector("[data-vl-price-label]");
    var resultCopy = root.querySelector("[data-vl-result-copy]");
    var emptyEl = root.querySelector("[data-vl-empty]");
    var clearBtn = root.querySelector("[data-vl-clear]");
    var catInputs = Array.prototype.slice.call(root.querySelectorAll("[data-vl-cat]"));
    var collection = root.getAttribute("data-collection") || "all";
    var minPrice = parseInt(root.getAttribute("data-price-min") || "799", 10) || 799;
    var maxPriceCap = parseInt(root.getAttribute("data-price-max") || "3499", 10) || 3499;
    var defaultSort = root.getAttribute("data-default-sort") || "featured";
    var fetchTimer = null;
    var requestSeq = 0;

    function rupee(n) {
      return "₹" + Number(n).toLocaleString("en-IN");
    }

    function stars(rating) {
      var full = Math.round(Number(rating) || 0);
      var out = "";
      var i;
      for (i = 1; i <= 5; i += 1) out += i <= full ? "★" : "☆";
      return out;
    }

    function saveLabel(price, compareAt) {
      if (!compareAt || compareAt <= price) return "";
      var pct = Math.round(((compareAt - price) / compareAt) * 100);
      return pct > 0 ? "Save " + pct + "%" : "";
    }

    function selectedCats() {
      return catInputs.filter(function (el) { return el.checked; }).map(function (el) {
        return el.getAttribute("data-vl-cat");
      });
    }

    function apiCandidates(qs) {
      var list = [
        "/api/view-store/velora/products?" + qs,
        "http://localhost:8000/view-store/velora/products?" + qs
      ];
      return list;
    }

    function buildQuery() {
      var cats = selectedCats();
      var maxPrice = priceEl ? parseInt(priceEl.value, 10) : maxPriceCap;
      if (isNaN(maxPrice)) maxPrice = maxPriceCap;
      var sort = sortEl ? sortEl.value : defaultSort;
      var params = new URLSearchParams();
      params.set("collection", collection);
      params.set("minPrice", String(minPrice));
      params.set("maxPrice", String(maxPrice));
      params.set("sort", sort || defaultSort);
      if (cats.length) params.set("category", cats.join(","));
      return {
        qs: params.toString(),
        cats: cats,
        maxPrice: maxPrice,
        sort: sort || defaultSort
      };
    }

    function renderProducts(payload) {
      if (!grid) return;
      var items = payload.items || [];
      var counts = payload.categoryCounts || {};
      var total = payload.total || 0;
      var filtered = payload.filtered != null ? payload.filtered : items.length;

      root.querySelectorAll("[data-vl-cat-count]").forEach(function (el) {
        var key = el.getAttribute("data-vl-cat-count");
        el.textContent = "(" + (counts[key] || 0) + ")";
      });

      grid.innerHTML = "";
      items.forEach(function (p) {
        var article = document.createElement("article");
        article.className = "vl-pcard";
        article.setAttribute("data-vl-product", "");
        article.setAttribute("data-category", p.category || "");
        article.setAttribute("data-price", String(p.price || 0));
        article.setAttribute("data-rating", String(p.rating || 0));
        article.setAttribute("data-featured", String(p.featured || 0));
        article.setAttribute("data-new", p.isNew ? "1" : "0");

        var href = p.href || "./shop.html";
        var badge = p.badge ? '<span class="vl-pcard__badge">' + p.badge + "</span>" : "";
        var save = saveLabel(p.price, p.compareAt);
        var compare = p.compareAt
          ? "<br /><s>" + rupee(p.compareAt) + "</s>"
          : "";

        article.innerHTML =
          '<a href="' + href + '" class="vl-pcard__media vl-media-fill" style="background-image:url(\'' + (p.image || "") + '\')" aria-label="' + (p.name || "") + '">' + badge + "</a>" +
          '<div class="vl-pcard__body">' +
            '<div class="vl-pcard__row"><h3 class="vl-pcard__name"><a href="' + href + '">' + (p.name || "") + "</a></h3>" +
            '<p class="vl-pcard__price">' + rupee(p.price || 0) + compare + "</p></div>" +
            (save ? '<p class="vl-pcard__save">' + save + "</p>" : "") +
            '<p class="vl-pcard__stars">' + stars(p.rating) + " " + (p.rating || "") + " (" + (p.reviews || 0) + ")</p>" +
            '<a class="vl-pcard__btn" href="./cart.html">ADD TO BAG</a>' +
          "</div>";
        grid.appendChild(article);
      });

      if (priceLabel) {
        priceLabel.textContent = rupee(minPrice) + " — " + rupee(
          (payload.filters && payload.filters.maxPrice) || maxPriceCap
        );
      }
      if (resultCopy) {
        resultCopy.textContent = filtered === total
          ? "Showing all " + filtered + " products"
          : "Showing " + filtered + " of " + total + " products";
      }
      if (emptyEl) emptyEl.hidden = filtered > 0;
      if (clearBtn) {
        var dirty =
          selectedCats().length > 0 ||
          (priceEl && parseInt(priceEl.value, 10) < maxPriceCap) ||
          (sortEl && sortEl.value !== defaultSort);
        clearBtn.hidden = !dirty;
      }
    }

    function applyLocalFallback(state) {
      var cards = Array.prototype.slice.call(root.querySelectorAll("[data-vl-product]"));
      if (!cards.length) {
        if (emptyEl) emptyEl.hidden = false;
        if (resultCopy) resultCopy.textContent = "Could not load products from backend.";
        return;
      }
      var visible = [];
      cards.forEach(function (card) {
        var price = parseInt(card.getAttribute("data-price") || "0", 10) || 0;
        var cat = card.getAttribute("data-category") || "";
        var okPrice = price >= minPrice && price <= state.maxPrice;
        var okCat = state.cats.length === 0 || state.cats.indexOf(cat) !== -1;
        var show = okPrice && okCat;
        card.hidden = !show;
        card.style.display = show ? "" : "none";
        if (show) visible.push(card);
      });
      visible.sort(function (a, b) {
        var pa = parseInt(a.getAttribute("data-price") || "0", 10) || 0;
        var pb = parseInt(b.getAttribute("data-price") || "0", 10) || 0;
        var ra = parseFloat(a.getAttribute("data-rating") || "0") || 0;
        var rb = parseFloat(b.getAttribute("data-rating") || "0") || 0;
        var fa = parseInt(a.getAttribute("data-featured") || "0", 10) || 0;
        var fb = parseInt(b.getAttribute("data-featured") || "0", 10) || 0;
        var na = parseInt(a.getAttribute("data-new") || "0", 10) || 0;
        var nb = parseInt(b.getAttribute("data-new") || "0", 10) || 0;
        if (state.sort === "price-asc") return pa - pb;
        if (state.sort === "price-desc") return pb - pa;
        if (state.sort === "best") return rb - ra || fa - fb;
        if (state.sort === "newest") return nb - na || fa - fb;
        return fa - fb;
      });
      if (grid) visible.forEach(function (card) { grid.appendChild(card); });
      if (priceLabel) priceLabel.textContent = rupee(minPrice) + " — " + rupee(state.maxPrice);
      if (resultCopy) {
        resultCopy.textContent = visible.length === cards.length
          ? "Showing all " + visible.length + " products"
          : "Showing " + visible.length + " of " + cards.length + " products";
      }
      if (emptyEl) emptyEl.hidden = visible.length > 0;
    }

    function fetchProducts() {
      var state = buildQuery();
      var seq = ++requestSeq;
      var urls = apiCandidates(state.qs);
      var i = 0;

      function tryNext() {
        if (i >= urls.length) {
          applyLocalFallback(state);
          return;
        }
        var url = urls[i++];
        fetch(url, { credentials: "omit" })
          .then(function (res) {
            if (!res.ok) throw new Error("bad status");
            return res.json();
          })
          .then(function (payload) {
            if (seq !== requestSeq) return;
            renderProducts(payload);
          })
          .catch(function () {
            tryNext();
          });
      }

      tryNext();
    }

    function scheduleFetch() {
      window.clearTimeout(fetchTimer);
      fetchTimer = window.setTimeout(fetchProducts, 120);
    }

    catInputs.forEach(function (el) { el.addEventListener("change", scheduleFetch); });
    if (sortEl) sortEl.addEventListener("change", scheduleFetch);
    if (priceEl) priceEl.addEventListener("input", scheduleFetch);
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        catInputs.forEach(function (el) { el.checked = false; });
        if (sortEl) sortEl.value = defaultSort;
        if (priceEl) priceEl.value = String(maxPriceCap);
        scheduleFetch();
      });
    }

    if (sortEl && !sortEl.value) sortEl.value = defaultSort;
    fetchProducts();
  });
})();