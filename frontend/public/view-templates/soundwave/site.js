/**
 * Soundwave multipage helpers — Pulse parity + wishlist / swatches / sizes.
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

  /* Shared horizontal track: finger = native pan-x, mouse = drag, arrows = smooth step. */
  function bindDragTrack(track, cardSelector) {
    if (!track) return { scrollByDir: function () {}, slideTo: function () {}, nearest: function () { return 0; } };
    if (track._vsDragBound) return track._vsDragBound;

    var dragging = false;
    var locked = false;
    var ignored = false;
    var startX = 0;
    var startY = 0;
    var startScroll = 0;
    var deltaX = 0;
    var didDrag = false;
    var animating = false;
    var activePointer = null;
    var animTimer = null;
    var animRaf = 0;

    track.style.touchAction = "pan-x pan-y";
    track.style.webkitOverflowScrolling = "touch";
    track.style.scrollBehavior = track.style.scrollBehavior || "smooth";

    function cards() {
      return track.querySelectorAll(cardSelector);
    }

    function step() {
      var card = track.querySelector(cardSelector);
      if (!card) return Math.max(160, track.clientWidth * 0.75);
      var styles = window.getComputedStyle(track);
      var gap = parseFloat(styles.columnGap || styles.gap) || 0;
      return Math.max(1, card.getBoundingClientRect().width + gap);
    }

    function maxScroll() {
      return Math.max(0, track.scrollWidth - track.clientWidth);
    }

    function clampScroll(x) {
      return Math.max(0, Math.min(maxScroll(), x));
    }

    function clampIndex(i) {
      var n = cards().length;
      if (!n) return 0;
      return Math.max(0, Math.min(n - 1, i));
    }

    function nearest() {
      var list = cards();
      if (!list.length) return 0;
      var left = track.scrollLeft;
      var best = 0;
      var bestDist = Infinity;
      for (var i = 0; i < list.length; i++) {
        var dist = Math.abs(list[i].offsetLeft - left);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      }
      return best;
    }

    function scrollToX(target, instant) {
      var x = clampScroll(target);
      if (Math.abs(track.scrollLeft - x) < 1) return;
      animating = true;
      window.clearTimeout(animTimer);
      window.clearTimeout(snapTimer);
      if (animRaf) window.cancelAnimationFrame(animRaf);
      track.style.setProperty("scroll-snap-type", "none", "important");
      track.style.setProperty("scroll-behavior", "auto", "important");

      if (instant) {
        track.scrollLeft = x;
        track.style.removeProperty("scroll-behavior");
        track.style.removeProperty("scroll-snap-type");
        animating = false;
        return;
      }

      /* Smooth lerp — reliable across browsers (CSS smooth + snap fights arrows) */
      var from = track.scrollLeft;
      var start = performance.now();
      var dur = 320;
      function tick(now) {
        var t = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - t, 3);
        track.scrollLeft = from + (x - from) * eased;
        if (t < 1) {
          animRaf = window.requestAnimationFrame(tick);
          return;
        }
        animRaf = 0;
        track.scrollLeft = x;
        track.style.removeProperty("scroll-behavior");
        track.style.removeProperty("scroll-snap-type");
        animating = false;
      }
      animRaf = window.requestAnimationFrame(tick);
      animTimer = window.setTimeout(function () {
        if (animRaf) window.cancelAnimationFrame(animRaf);
        animRaf = 0;
        track.scrollLeft = x;
        track.style.removeProperty("scroll-behavior");
        track.style.removeProperty("scroll-snap-type");
        animating = false;
      }, dur + 80);
    }

    function slideTo(i, instant) {
      var list = cards();
      if (!list.length) return;
      scrollToX(list[clampIndex(i)].offsetLeft, instant);
    }

    function scrollByDir(dir) {
      scrollToX(track.scrollLeft + dir * step(), false);
    }

    function bindArrow(el, dir) {
      if (!el) return;
      el.addEventListener("click", function (e) {
        e.preventDefault();
        scrollByDir(dir);
      });
    }

    var snapTimer = null;
    var coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    track.addEventListener("scroll", function () {
      if (dragging || animating) return;
      if (coarsePointer) return;
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(function () {
        if (dragging || animating) return;
        slideTo(nearest(), false);
      }, 90);
    }, { passive: true });

    track.addEventListener("pointerdown", function (e) {
      if (e.button != null && e.button !== 0) return;
      if (animating) return;
      /* Allow drag on cards/links — only skip form controls */
      if (e.target && e.target.closest && e.target.closest("input, label, select, textarea, button")) return;
      /* Touch/pen: native pan-x. Mouse: grab-drag to scroll (works on <a> cards). */
      if (e.pointerType !== "mouse") return;
      dragging = true;
      locked = false;
      ignored = false;
      didDrag = false;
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

    track.addEventListener("dragstart", function (e) {
      /* Stop browser image/link drag from stealing the gesture */
      e.preventDefault();
    }, true);

    track.addEventListener("pointermove", function (e) {
      if (!dragging || e.pointerType !== "mouse" || e.pointerId !== activePointer || ignored) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (!locked) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          ignored = true;
          dragging = false;
          return;
        }
        if (Math.abs(dx) > 6) {
          locked = true;
          track.classList.add("is-dragging");
          track.style.scrollBehavior = "auto";
          try { track.setPointerCapture(e.pointerId); } catch (_) {}
        } else {
          return;
        }
      }
      e.preventDefault();
      deltaX = dx;
      didDrag = Math.abs(dx) > 4;
      track.scrollLeft = startScroll - dx;
    }, { passive: false });

    function endDrag(e) {
      if (!dragging && !locked) {
        ignored = false;
        return;
      }
      if (e && activePointer != null && e.pointerId !== activePointer) return;
      var wasLocked = locked;
      dragging = false;
      locked = false;
      track.classList.remove("is-dragging");
      track.style.removeProperty("scroll-behavior");
      try {
        if (activePointer != null) track.releasePointerCapture(activePointer);
      } catch (_) {}
      activePointer = null;
      if (ignored || !wasLocked) {
        ignored = false;
        deltaX = 0;
        return;
      }
      var s = step() || 320;
      var base = Math.round(startScroll / s);
      var target = Math.abs(deltaX) >= 36
        ? clampIndex(deltaX < 0 ? base + 1 : base - 1)
        : nearest();
      slideTo(target, false);
      deltaX = 0;
      ignored = false;
    }

    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);

    var api = { scrollByDir: scrollByDir, slideTo: slideTo, nearest: nearest, bindArrow: bindArrow, step: step };
    track._vsDragBound = api;
    return api;
  }

  function wireArrows(api, prevSelector, nextSelector, root) {
    if (!api) return;
    var scope = root || document;
    scope.querySelectorAll(prevSelector).forEach(function (btn) { api.bindArrow(btn, -1); });
    scope.querySelectorAll(nextSelector).forEach(function (btn) { api.bindArrow(btn, 1); });
  }

  /* Announce bar — horizontal slides, finger + mouse, no vertical block */
  var announceTrack = document.querySelector("[data-sw-announce-track]");
  if (announceTrack) {
    var announceApi = bindDragTrack(announceTrack, ".sw-announce__slide");
    var announceTimer = setInterval(function () {
      if (announceTrack.classList.contains("is-dragging")) return;
      var n = announceTrack.querySelectorAll(".sw-announce__slide").length;
      if (!n) return;
      var next = (announceApi.nearest() + 1) % n;
      announceApi.slideTo(next, false);
    }, 5000);
    announceTrack.addEventListener("pointerdown", function () {
      clearInterval(announceTimer);
    }, { once: true });
  }

  var heroRoot = document.querySelector("[data-sw-hero-slider]");
  if (heroRoot) {
    var slides = heroRoot.querySelectorAll("[data-sw-hero-slide]");
    var dots = heroRoot.querySelectorAll("[data-sw-hero-dot]");
    var prev = heroRoot.querySelector("[data-sw-hero-prev]");
    var next = heroRoot.querySelector("[data-sw-hero-next]");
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
      }, 7000);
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
        go(parseInt(dot.getAttribute("data-sw-hero-dot") || "0", 10) || 0);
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
    var thumbTrack = gallery.querySelector("[data-sw-thumb-track], .sw-pdp__thumb-track");
    var thumbApi = bindDragTrack(thumbTrack, ".sw-pdp__thumb, .vs-gallery__thumb");
    wireArrows(thumbApi, "[data-sw-thumb-prev]", "[data-sw-thumb-next]", gallery);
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
      if (active && typeof active.scrollIntoView === "function") {
        active.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
      }
    }

    thumbs.forEach(function (thumb) {
      thumb.addEventListener("click", function () {
        go(parseInt(thumb.getAttribute("data-index") || "0", 10) || 0);
      });
    });

    gallery.querySelectorAll("[data-vs-gallery-prev]").forEach(function (btn) {
      btn.addEventListener("click", function () { go(index - 1); });
    });
    gallery.querySelectorAll("[data-vs-gallery-next]").forEach(function (btn) {
      btn.addEventListener("click", function () { go(index + 1); });
    });
  });

  var bundle = document.querySelector("[data-vs-bundle]");
  if (bundle) {
    var atc = document.querySelector("[data-vs-atc]");
    var priceDisplay = document.querySelector("[data-vs-price-display]");
    var compareDisplay = document.querySelector("[data-vs-compare-display]");
    var stickyPrice = document.querySelector("[data-vs-sticky-price]");
    var options = bundle.querySelectorAll(".vs-bundle__option, [data-sw-tier]");
    var colorLabel = document.querySelector("[data-sw-color-label]");

    function formatInr(n) {
      return "Rs. " + Number(n).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    }

    function syncPicks() {
      options.forEach(function (opt) {
        var on = opt.classList.contains("is-selected") || !!opt.querySelector('input[type="radio"]:checked');
        var picks = opt.querySelector("[data-sw-picks]");
        if (!picks) return;
        if (on) picks.removeAttribute("hidden");
        else picks.setAttribute("hidden", "");
      });
    }

    function syncBundle() {
      var checked = bundle.querySelector('input[type="radio"]:checked');
      if (!checked) return;
      var price = checked.getAttribute("data-price") || "649";
      var label = checked.getAttribute("data-label") || formatInr(price);
      options.forEach(function (opt) {
        opt.classList.toggle("is-selected", opt.contains(checked));
      });
      syncPicks();
      if (atc) {
        atc.textContent = "ADD TO CART — " + String(label).replace(/^Rs\./i, "RS.");
      }
      // Headline stays on unit price (live Auraflow PDP); only ATC/sticky follow tier.
      if (priceDisplay && !priceDisplay.hasAttribute("data-vs-price-locked")) {
        priceDisplay.setAttribute("data-vs-price-locked", "1");
      }
      if (stickyPrice) stickyPrice.textContent = label;
      var stickyTitle = document.querySelector("[data-sw-sticky-title]");
      if (stickyTitle) {
        var qty = checked.value || checked.getAttribute("value") || "2";
        var unit = Number(qty) === 1 ? "Pair" : "Pairs";
        stickyTitle.textContent = qty + " " + unit;
      }
    }

    bundle.addEventListener("change", syncBundle);
    syncBundle();

    bundle.querySelectorAll("[data-sw-pk-swatch]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var row = btn.closest(".sw-pk__row") || btn.parentElement;
        if (!row) return;
        row.querySelectorAll("[data-sw-pk-swatch]").forEach(function (b) {
          b.classList.remove("is-on");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("is-on");
        btn.setAttribute("aria-pressed", "true");
        var value = btn.getAttribute("data-value") || "";
        var pk = btn.closest(".sw-pk");
        var lab = pk && pk.querySelector("[data-sw-pk-label]");
        if (lab) lab.textContent = value;
        var tier = btn.closest("[data-sw-tier]");
        if (colorLabel && tier && tier.classList.contains("is-selected")) {
          colorLabel.textContent = value;
        }
      });
    });
  }

  var watchTrack = document.querySelector("[data-sw-watch-track]");
  if (watchTrack) {
    var watchApi = bindDragTrack(watchTrack, ".sw-pdp__watch-card");
    wireArrows(watchApi, "[data-sw-watch-prev]", "[data-sw-watch-next]");
  }

  var svcTrack = document.querySelector("[data-sw-svc-track], .sw-pdp__svc-track");
  if (svcTrack) {
    var svcApi = bindDragTrack(svcTrack, ".sw-pdp__svc-item");
    wireArrows(svcApi, "[data-sw-svc-prev]", "[data-sw-svc-next]");
  }

  var reviewsTrack = document.querySelector("[data-vs-reviews-track]");
  if (reviewsTrack) {
    var reviewsApi = bindDragTrack(reviewsTrack, ".vs-athlete__card");
    wireArrows(reviewsApi, "[data-vs-reviews-prev]", "[data-vs-reviews-next]");
  }

  var brand = document.querySelector("[data-vs-brandstory], [data-sw-from-brand]");
  if (brand) {
    var brandTrack = brand.querySelector("[data-vs-brand-track], .sw-from-brand__track");
    var brandApi = bindDragTrack(brandTrack, ".sw-from-brand__slide, .vs-brandstory__card");
    wireArrows(brandApi, "[data-vs-brand-prev]", "[data-vs-brand-next]", brand);
  }

  document.querySelectorAll(".sw-reels__scroller").forEach(function (el) {
    bindDragTrack(el, ".sw-reel, figure, video, a");
  });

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

    popular.querySelectorAll("[data-vs-popular-track]").forEach(function (pTrack) {
      bindDragTrack(pTrack, ".vs-pcard");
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

  document.querySelectorAll("[data-sw-collections-track]").forEach(function (el) {
    bindDragTrack(el, ".sw-col-card");
  });
  document.querySelectorAll("[data-sw-categories-track]").forEach(function (el) {
    bindDragTrack(el, ".sw-cat");
  });

  /* Sticky ATC — fixed bottom, reveal after buybox */
  var stickyAtc = document.querySelector("[data-sw-sticky-atc]");
  if (stickyAtc) {
    var revealAt = document.querySelector("[data-vs-bundle]") || document.querySelector(".sw-pdp__atc") || document.querySelector(".vs-pdp");
    function syncStickyReveal() {
      if (!revealAt) {
        stickyAtc.classList.add("is-revealed");
        return;
      }
      var rect = revealAt.getBoundingClientRect();
      var past = rect.bottom < window.innerHeight * 0.45;
      stickyAtc.classList.toggle("is-revealed", past);
    }
    window.addEventListener("scroll", syncStickyReveal, { passive: true });
    window.addEventListener("resize", syncStickyReveal);
    syncStickyReveal();

    var changeBtn = stickyAtc.querySelector("[data-sw-sticky-change]");
    if (changeBtn) {
      changeBtn.addEventListener("click", function () {
        var target = document.querySelector("[data-vs-bundle]") || document.querySelector(".sw-pdp");
        if (!target) return;
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }

  /* Audio ecosystem — auto-cycle, hover expand, center morph, tilt */
  var eco = document.querySelector("[data-sw-eco]");
  if (eco) {
    var radial = eco.querySelector("[data-sw-eco-radial]");
    var core = eco.querySelector("[data-sw-eco-core]");
    var kickerEl = eco.querySelector("[data-sw-eco-kicker]");
    var titleEl = eco.querySelector("[data-sw-eco-title]");
    var rowsEl = eco.querySelector("[data-sw-eco-rows]");
    var cards = Array.prototype.slice.call(eco.querySelectorAll(".sw-eco__card"));
    var lives = Array.prototype.slice.call(eco.querySelectorAll(".sw-eco__wire-live"));
    var hover = -1;
    var tick = 0;

    function paint(index, expanded) {
      cards.forEach(function (card, i) {
        card.setAttribute("data-active", i === index ? "true" : "false");
        card.setAttribute("data-expanded", expanded && i === index ? "true" : "false");
      });
      lives.forEach(function (wire, i) {
        wire.classList.toggle("is-active", i === index);
      });
      if (!core) return;
      if (!expanded) {
        core.setAttribute("data-open", "false");
        return;
      }
      var card = cards[index];
      if (!card) return;
      core.setAttribute("data-open", "true");
      if (kickerEl) kickerEl.textContent = card.getAttribute("data-head") || "";
      if (titleEl) titleEl.textContent = card.getAttribute("data-title") || "";
      if (rowsEl) {
        rowsEl.innerHTML = "";
        var tpl = card.querySelector("template");
        if (tpl && tpl.content) rowsEl.appendChild(tpl.content.cloneNode(true));
      }
    }

    paint(0, false);
    var timer = window.setInterval(function () {
      if (hover !== -1) return;
      tick = (tick + 1) % cards.length;
      paint(tick, false);
    }, 2600);

    cards.forEach(function (card, i) {
      function open() {
        hover = i;
        paint(i, true);
      }
      function close() {
        if (hover !== i) return;
        hover = -1;
        paint(tick, false);
      }
      card.addEventListener("mouseenter", open);
      card.addEventListener("mouseleave", close);
      card.addEventListener("focus", open);
      card.addEventListener("blur", close);
    });

    if (radial && window.matchMedia("(pointer: fine)").matches) {
      radial.addEventListener("pointermove", function (e) {
        var box = radial.getBoundingClientRect();
        if (!box.width || !box.height) return;
        var tx = ((e.clientX - box.left) / box.width) * 2 - 1;
        var ty = ((e.clientY - box.top) / box.height) * 2 - 1;
        radial.style.setProperty("--tx", tx.toFixed(3));
        radial.style.setProperty("--ty", ty.toFixed(3));
      });
      radial.addEventListener("pointerleave", function () {
        radial.style.setProperty("--tx", "0");
        radial.style.setProperty("--ty", "0");
      });
    }

    window.addEventListener("pagehide", function () { window.clearInterval(timer); });
  }

  /* Your bag drawer */
  var bag = document.getElementById("sw-bag");
  if (bag) {
    function openBag(e) {
      if (e) e.preventDefault();
      bag.classList.add("is-open");
      bag.setAttribute("aria-hidden", "false");
      document.body.classList.add("sw-bag-lock");
    }
    function closeBag() {
      bag.classList.remove("is-open");
      bag.setAttribute("aria-hidden", "true");
      document.body.classList.remove("sw-bag-lock");
    }
    document.querySelectorAll("[data-sw-bag-open]").forEach(function (el) {
      el.addEventListener("click", openBag);
    });
    bag.querySelectorAll("[data-sw-bag-close]").forEach(function (el) {
      el.addEventListener("click", closeBag);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && bag.classList.contains("is-open")) closeBag();
    });
  }
})();