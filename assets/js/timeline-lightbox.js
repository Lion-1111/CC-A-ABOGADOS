/**
 * CC&A Corporativo Legal — Visor "Saltado" de Tarjetas Históricas
 * - En computadora: Al pasar el ratón (hover) por la tarjeta se amplía con zoom.
 *   Al salir de la tarjeta con el ratón se cierra automáticamente sin requerir clic.
 *   Al hacer clic (o presionar Enter/Espacio) se fija en pantalla hasta cerrar.
 * - En celular/tablet: Al tocar la tarjeta se fija en pantalla completa;
 *   tocar en cualquier parte o en "×" la cierra.
 */
(function() {
  'use strict';

  var overlay = null;
  var overlayImg = null;
  var overlayHint = null;
  var closeTimer = null;
  var hoverTimer = null;
  var isLocked = false; // true si se fijó con clic, tap o teclado
  var activeTrigger = null;
  var lastTouchTime = 0;
  var lastPointerX = null;
  var lastPointerY = null;
  var globalGuardsBound = false;

  function isMouseLikeEvent(e) {
    if (e && typeof e.pointerType === 'string' && e.pointerType) {
      return e.pointerType !== 'touch';
    }
    return (Date.now() - lastTouchTime) > 700;
  }

  function isActuallyHovered(el) {
    return !!(el && el.matches && el.matches(':hover'));
  }

  function isPointerInsideRect(el, x, y) {
    if (!el || x === null || y === null) return false;
    var rect = el.getBoundingClientRect();
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  }

  function createOverlay() {
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.id = 'ccaPureZoomOverlay';
    overlay.className = 'cca-pure-zoom-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Tarjeta histórica ampliada');

    overlay.innerHTML =
      '<div class="cca-pz-backdrop"></div>' +
      '<button type="button" class="cca-pz-close" aria-label="Cerrar">&times;</button>' +
      '<div class="cca-pz-container">' +
        '<img class="cca-pz-image" src="" alt="Tarjeta histórica CC&A" />' +
      '</div>' +
      '<div class="cca-pz-hint"><i class="fas fa-times-circle"></i> Toca o haz clic para cerrar</div>';

    document.body.appendChild(overlay);
    overlayImg = overlay.querySelector('.cca-pz-image');
    overlayHint = overlay.querySelector('.cca-pz-hint');

    // En modo fijado (clic/tap), hacer clic en cualquier parte cierra el visor
    overlay.addEventListener('click', function() {
      if (isLocked || overlay.classList.contains('active')) {
        closeOverlay(true);
      }
    });

    bindGlobalGuards();

    return overlay;
  }

  function bindGlobalGuards() {
    if (globalGuardsBound) return;
    globalGuardsBound = true;

    // Cerrar con Escape
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && overlay && overlay.classList.contains('active')) {
        closeOverlay(true);
      }
    });

    // Red de seguridad: si el puntero ya no está sobre la tarjeta activa, cerrar
    var moveEvent = window.PointerEvent ? 'pointermove' : 'mousemove';
    document.addEventListener(moveEvent, function(e) {
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      if (!overlay || isLocked || !overlay.classList.contains('active')) return;
      if (e.pointerType === 'touch') return;

      if (activeTrigger && !activeTrigger.contains(e.target)) {
        var siblingCard = e.target && e.target.closest
          ? e.target.closest('.cca-tl-interactive-card, .cca-separador-item')
          : null;
        if (!siblingCard) {
          closeOverlay(false);
        }
      }
    }, { passive: true });

    // Si el usuario hace scroll y la tarjeta sale de debajo del cursor, cerrar de inmediato
    window.addEventListener('scroll', function() {
      if (!overlay || isLocked || !overlay.classList.contains('active')) return;
      if (!activeTrigger) {
        closeOverlay(true);
        return;
      }
      if (!isActuallyHovered(activeTrigger) && !isPointerInsideRect(activeTrigger, lastPointerX, lastPointerY)) {
        closeOverlay(true);
      }
    }, { passive: true });

    // Si el cursor sale de la ventana o pierde foco, cerrar vista previa hover
    document.documentElement.addEventListener('mouseleave', function() {
      if (overlay && !isLocked && overlay.classList.contains('active')) {
        closeOverlay(true);
      }
    });

    window.addEventListener('blur', function() {
      if (overlay && !isLocked && overlay.classList.contains('active')) {
        closeOverlay(true);
      }
    });
  }

  function openOverlay(src, alt, lock, triggerEl) {
    if (!src) return;
    createOverlay();
    clearTimeout(closeTimer);
    clearTimeout(hoverTimer);

    overlayImg.src = src;
    if (alt) overlayImg.alt = alt;

    // Detectar si la imagen es vertical (tall) o horizontal (wide) para el tamaño ideal
    if (src.indexOf('1.svg') !== -1 || src.indexOf('4.svg') !== -1 || src.indexOf('Separador') !== -1) {
      overlayImg.classList.add('tall-doc');
      overlayImg.classList.remove('wide-card');
    } else {
      overlayImg.classList.add('wide-card');
      overlayImg.classList.remove('tall-doc');
    }

    isLocked = !!lock;
    activeTrigger = triggerEl || null;

    if (isLocked) {
      overlay.classList.remove('is-hover-preview');
      overlay.setAttribute('aria-modal', 'true');
      if (overlayHint) {
        overlayHint.innerHTML = '<i class="fas fa-times-circle"></i> Toca o haz clic para cerrar';
      }
      document.body.style.overflow = 'hidden';
    } else {
      overlay.classList.add('is-hover-preview');
      overlay.setAttribute('aria-modal', 'false');
      if (overlayHint) {
        overlayHint.innerHTML = '<i class="fas fa-mouse-pointer"></i> Sal de la tarjeta para cerrar &bull; Clic para fijar';
      }
      document.body.style.overflow = '';
    }

    overlay.classList.add('active');
  }

  function closeOverlay(immediate) {
    if (!overlay) return;
    clearTimeout(hoverTimer);
    clearTimeout(closeTimer);

    var finalizeClose = function() {
      if (!overlay) return;
      overlay.classList.remove('active');
      overlay.classList.remove('is-hover-preview');
      document.body.style.overflow = '';
      isLocked = false;
      activeTrigger = null;
    };

    if (immediate) {
      finalizeClose();
    } else {
      closeTimer = setTimeout(finalizeClose, 75);
    }
  }

  function bindInteractiveElement(el, hoverDelayMs) {
    el.style.cursor = 'zoom-in';

    var getImg = function() {
      return el.querySelector('img');
    };

    var enterEvt = window.PointerEvent ? 'pointerenter' : 'mouseenter';
    var leaveEvt = window.PointerEvent ? 'pointerleave' : 'mouseleave';

    el.addEventListener(enterEvt, function(e) {
      if (!isMouseLikeEvent(e) || isLocked) return;
      clearTimeout(closeTimer);
      clearTimeout(hoverTimer);

      var switchingCards = !!(overlay && overlay.classList.contains('active') && !isLocked);
      var delay = switchingCards ? 40 : hoverDelayMs;

      hoverTimer = setTimeout(function() {
        var img = getImg();
        if (img && !isLocked && (isActuallyHovered(el) || isPointerInsideRect(el, lastPointerX, lastPointerY))) {
          openOverlay(img.currentSrc || img.src, img.alt, false, el);
        }
      }, delay);
    });

    el.addEventListener(leaveEvt, function(e) {
      if (!isMouseLikeEvent(e)) return;
      clearTimeout(hoverTimer);
      if (!isLocked && (!activeTrigger || activeTrigger === el)) {
        closeOverlay(false);
      }
    });

    // Al tocar o hacer clic: fija la imagen ampliada en pantalla
    el.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      var img = getImg();
      if (img) {
        openOverlay(img.currentSrc || img.src, img.alt, true, el);
      }
    });

    // Accesibilidad por teclado (Enter / Espacio)
    el.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        var img = getImg();
        if (img) {
          openOverlay(img.currentSrc || img.src, img.alt, true, el);
        }
      }
    });
  }

  function setupElements() {
    document.addEventListener('touchstart', function() {
      lastTouchTime = Date.now();
    }, { passive: true });

    // 1. Tarjetas interactivas 1999, 2006, 2018
    var cards = document.querySelectorAll('.cca-tl-interactive-card');
    cards.forEach(function(card) {
      bindInteractiveElement(card, 85);
    });

    // 2. Separadores 2022+ (Estudiando, Creando, Pensando)
    var separadores = document.querySelectorAll('.cca-separador-item');
    separadores.forEach(function(sep) {
      bindInteractiveElement(sep, 140);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupElements);
  } else {
    setupElements();
  }

  window.ccaZoomCard = {
    open: openOverlay,
    close: closeOverlay
  };
})();
