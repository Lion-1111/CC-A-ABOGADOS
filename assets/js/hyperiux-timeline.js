/**
 * CC&A Abogados — Horizontal Pinned Storyline Animation (@hyperiux)
 * Applies only the scroll-driven horizontal track, central golden progress rail,
 * vertical milestone stems, dots, and masked text reveals directly to the existing
 * CC&A "Nuestra Historia" content and images without altering or inventing media.
 */
(function () {
  'use strict';

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function initHyperiuxTimeline(section) {
    var sticky = section.querySelector('.cca-hx-sticky');
    var track = section.querySelector('.cca-hx-track');
    var railFill = section.querySelector('.cca-hx-rail-fill');
    var railEndDot = section.querySelector('.cca-hx-rail-dot-end');
    var milestones = Array.prototype.slice.call(section.querySelectorAll('.cca-hx-milestone'));

    if (!sticky || !track || !milestones.length) return;

    var prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var items = milestones.map(function (el, idx) {
      return {
        index: idx,
        el: el,
        yearLabel: el.getAttribute('data-year') || '',
        stem: el.querySelector('.cca-hx-stem'),
        dot: el.querySelector('.cca-hx-dot'),
        reveals: Array.prototype.slice.call(el.querySelectorAll('.cca-hx-reveal-inner')),
        media: el.querySelector('.cca-hx-media-box'),
        centerX: 0,
        revealStartX: 0,
        revealEndX: 0,
      };
    });

    var state = {
      viewportW: 0,
      viewportH: 0,
      trackW: 0,
      maxShiftX: 0,
      runwayPx: 0,
      fitMode: false, // true on ultrawide monitors where all cards fit horizontally
      targetProgress: 0,
      smoothProgress: 0,
      activeIdx: 0,
      rafId: null,
      initialized: false,
      lastResizeW: 0,
    };

    function measure() {
      state.viewportW = sticky.clientWidth || window.innerWidth || 1200;
      state.viewportH = sticky.clientHeight || window.innerHeight || 700;

      var prevTransform = track.style.transform;
      track.style.transform = 'translate3d(0px, 0px, 0px)';
      track.classList.remove('is-centered');

      state.trackW = track.scrollWidth;
      var padRight = state.viewportW < 768 ? 20 : 48;
      var rawShift = state.trackW - state.viewportW + padRight;
      state.fitMode = rawShift < 80;
      state.maxShiftX = state.fitMode ? 0 : rawShift;

      if (state.fitMode) {
        track.classList.add('is-centered');
      }

      // Vertical scroll runway: comfortable scrub distance even on ultrawide screens
      var minRunway = Math.max(state.viewportH * 0.9, 680);
      var speedFactor = state.viewportW < 768 ? 0.9 : 1.0;
      state.runwayPx = Math.max(minRunway, state.maxShiftX * speedFactor);
      section.style.height = Math.round(state.viewportH + state.runwayPx) + 'px';

      var trackRect = track.getBoundingClientRect();
      var totalCount = items.length;
      items.forEach(function (item, idx) {
        var r = item.el.getBoundingClientRect();
        item.centerX = r.left - trackRect.left + r.width * 0.5;

        if (!state.fitMode && state.maxShiftX > 0) {
          // Ensure every card — especially the last (2022+) — finishes revealing
          // cleanly by 84% of the horizontal scroll runway.
          var rawEnd = item.centerX - state.viewportW * 0.5;
          var progressCap = ((idx + 1) / totalCount) * 0.84 * state.maxShiftX;
          item.revealEndX = Math.max(0, Math.min(rawEnd, progressCap));
          item.revealStartX = item.revealEndX - Math.min(state.viewportW * 0.36, 320);
        }
      });

      track.style.transform = prevTransform;
    }

    function getRawScrollProgress() {
      var rect = section.getBoundingClientRect();
      var total = state.runwayPx || 1;
      return clamp(-rect.top / total, 0, 1);
    }

    function applyFrame(progress) {
      var shiftX = state.fitMode ? 0 : progress * state.maxShiftX;
      track.style.transform = state.fitMode
        ? 'translate3d(0px, 0px, 0px)'
        : 'translate3d(' + (-shiftX).toFixed(2) + 'px, 0px, 0px)';

      var railRatio = clamp(progress * 1.12, 0, 1);
      if (railFill) {
        railFill.style.transform = 'scaleX(' + railRatio.toFixed(4) + ')';
      }
      if (railEndDot) {
        if (railRatio >= 0.94) {
          railEndDot.classList.add('is-lit');
        } else {
          railEndDot.classList.remove('is-lit');
        }
      }

      // Active milestone
      var bestIdx = 0;
      if (state.fitMode) {
        bestIdx = clamp(Math.floor(progress * items.length * 1.04), 0, items.length - 1);
      } else {
        var viewportCenterOnTrack = shiftX + state.viewportW * 0.5;
        var bestDist = Infinity;
        items.forEach(function (item) {
          var dist = Math.abs(item.centerX - viewportCenterOnTrack);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = item.index;
          }
        });
      }

      items.forEach(function (item, idx) {
        var localT;
        if (prefersReducedMotion || progress >= 0.9) {
          // Guarantee all cards (including 2022+) are 100% revealed at the end
          localT = 1;
        } else if (state.fitMode) {
          // Ultrawide sequential reveal driven smoothly by vertical scroll progress
          var startP = idx * 0.16;
          var endP = startP + 0.32;
          localT = clamp((progress - startP) / (endP - startP), 0, 1);
        } else if (item.revealEndX <= item.revealStartX) {
          localT = 1;
        } else {
          localT = clamp((shiftX - item.revealStartX) / (item.revealEndX - item.revealStartX), 0, 1);
        }

        // First milestone is clearly legible right as the user enters the section
        if (idx === 0 && !prefersReducedMotion) {
          localT = Math.max(localT, 0.55 + clamp(progress * 4, 0, 0.45));
        }

        var stemT = easeOutCubic(clamp(localT / 0.5, 0, 1));
        var dotT = easeOutCubic(clamp(localT / 0.36, 0, 1));
        var textT = easeOutCubic(clamp((localT - 0.12) / 0.72, 0, 1));
        var mediaT = easeOutCubic(clamp((localT - 0.2) / 0.8, 0, 1));

        if (item.stem) {
          item.stem.style.transform = 'scaleY(' + stemT.toFixed(4) + ')';
        }
        if (item.dot) {
          item.dot.style.transform = 'translateX(-50%) scale(' + dotT.toFixed(4) + ')';
        }
        item.reveals.forEach(function (span, sIdx) {
          var staggerOffset = Math.min(0.24, sIdx * 0.06);
          var sT = easeOutCubic(clamp((textT - staggerOffset) / (1 - staggerOffset), 0, 1));
          span.style.transform = 'translate3d(0, ' + ((1 - sT) * 106).toFixed(2) + '%, 0)';
          span.style.opacity = clamp(sT * 1.45, 0, 1).toFixed(3);
        });
        if (item.media) {
          item.media.style.opacity = mediaT.toFixed(3);
          item.media.style.transform =
            'translate3d(0, ' +
            ((1 - mediaT) * 12).toFixed(2) +
            'px, 0) scale(' +
            (0.96 + 0.04 * mediaT).toFixed(4) +
            ')';
        }

        if (localT >= 0.45) {
          item.el.classList.add('is-revealed');
        } else {
          item.el.classList.remove('is-revealed');
        }

        // Subtle horizontal parallax drift for each giant watermark year
        var parallaxPx = (0.5 - localT) * 28;
        item.el.style.setProperty('--hx-px', parallaxPx.toFixed(1) + 'px');
      });

      if (bestIdx !== state.activeIdx || !state.initialized) {
        state.activeIdx = bestIdx;
        items.forEach(function (item) {
          if (item.index === bestIdx) {
            item.el.classList.add('is-active');
          } else {
            item.el.classList.remove('is-active');
          }
        });
      }
    }

    function stopRaf() {
      if (state.rafId !== null) {
        window.cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
    }

    function tick() {
      var diff = state.targetProgress - state.smoothProgress;
      if (Math.abs(diff) < 0.0006 || prefersReducedMotion) {
        state.smoothProgress = state.targetProgress;
        applyFrame(state.smoothProgress);
        stopRaf();
        return;
      }
      state.smoothProgress += diff * 0.14;
      applyFrame(state.smoothProgress);
      state.rafId = window.requestAnimationFrame(tick);
    }

    function onScroll() {
      state.targetProgress = getRawScrollProgress();
      if (prefersReducedMotion) {
        state.smoothProgress = state.targetProgress;
        applyFrame(state.smoothProgress);
        return;
      }
      if (state.rafId === null) {
        state.rafId = window.requestAnimationFrame(tick);
      }
    }

    function onResize() {
      var curW = window.innerWidth || document.documentElement.clientWidth;
      if (Math.abs(curW - state.lastResizeW) < 2 && state.initialized) {
        onScroll();
        return;
      }
      state.lastResizeW = curW;
      measure();
      state.targetProgress = getRawScrollProgress();
      state.smoothProgress = state.targetProgress;
      applyFrame(state.smoothProgress);
    }

    function bootstrap() {
      state.lastResizeW = window.innerWidth || document.documentElement.clientWidth;
      measure();
      state.targetProgress = getRawScrollProgress();
      state.smoothProgress = state.targetProgress;
      applyFrame(state.smoothProgress);
      state.initialized = true;
    }

    // Trigger blur-word header reveal once visible
    if ('IntersectionObserver' in window) {
      var visObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              section.classList.add('is-visible');
              visObserver.unobserve(section);
            }
          });
        },
        { threshold: 0.05 }
      );
      visObserver.observe(section);
    } else {
      section.classList.add('is-visible');
    }

    if (prefersReducedMotion) {
      section.classList.add('is-reduced-motion', 'is-visible');
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('load', bootstrap, { once: true });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        bootstrap();
      });
    }

    bootstrap();
  }

  function setupAll() {
    var sections = document.querySelectorAll('.cca-hx-section');
    sections.forEach(initHyperiuxTimeline);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupAll);
  } else {
    setupAll();
  }
})();
