/**
 * CC&A Abogados — Executive 3D Orbital Affiliations Showcase
 * Pure HTML/CSS 3D/JS architectural orbit with zero external dependencies:
 * - Single-tone pure white presentation with 5 unique opaque porcelain plaques
 *   (no duplicates, no ghostly overlaps, no collisions with the section header).
 * - Smooth 3D elliptical orbit with poised stepped auto-advance, staggered
 *   harmonic levitation, pointer parallax, drag/touch swipe, selector tabs,
 *   keyboard navigation, and hover pause.
 * - Every floating plaque is a direct `<a href="afiliaciones.html">` link.
 * - Clean reduced-motion 5-column aligned fallback.
 */
(function () {
  'use strict';

  var AFFILIATIONS = [
    {
      short: 'AMPI',
      name: 'AMPI México',
      role: 'Asociación Mexicana de Profesionales Inmobiliarios',
      src: './assets/img/afiliaciones/ampi-mexico.png',
      alt: 'AMPI México — Asociación Mexicana de Profesionales Inmobiliarios',
      imgClass: 'is-ampi',
      href: 'afiliaciones.html',
    },
    {
      short: 'CILA',
      name: 'CILA',
      role: 'Confederación Inmobiliaria Latinoamericana',
      src: './assets/img/afiliaciones/cila.png',
      alt: 'CILA — Confederación Inmobiliaria Latinoamericana',
      imgClass: 'is-cila',
      href: 'afiliaciones.html',
    },
    {
      short: 'BNA',
      name: 'Barra Nacional de Abogados',
      role: 'Facultad de Derecho · Membresía Institucional',
      src: './assets/img/afiliaciones/bna.png',
      alt: 'BNA — Barra Nacional de Abogados, Facultad de Derecho',
      imgClass: 'is-bna',
      href: 'afiliaciones.html',
    },
    {
      short: 'ASIVE',
      name: 'ASIVE',
      role: 'Alianza Institucional CC&A Abogados',
      src: './assets/img/afiliaciones/asive.png',
      alt: 'ASIVE — Afiliación institucional CC&A Abogados',
      imgClass: 'is-asive',
      href: 'afiliaciones.html',
    },
    {
      short: 'OMCA',
      name: 'OMCA',
      role: 'Orden Mexicana Colegio de la Abogacía',
      src: './assets/img/afiliaciones/omca.png',
      alt: 'OMCA — Orden Mexicana Colegio de la Abogacía',
      imgClass: 'is-omca',
      href: 'afiliaciones.html',
    },
    {
      short: 'Honoris',
      name: 'Claustro Doctoral Honoris Causa',
      role: 'Reconocimiento Académico · Honoris Causa',
      src: './assets/img/afiliaciones/claustro-doctoral-honoris-causa.png',
      alt: 'Claustro Doctoral Honoris Causa',
      imgClass: 'is-honoris',
      href: 'afiliaciones.html',
    },
    {
      short: 'UNICEF',
      name: 'UNICEF',
      role: 'Fondo de las Naciones Unidas para la Infancia',
      src: './assets/img/afiliaciones/unicef.png',
      alt: 'UNICEF',
      imgClass: 'is-unicef',
      href: 'afiliaciones.html',
    },
  ];

  var COUNT = AFFILIATIONS.length;
  var STEP_ANGLE = (Math.PI * 2) / COUNT;
  var AUTO_INTERVAL_MS = 3800;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function formatIndex(idx) {
    return '0' + (idx + 1) + ' / 0' + COUNT;
  }

  function shortestAngleDiff(current, target) {
    var diff = (target - current) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  function initAffiliations3D() {
    var section = document.getElementById('afiliaciones-3d');
    if (!section) return;

    var stage = section.querySelector('.cca-aff3d-stage');
    var world = section.querySelector('.cca-aff3d-world');
    var tabsWrap = section.querySelector('[data-aff3d-tabs]');
    var prevBtn = section.querySelector('[data-aff3d-prev]');
    var nextBtn = section.querySelector('[data-aff3d-next]');
    var indexEl = section.querySelector('[data-aff3d-index]');
    var nameEl = section.querySelector('[data-aff3d-name]');
    var roleEl = section.querySelector('[data-aff3d-role]');

    if (!stage || !world) return;

    var prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      section.classList.add('is-static');
      world.innerHTML = '';
      AFFILIATIONS.forEach(function (item) {
        var a = document.createElement('a');
        a.className = 'cca-aff3d-card is-static-card';
        a.href = item.href;
        a.setAttribute('aria-label', item.name + ' — Ver afiliaciones');
        a.innerHTML =
          '<div class="cca-aff3d-img-wrap">' +
            '<img class="' + item.imgClass + '" src="' + item.src + '" alt="' + item.alt + '" loading="lazy" />' +
          '</div>' +
          '<span class="cca-aff3d-card-label">' + item.short + '</span>';
        world.appendChild(a);
      });
      return;
    }

    var planes = [];
    var tabs = [];
    world.innerHTML = '';
    if (tabsWrap) tabsWrap.innerHTML = '';

    var dragMovedDistance = 0;

    function updateActiveMeta(idx) {
      var item = AFFILIATIONS[idx];
      if (!item) return;
      if (indexEl) indexEl.textContent = formatIndex(idx);
      if (nameEl) nameEl.textContent = item.name;
      if (roleEl) roleEl.textContent = item.role;

      tabs.forEach(function (tab, i) {
        var active = i === idx;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.setAttribute('tabindex', active ? '0' : '-1');
      });

      planes.forEach(function (p, i) {
        p.el.classList.toggle('is-front', i === idx);
      });
    }

    AFFILIATIONS.forEach(function (item, i) {
      var el = document.createElement('a');
      el.className = 'cca-aff3d-card' + (i === 0 ? ' is-front' : '');
      el.href = item.href;
      el.setAttribute('aria-label', item.name + ' — Entrar a Afiliaciones');
      el.draggable = false;
      el.innerHTML =
        '<div class="cca-aff3d-img-wrap">' +
          '<img class="' + item.imgClass + '" src="' + item.src + '" alt="' + item.alt + '" draggable="false" />' +
        '</div>' +
        '<div class="cca-aff3d-card-foot">' +
          '<span class="cca-aff3d-card-label">' + item.short + '</span>' +
          '<span class="cca-aff3d-card-link" aria-hidden="true">Entrar <i class="fas fa-arrow-right"></i></span>' +
        '</div>';

      var planeObj = {
        index: i,
        el: el,
        img: el.querySelector('img'),
        hovered: false,
      };

      el.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'touch') return;
        planeObj.hovered = true;
        el.classList.add('is-hovered');
        state.paused = true;
      });
      el.addEventListener('pointerleave', function () {
        planeObj.hovered = false;
        el.classList.remove('is-hovered');
        state.paused = state.stageHovered;
        state.lastStepTime = performance.now();
      });
      el.addEventListener('focus', function () {
        planeObj.hovered = true;
        el.classList.add('is-hovered');
        state.paused = true;
        goToIndex(i);
      });
      el.addEventListener('blur', function () {
        planeObj.hovered = false;
        el.classList.remove('is-hovered');
        state.paused = false;
        state.lastStepTime = performance.now();
      });
      el.addEventListener('click', function (e) {
        if (dragMovedDistance > 10) {
          e.preventDefault();
        }
      });

      world.appendChild(el);
      planes.push(planeObj);

      if (tabsWrap) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cca-aff3d-tab' + (i === 0 ? ' is-active' : '');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        btn.setAttribute('aria-label', 'Mostrar ' + item.name);
        btn.textContent = item.short;
        btn.addEventListener('click', function () {
          goToIndex(i);
        });
        tabsWrap.appendChild(btn);
        tabs.push(btn);
      }
    });

    var state = {
      isVisible: false,
      activeIndex: 0,
      angle: 0,
      targetAngle: 0,
      lastStepTime: performance.now(),
      stageHovered: false,
      paused: false,
      dragging: false,
      dragStartX: 0,
      dragStartAngle: 0,
      pointerX: 0,
      pointerY: 0,
      smoothPX: 0,
      smoothPY: 0,
      rafId: null,
      lastTime: null,
      width: stage.clientWidth || 1000,
      height: stage.clientHeight || 360,
    };

    function updateStageSize() {
      state.width = stage.clientWidth || window.innerWidth || 1000;
      state.height = stage.clientHeight || 360;
    }

    function goToIndex(idx) {
      var normalized = ((idx % COUNT) + COUNT) % COUNT;
      var desiredAngle = -normalized * STEP_ANGLE;
      state.targetAngle = state.angle + shortestAngleDiff(state.angle, desiredAngle);
      state.activeIndex = normalized;
      state.lastStepTime = performance.now();
      updateActiveMeta(normalized);
      ensureRunning();
    }

    function stepBy(delta) {
      goToIndex(state.activeIndex + delta);
    }

    function syncActiveFromAngle() {
      var raw = Math.round(-state.angle / STEP_ANGLE);
      var idx = ((raw % COUNT) + COUNT) % COUNT;
      if (idx !== state.activeIndex) {
        state.activeIndex = idx;
        updateActiveMeta(idx);
      }
    }

    function render(now, dt) {
      // Poised architectural cadence: advance gently to next seal when unpaused
      if (
        !state.paused &&
        !state.dragging &&
        !document.hidden &&
        now - state.lastStepTime >= AUTO_INTERVAL_MS
      ) {
        stepBy(1);
      }

      // Silky damped orbital ease (or direct follow while dragging)
      if (!state.dragging) {
        var angleDiff = state.targetAngle - state.angle;
        state.angle += angleDiff * Math.min(1, dt * 5.2);
        if (Math.abs(angleDiff) < 0.0005) {
          state.angle = state.targetAngle;
        }
      }

      // Subtle pointer parallax
      state.smoothPX += (state.pointerX - state.smoothPX) * Math.min(1, dt * 4.5);
      state.smoothPY += (state.pointerY - state.smoothPY) * Math.min(1, dt * 4.5);

      var isMobile = state.width < 768;
      var isTablet = state.width >= 768 && state.width < 1100;

      // Wide elliptical radii keep all 7 seals distinctly separated in crescent tiers
      var radiusX = isMobile
        ? Math.min(state.width * 0.43, 180)
        : isTablet
        ? Math.min(state.width * 0.41, 330)
        : Math.min(state.width * 0.40, 445);
      var radiusY = isMobile ? 38 : 64;
      var floatTime = now * 0.0014;

      planes.forEach(function (p) {
        var theta = state.angle + p.index * STEP_ANGLE;
        var sinT = Math.sin(theta);
        var cosT = Math.cos(theta); // 1 = front spotlight, -1 = rear
        var depth = (cosT + 1) * 0.5; // 0..1

        // Gentle staggered harmonic levitation (poised floating feel)
        var bob = Math.sin(floatTime + p.index * 1.25) * (isMobile ? 3.0 : 5.0);

        var x = sinT * radiusX - state.smoothPX * (6 + depth * 12);
        var y = (cosT * radiusY - 6) + bob - state.smoothPY * (4 + depth * 8);

        // True 3D Z-elevation & inward architectural angle
        var z = (depth - 0.5) * (isMobile ? 170 : 300);
        var scaleBase = isMobile
          ? 0.60 + Math.pow(depth, 1.4) * 0.44
          : 0.64 + Math.pow(depth, 1.4) * 0.44;
        var scale = p.hovered ? Math.max(scaleBase * 1.05, 1.04) : scaleBase;
        var rotY = -sinT * (isMobile ? 14 : 20) - state.smoothPX * 4;
        var rotX = (1 - depth) * 4 + state.smoothPY * 3;

        // Opaque solid porcelain plates at all times (ZERO ghost transparency!)
        var logoOpacity = p.hovered ? 1 : 0.46 + Math.pow(depth, 1.6) * 0.54;
        var logoGray = p.hovered ? 0 : Math.max(0, (1 - Math.pow(depth, 1.8)) * 92);

        p.el.style.zIndex = String(p.hovered ? 80 : Math.round(10 + depth * 50));
        p.el.style.transform =
          'translate(-50%, -50%) translate3d(' +
          x.toFixed(1) +
          'px, ' +
          y.toFixed(1) +
          'px, ' +
          z.toFixed(1) +
          'px) rotateX(' +
          rotX.toFixed(2) +
          'deg) rotateY(' +
          rotY.toFixed(2) +
          'deg) scale(' +
          scale.toFixed(3) +
          ')';

        if (p.img) {
          var isCila = p.img.classList.contains('is-cila');
          var baseFilter = isCila ? 'brightness(1.06) contrast(1.08) ' : '';
          p.img.style.filter =
            baseFilter + 'grayscale(' + logoGray.toFixed(0) + '%)';
          p.img.style.opacity = logoOpacity.toFixed(3);
        }
      });
    }

    function tick(now) {
      if (!state.isVisible || document.hidden) {
        state.rafId = null;
        state.lastTime = null;
        return;
      }
      if (state.lastTime === null) state.lastTime = now;
      var dt = Math.min(0.05, Math.max(0.001, (now - state.lastTime) / 1000));
      state.lastTime = now;

      render(now, dt);
      state.rafId = window.requestAnimationFrame(tick);
    }

    function ensureRunning() {
      if (state.isVisible && !document.hidden && state.rafId === null) {
        state.lastTime = null;
        state.rafId = window.requestAnimationFrame(tick);
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        stepBy(-1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        stepBy(1);
      });
    }

    stage.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch') return;
      state.stageHovered = true;
      state.paused = true;
    });

    stage.addEventListener('pointerleave', function () {
      state.stageHovered = false;
      state.paused = false;
      state.pointerX = 0;
      state.pointerY = 0;
      state.lastStepTime = performance.now();
    });

    stage.addEventListener(
      'pointermove',
      function (e) {
        if (state.dragging) {
          var dx = e.clientX - state.dragStartX;
          dragMovedDistance = Math.max(dragMovedDistance, Math.abs(dx));
          state.angle = state.dragStartAngle + dx * 0.0075;
          state.targetAngle = state.angle;
          syncActiveFromAngle();
          return;
        }
        if (e.pointerType === 'touch') return;
        var rect = stage.getBoundingClientRect();
        state.pointerX = clamp(((e.clientX - rect.left) / (rect.width || 1)) * 2 - 1, -1, 1);
        state.pointerY = clamp(((e.clientY - rect.top) / (rect.height || 1)) * 2 - 1, -1, 1);
      },
      { passive: true }
    );

    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'touch' && e.button !== 0) return;
      state.dragging = true;
      state.paused = true;
      dragMovedDistance = 0;
      state.dragStartX = e.clientX;
      state.dragStartAngle = state.angle;
      state.lastStepTime = performance.now();
    });

    window.addEventListener('pointerup', function () {
      if (!state.dragging) return;
      state.dragging = false;
      state.paused = state.stageHovered;
      // Snap cleanly to the closest seal after a swipe/drag
      var nearest = ((Math.round(-state.angle / STEP_ANGLE) % COUNT) + COUNT) % COUNT;
      goToIndex(nearest);
      window.setTimeout(function () {
        dragMovedDistance = 0;
      }, 60);
    });

    section.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(1);
      }
    });

    window.addEventListener('resize', updateStageSize, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        state.lastStepTime = performance.now();
        ensureRunning();
      }
    });

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            state.isVisible = entry.isIntersecting;
            if (state.isVisible) {
              updateStageSize();
              state.lastStepTime = performance.now();
              ensureRunning();
            }
          });
        },
        { threshold: 0.08 }
      );
      observer.observe(section);
    } else {
      state.isVisible = true;
      ensureRunning();
    }

    // Immediate first frame so layout is poised from pixel 0
    updateStageSize();
    updateActiveMeta(0);
    render(performance.now(), 0.016);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAffiliations3D);
  } else {
    initAffiliations3D();
  }
})();
