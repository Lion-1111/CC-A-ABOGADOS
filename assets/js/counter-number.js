/**
 * CC&A Abogados — Counter Number (Vanilla JS port of counter-number.tsx)
 * Smoothly animates numeric milestones (e.g., 1990 -> 1999, 1999 -> 2006,
 * 2006 -> 2018, 2018 -> 2022+) on viewport entry with tabular numerals and easing.
 */
(function () {
  'use strict';

  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  function formatNumber(numValue, opts) {
    var decimals = opts.decimalPlaces;
    var useGrouping = opts.useGrouping;
    var formattedValue;

    if (opts.currency) {
      formattedValue = new Intl.NumberFormat(opts.locale, {
        style: 'currency',
        currency: opts.currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: useGrouping,
      }).format(numValue);
    } else {
      formattedValue = new Intl.NumberFormat(opts.locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: useGrouping,
      }).format(numValue);

      if (useGrouping && opts.separator && opts.separator !== ',') {
        formattedValue = formattedValue.replace(/,/g, opts.separator);
      }
    }

    return opts.prefix + formattedValue + opts.suffix;
  }

  function animateCounter(el, overrideOpts) {
    var ds = el.dataset || {};
    var opts = Object.assign(
      {
        value: parseFloat(ds.value !== undefined ? ds.value : el.textContent) || 0,
        startValue: ds.start !== undefined ? parseFloat(ds.start) : 0,
        duration: ds.duration !== undefined ? parseInt(ds.duration, 10) : 1300,
        decimalPlaces: ds.decimals !== undefined ? parseInt(ds.decimals, 10) : 0,
        prefix: ds.prefix || '',
        suffix: ds.suffix || '',
        separator: ds.separator !== undefined ? ds.separator : ',',
        useGrouping: ds.grouping !== 'false',
        currency: ds.currency || '',
        locale: ds.locale || 'en-US',
      },
      overrideOpts || {}
    );

    var prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || opts.duration <= 0) {
      el.textContent = formatNumber(opts.value, opts);
      el.classList.add('is-settled');
      return;
    }

    var start = opts.startValue;
    var end = opts.value;
    var diff = end - start;
    var startTime = null;

    // Show initial start value cleanly as soon as animation begins
    el.textContent = formatNumber(start, opts);

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var rawProgress = Math.min((timestamp - startTime) / opts.duration, 1);
      var easedProgress = easeOutQuart(rawProgress);
      var currentVal = start + diff * easedProgress;

      // Round integer counters cleanly to avoid jittery float increments
      var renderVal = opts.decimalPlaces === 0 ? Math.round(currentVal) : currentVal;
      el.textContent = formatNumber(renderVal, opts);

      if (rawProgress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = formatNumber(end, opts);
        el.classList.add('is-settled');
      }
    }

    window.requestAnimationFrame(step);
  }

  function applyVariantClasses(el) {
    var ds = el.dataset || {};
    el.classList.add('cca-counter-number');
    if (ds.size) el.classList.add('counter-size-' + ds.size);
    if (ds.color) el.classList.add('counter-color-' + ds.color);
    if (ds.preserveAspectRatio === 'true') el.classList.add('counter-mono');
  }

  function setupCounters() {
    var counters = Array.prototype.slice.call(
      document.querySelectorAll('[data-counter-number]')
    );
    if (!counters.length) return;

    counters.forEach(applyVariantClasses);

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var el = entry.target;
              if (!el.dataset.counted) {
                el.dataset.counted = 'true';
                animateCounter(el);
              }
              observer.unobserve(el);
            }
          });
        },
        { threshold: 0.2, rootMargin: '0px 0px -20px 0px' }
      );

      counters.forEach(function (el) {
        observer.observe(el);
      });
    } else {
      counters.forEach(function (el) {
        animateCounter(el);
      });
    }
  }

  window.ccaCounterNumber = {
    animate: animateCounter,
    setup: setupCounters,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupCounters);
  } else {
    setupCounters();
  }
})();

