/**
 * CC&A Abogados — Scroll Progress (Vanilla JS port of scroll-progress-1)
 * Implements damped spring physics (stiffness, damping, restDelta), variants
 * (gold, rainbow, ocean, custom, etc.), sizes, glow, position, and optional % pill.
 */
(function () {
  'use strict';

  function createSpring(onUpdate, config) {
    var cfg = config || {};
    var stiffness = typeof cfg.stiffness === 'number' ? cfg.stiffness : 200;
    var damping = typeof cfg.damping === 'number' ? cfg.damping : 50;
    var restDelta = typeof cfg.restDelta === 'number' ? cfg.restDelta : 0.001;

    var current = typeof cfg.initial === 'number' ? cfg.initial : 0;
    var target = current;
    var velocity = 0;
    var rafId = null;
    var lastTime = null;

    function step(now) {
      if (lastTime === null) lastTime = now;
      var frameDt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Sub-step at 4ms for numerical stability regardless of refresh rate
      var remaining = frameDt;
      var maxSub = 0.004;
      while (remaining > 0) {
        var dt = remaining > maxSub ? maxSub : remaining;
        var force = -stiffness * (current - target);
        var dampForce = -damping * velocity;
        var accel = force + dampForce;
        velocity += accel * dt;
        current += velocity * dt;
        remaining -= dt;
      }

      if (Math.abs(current - target) < restDelta && Math.abs(velocity) < restDelta) {
        current = target;
        velocity = 0;
        onUpdate(current);
        rafId = null;
        lastTime = null;
        return;
      }

      onUpdate(current);
      rafId = window.requestAnimationFrame(step);
    }

    return {
      set: function (nextTarget) {
        target = nextTarget;
        if (rafId === null) {
          lastTime = null;
          rafId = window.requestAnimationFrame(step);
        }
      },
      jump: function (val) {
        current = val;
        target = val;
        velocity = 0;
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        lastTime = null;
        onUpdate(current);
      },
      get: function () {
        return current;
      },
    };
  }

  window.ccaCreateSpring = createSpring;

  function getDocumentScrollProgress() {
    var docEl = document.documentElement;
    var scrollTop = window.pageYOffset || docEl.scrollTop || document.body.scrollTop || 0;
    var maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    return Math.max(0, Math.min(1, scrollTop / maxScroll));
  }

  function getContainerScrollProgress(el) {
    var maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    return Math.max(0, Math.min(1, el.scrollTop / maxScroll));
  }

  function applyVariantClasses(bar, opts) {
    bar.classList.add(
      'cca-scroll-progress',
      'variant-' + (opts.variant || 'gold'),
      'size-' + (opts.size || 'sm'),
      'pos-' + (opts.position || 'top'),
      'rounded-' + (opts.rounded || 'none'),
      'glow-' + (opts.glow || 'lg')
    );
    if (opts.variant === 'custom' && opts.customGradient) {
      bar.style.background = opts.customGradient;
    }
  }

  function initProgressBar(bar) {
    var ds = bar.dataset || {};
    var opts = {
      variant: ds.variant || 'gold',
      size: ds.size || 'sm',
      position: ds.position || 'top',
      rounded: ds.rounded || 'none',
      glow: ds.glow || 'lg',
      customGradient: ds.customGradient || '',
      showPercentage: ds.showPercentage === 'true',
      percentagePosition: ds.percentagePosition || 'right',
      containerSelector: ds.container || '',
      stiffness: ds.stiffness ? parseFloat(ds.stiffness) : 200,
      damping: ds.damping ? parseFloat(ds.damping) : 50,
      restDelta: ds.restDelta ? parseFloat(ds.restDelta) : 0.001,
    };

    applyVariantClasses(bar, opts);

    var pctEl = null;
    if (opts.showPercentage) {
      pctEl = document.createElement('div');
      pctEl.className =
        'cca-scroll-progress-pct pos-' + opts.position + ' pct-' + opts.percentagePosition;
      pctEl.setAttribute('aria-hidden', 'true');
      pctEl.textContent = '0%';
      document.body.appendChild(pctEl);
    }

    var containerEl = opts.containerSelector
      ? document.querySelector(opts.containerSelector)
      : null;

    var prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function updateProgressUI(progressVal, rawRatio) {
      var clamped = Math.max(0, Math.min(1, progressVal));
      bar.style.transform = 'scaleX(' + clamped.toFixed(4) + ')';
      if (pctEl) {
        var r = typeof rawRatio === 'number' ? rawRatio : clamped;
        pctEl.textContent = Math.round(r * 100) + '%';
        pctEl.style.opacity = r.toFixed(3);
      }
    }

    var spring = createSpring(
      function (val) {
        updateProgressUI(val, null);
      },
      {
        stiffness: opts.stiffness,
        damping: opts.damping,
        restDelta: opts.restDelta,
      }
    );

    function onScroll() {
      var ratio = containerEl
        ? getContainerScrollProgress(containerEl)
        : getDocumentScrollProgress();

      if (pctEl) {
        pctEl.textContent = Math.round(ratio * 100) + '%';
        pctEl.style.opacity = ratio.toFixed(3);
      }

      if (prefersReducedMotion) {
        spring.jump(ratio);
      } else {
        spring.set(ratio);
      }
    }

    var target = containerEl || window;
    target.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
  }

  function setup() {
    var bars = document.querySelectorAll('[data-cca-scroll-progress]');
    if (!bars.length) return;
    Array.prototype.forEach.call(bars, initProgressBar);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }
})();

