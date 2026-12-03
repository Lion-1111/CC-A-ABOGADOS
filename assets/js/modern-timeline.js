/**
 * CC&A Abogados — Modern Vertical Timeline with Spring-Animated Scroll Progress
 * Controls viewport reveal animations, per-card progress bars, and continuous
 * spring-smoothed vertical golden progress along the timeline track.
 */
(function () {
  'use strict';

  function initTimeline(section) {
    var track = section.querySelector('.cca-mt-track');
    var progressLine = section.querySelector('.cca-mt-progress-line');
    var items = Array.prototype.slice.call(section.querySelectorAll('.cca-mt-item'));
    var endDot = section.querySelector('.cca-mt-end-dot');
    var prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      section.classList.add('is-visible');
      items.forEach(function (item) {
        item.classList.add('is-visible', 'is-reached');
      });
      if (progressLine) progressLine.style.transform = 'scaleY(1)';
      if (endDot) endDot.classList.add('is-visible');
      return;
    }

    if ('IntersectionObserver' in window) {
      var sectionObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              section.classList.add('is-visible');
              sectionObserver.unobserve(section);
            }
          });
        },
        { threshold: 0.08 }
      );
      sectionObserver.observe(section);

      var itemObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              itemObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15, rootMargin: '0px 0px -30px 0px' }
      );
      items.forEach(function (item) {
        itemObserver.observe(item);
      });

      if (endDot) {
        var dotObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                endDot.classList.add('is-visible');
                dotObserver.unobserve(endDot);
              }
            });
          },
          { threshold: 0.2 }
        );
        dotObserver.observe(endDot);
      }
    } else {
      section.classList.add('is-visible');
      items.forEach(function (item) {
        item.classList.add('is-visible', 'is-reached');
      });
      if (endDot) endDot.classList.add('is-visible');
    }

    if (!track || !progressLine) return;

    function renderLineProgress(val) {
      var clamped = Math.max(0, Math.min(1, val));
      progressLine.style.transform = 'scaleY(' + clamped.toFixed(4) + ')';

      var rect = track.getBoundingClientRect();
      var total = rect.height || 1;
      var filledBottom = rect.top + clamped * total;

      items.forEach(function (item) {
        var node = item.querySelector('.cca-mt-node');
        if (!node) return;
        var nodeRect = node.getBoundingClientRect();
        var nodeCenter = nodeRect.top + nodeRect.height * 0.5;
        if (filledBottom >= nodeCenter - 8) {
          item.classList.add('is-reached');
        } else {
          item.classList.remove('is-reached');
        }
      });

      if (endDot && clamped >= 0.96) {
        endDot.classList.add('is-visible');
      }
    }

    // Use the shared spring solver from scroll-progress.js (stiffness: 200, damping: 50)
    var spring =
      typeof window.ccaCreateSpring === 'function'
        ? window.ccaCreateSpring(renderLineProgress, {
            stiffness: 200,
            damping: 50,
            restDelta: 0.001,
          })
        : {
            set: renderLineProgress,
            jump: renderLineProgress,
          };

    function updateScrollTarget() {
      var rect = track.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var anchorY = vh * 0.68;
      var total = rect.height || 1;
      var ratio = Math.max(0, Math.min(1, (anchorY - rect.top) / total));
      spring.set(ratio);
    }

    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    window.addEventListener('resize', updateScrollTarget, { passive: true });
    updateScrollTarget();
  }

  function setupAllTimelines() {
    var sections = document.querySelectorAll('.cca-modern-timeline-section');
    sections.forEach(initTimeline);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupAllTimelines);
  } else {
    setupAllTimelines();
  }
})();
