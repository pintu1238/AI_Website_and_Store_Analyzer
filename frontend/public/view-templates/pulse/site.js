/**
 * Pulse multipage helpers — countdown + PDP gallery.
 */
(function () {
  var header = document.querySelector(".vs-header");
  var toggle = document.querySelector(".vs-nav-toggle");
  if (header && toggle) {
    var nav = document.getElementById("vs-primary-nav");
    function setMenu(open) {
      header.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    toggle.addEventListener("click", function () {
      setMenu(!header.classList.contains("is-open"));
    });
    if (nav) {
      nav.addEventListener("click", function (event) {
        if (event.target.closest("a")) setMenu(false);
      });
    }
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });
  }

  /* Shared track: touch = native scroll (no preventDefault); mouse = drag + snap */
  function bindDragTrack(track, cardSelector) {
    if (!track) return { scrollByDir: function () {} };
    if (track._vsDragBound) return track._vsDragBound;
    var cards = track.querySelectorAll(cardSelector);
    var dragging = false;
    var locked = false;
    var startX = 0;
    var startScroll = 0;
    var deltaX = 0;
    var didDrag = false;
    var animating = false;
    var activePointer = null;

    track.style.touchAction = "pan-x pan-y";
    track.style.webkitOverflowScrolling = "touch";

    function step() {
      var card = cards[0] || track.querySelector(cardSelector);
      if (!card) return 260;
      var styles = window.getComputedStyle(track);
      var gap = parseFloat(styles.columnGap || styles.gap) || 14;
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

    /* Touch/pen: let browser scroll; snap when scroll ends */
    var snapTimer = null;
    track.addEventListener("scroll", function () {
      if (dragging || animating) return;
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(function () {
        if (dragging || animating) return;
        slideTo(nearest(), false);
      }, 80);
    }, { passive: true });

    /* Mouse-only drag (never blocks finger vertical scroll) */
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      if (animating) return;
      if (e.target && e.target.closest && e.target.closest("input, label, select, textarea, button")) return;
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
      var s = step() || 260;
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

  function bindAllTracks() {
    document.querySelectorAll("[data-vs-reviews-track]").forEach(function (el) {
      bindDragTrack(el, ".vs-athlete__card");
    });
    document.querySelectorAll("[data-vs-brand-track]").forEach(function (el) {
      bindDragTrack(el, ".vs-brandstory__card");
    });
    document.querySelectorAll("[data-vs-popular-track]").forEach(function (el) {
      bindDragTrack(el, ".vs-pcard");
    });
    document.querySelectorAll("[data-vs-deals-track]").forEach(function (el) {
      bindDragTrack(el, ".vs-deals__card");
    });
    document.querySelectorAll("[data-vs-videos-track]").forEach(function (el) {
      bindDragTrack(el, ".vs-video");
    });
    document.querySelectorAll("[data-vs-train-track]").forEach(function (el) {
      bindDragTrack(el, ".vs-train__tile");
    });
    document.querySelectorAll("[data-vs-related-track]").forEach(function (el) {
      bindDragTrack(el, ".vs-pcard");
    });
  }

  document.querySelectorAll("[data-vs-countdown]").forEach(function (root) {
    var total = (parseInt(root.getAttribute("data-hours") || "8", 10) || 8) * 3600;
    function tick() {
      if (total < 0) total = 0;
      var h = Math.floor(total / 3600);
      var m = Math.floor((total % 3600) / 60);
      var s = total % 60;
      var eh = root.querySelector("[data-h]");
      var em = root.querySelector("[data-m]");
      var es = root.querySelector("[data-s]");
      if (eh) eh.textContent = String(h).padStart(2, "0");
      if (em) em.textContent = String(m).padStart(2, "0");
      if (es) es.textContent = String(s).padStart(2, "0");
      total -= 1;
    }
    tick();
    setInterval(tick, 1000);
  });

  document.querySelectorAll("[data-vs-gallery]").forEach(function (gallery) {
    var stage = gallery.querySelector("[data-vs-gallery-stage]");
    var caption = gallery.querySelector("[data-vs-gallery-caption]");
    var thumbs = gallery.querySelectorAll("[data-vs-gallery-thumb]");
    var prev = gallery.querySelector("[data-vs-gallery-prev]");
    var next = gallery.querySelector("[data-vs-gallery-next]");
    var photo = gallery.querySelector("[data-vs-gallery-photo]");
    if (!stage || !thumbs.length) return;

    var strip = document.createElement("div");
    strip.className = "vs-gallery__strip";
    thumbs.forEach(function (thumb) {
      var img = document.createElement("img");
      img.className = "vs-gallery__slide";
      img.alt = thumb.getAttribute("aria-label") || "";
      img.draggable = false;
      img.src = thumb.getAttribute("data-src") || "";
      strip.appendChild(img);
    });
    if (photo) photo.remove();
    stage.insertBefore(strip, stage.firstChild);

    var index = 0;
    var startX = 0;
    var startY = 0;
    var deltaX = 0;
    var dragging = false;
    var locked = false;
    var pointerId = null;
    var SWIPE = 42;

    function width() {
      return stage.getBoundingClientRect().width || 1;
    }

    function place(offset, animate) {
      strip.style.transition = animate
        ? "transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)"
        : "none";
      strip.style.transform = "translate3d(" + (-index * width() + offset) + "px,0,0)";
    }

    function setThumbs() {
      thumbs.forEach(function (thumb, n) {
        thumb.classList.toggle("is-active", n === index);
      });
      var active = thumbs[index];
      if (caption && active) {
        caption.textContent = active.getAttribute("data-caption") || "";
      }
      if (stage) stage.setAttribute("data-view", String(index));
      var track = gallery.querySelector(".vs-gallery__track");
      if (track && active) {
        var left = active.offsetLeft - (track.clientWidth - active.offsetWidth) / 2;
        track.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
      }
    }

    function go(i) {
      var count = thumbs.length;
      index = ((i % count) + count) % count;
      place(0, true);
      setThumbs();
    }

    thumbs.forEach(function (thumb) {
      thumb.addEventListener("click", function () {
        go(parseInt(thumb.getAttribute("data-index") || "0", 10) || 0);
      });
    });
    if (prev) prev.addEventListener("click", function () { go(index - 1); });
    if (next) next.addEventListener("click", function () { go(index + 1); });

    function onPointerDown(e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      dragging = true;
      locked = false;
      deltaX = 0;
      startX = e.clientX;
      startY = e.clientY;
      pointerId = e.pointerId;
      strip.style.transition = "none";
    }

    function onPointerMove(e) {
      if (!dragging || e.pointerId !== pointerId) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (!locked) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          dragging = false;
          place(0, true);
          return;
        }
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          locked = true;
          stage.classList.add("is-dragging");
          try { stage.setPointerCapture(e.pointerId); } catch (_) {}
        } else {
          return;
        }
      }
      if (e.cancelable) e.preventDefault();
      deltaX = dx;
      var w = width();
      var edge = (index === 0 && dx > 0) || (index === thumbs.length - 1 && dx < 0);
      var shift = edge ? dx * 0.35 : dx;
      shift = Math.max(-w, Math.min(w, shift));
      place(shift, false);
    }

    function onPointerUp(e) {
      if (e && pointerId != null && e.pointerId !== pointerId) return;
      var wasLocked = locked;
      var dx = deltaX;
      dragging = false;
      locked = false;
      stage.classList.remove("is-dragging");
      try {
        if (pointerId != null) stage.releasePointerCapture(pointerId);
      } catch (_) {}
      pointerId = null;
      if (!wasLocked) {
        place(0, true);
        return;
      }
      if (dx <= -SWIPE && index < thumbs.length - 1) go(index + 1);
      else if (dx >= SWIPE && index > 0) go(index - 1);
      else place(0, true);
    }

    stage.style.touchAction = "pan-y";
    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerup", onPointerUp);
    stage.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("resize", function () { place(0, false); });
    place(0, false);
    setThumbs();
  });

  /* Bundle selector → ATC / sticky price */
  var bundle = document.querySelector("[data-vs-bundle]");
  if (bundle) {
    var atc = document.querySelector("[data-vs-atc]");
    var priceDisplay = document.querySelector("[data-vs-price-display]");
    var compareDisplay = document.querySelector("[data-vs-compare-display]");
    var stickyPrice = document.querySelector("[data-vs-sticky-price]");
    var options = bundle.querySelectorAll(".vs-bundle__option");

    function formatInr(n) {
      return "₹" + Number(n).toLocaleString("en-IN");
    }

    function syncBundle() {
      var checked = bundle.querySelector('input[type="radio"]:checked');
      if (!checked) return;
      var price = checked.getAttribute("data-price") || "649";
      var compare = checked.getAttribute("data-compare") || "";
      var label = checked.getAttribute("data-label") || formatInr(price);
      options.forEach(function (opt) {
        opt.classList.toggle("is-selected", opt.contains(checked));
      });
      if (atc) atc.textContent = "Add to cart — " + label;
      if (priceDisplay) priceDisplay.textContent = label;
      if (compareDisplay && compare) compareDisplay.textContent = formatInr(compare);
      if (stickyPrice) stickyPrice.textContent = label + " · sticky ATC";
    }

    bundle.addEventListener("change", syncBundle);
    syncBundle();
  }

  bindAllTracks();

  /* Athlete reviews carousel nav */
  var reviewsTrack = document.querySelector("[data-vs-reviews-track]");
  var reviewsApi = reviewsTrack && reviewsTrack._vsDragBound;
  var rPrev = document.querySelector("[data-vs-reviews-prev]");
  var rNext = document.querySelector("[data-vs-reviews-next]");
  if (rPrev && reviewsApi) rPrev.addEventListener("click", function () { reviewsApi.scrollByDir(-1); });
  if (rNext && reviewsApi) rNext.addEventListener("click", function () { reviewsApi.scrollByDir(1); });

  /* From the brand carousel nav */
  var brand = document.querySelector("[data-vs-brandstory]");
  if (brand) {
    var bTrack = brand.querySelector("[data-vs-brand-track]");
    var brandApi = bTrack && bTrack._vsDragBound;
    var bPrev = brand.querySelector("[data-vs-brand-prev]");
    var bNext = brand.querySelector("[data-vs-brand-next]");
    if (bPrev && brandApi) bPrev.addEventListener("click", function () { brandApi.scrollByDir(-1); });
    if (bNext && brandApi) bNext.addEventListener("click", function () { brandApi.scrollByDir(1); });
  }

  /* Ready to train — days/hrs/min/sec countdown */
  document.querySelectorAll("[data-vs-train-countdown]").forEach(function (root) {
    var total = (parseInt(root.getAttribute("data-hours") || "36", 10) || 36) * 3600;
    function tick() {
      if (total < 0) total = 0;
      var d = Math.floor(total / 86400);
      var h = Math.floor((total % 86400) / 3600);
      var m = Math.floor((total % 3600) / 60);
      var s = total % 60;
      var ed = root.querySelector("[data-d]");
      var eh = root.querySelector("[data-h]");
      var em = root.querySelector("[data-m]");
      var es = root.querySelector("[data-s]");
      if (ed) ed.textContent = String(d).padStart(2, "0");
      if (eh) eh.textContent = String(h).padStart(2, "0");
      if (em) em.textContent = String(m).padStart(2, "0");
      if (es) es.textContent = String(s).padStart(2, "0");
      total -= 1;
    }
    tick();
    setInterval(tick, 1000);
  });

  /* Wishlist toggle */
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

  /* Flavour / size chips */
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

  /* Popular tabs — different content, same card length */
  var popular = document.querySelector("[data-vs-popular]");
  if (popular) {
    var tabs = popular.querySelectorAll("[data-vs-popular-tab]");
    var panels = popular.querySelectorAll("[data-vs-popular-panel]");

    function activePanel() {
      return popular.querySelector(".vs-popular__panel.is-active") || popular.querySelector("[data-vs-popular-panel]");
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var id = tab.getAttribute("data-vs-popular-tab");
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        panels.forEach(function (panel) {
          var on = panel.getAttribute("data-vs-popular-panel") === id;
          panel.classList.toggle("is-active", on);
          if (on) panel.removeAttribute("hidden");
          else panel.setAttribute("hidden", "");
        });
      });
    });

    function scrollPopular(dir) {
      var panel = activePanel();
      if (!panel) return;
      var pTrack = panel.querySelector("[data-vs-popular-track]");
      if (!pTrack) return;
      var api = pTrack._vsDragBound || bindDragTrack(pTrack, ".vs-pcard");
      api.scrollByDir(dir);
    }

    popular.querySelectorAll("[data-vs-popular-prev]").forEach(function (btn) {
      btn.addEventListener("click", function () { scrollPopular(-1); });
    });
    popular.querySelectorAll("[data-vs-popular-next]").forEach(function (btn) {
      btn.addEventListener("click", function () { scrollPopular(1); });
    });
  }

  /* Deals of the day — one card swipe */
  var deals = document.querySelector("[data-vs-deals]");
  if (deals) {
    var dealsTrack = deals.querySelector("[data-vs-deals-track]");
    var dealsApi = dealsTrack && (dealsTrack._vsDragBound || bindDragTrack(dealsTrack, ".vs-deals__card"));
    var dealsPrev = deals.querySelector("[data-vs-deals-prev]");
    var dealsNext = deals.querySelector("[data-vs-deals-next]");
    if (dealsPrev && dealsApi) {
      dealsPrev.addEventListener("click", function () { dealsApi.scrollByDir(-1); });
    }
    if (dealsNext && dealsApi) {
      dealsNext.addEventListener("click", function () { dealsApi.scrollByDir(1); });
    }
  }
})();
