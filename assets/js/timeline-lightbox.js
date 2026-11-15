/**
 * CC&A Corporativo Legal — Visor "Saltado" de Tarjetas Históricas
 * Permite leer perfectamente cada tarjeta y documento:
 * - En computadora: Al pasar el ratón (hover) ¡ZAS! salta la imagen en grande.
 *   Al quitar el ratón regresa a su lugar suavemente.
 *   Al hacer clic se queda fijada en pantalla.
 * - En celular: Al tocar con el dedo ("al tocar") ¡ZAS! salta la imagen
 *   en pantalla completa bien ajustada para leerla con facilidad.
 * - Tocar o hacer clic en cualquier parte cierra la imagen.
 */
(function() {
  'use strict';

  var overlay = null;
  var overlayImg = null;
  var closeTimer = null;
  var hoverTimer = null;
  var isLocked = false; // true si se abrió con clic o tap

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

    // Cerrar al hacer clic en el fondo o en la imagen
    overlay.addEventListener('click', function(e) {
      closeOverlay(true);
    });

    // En computadora: mantener abierto mientras el cursor esté sobre el overlay
    overlay.addEventListener('mouseenter', function() {
      if (!isLocked) {
        clearTimeout(closeTimer);
      }
    });

    overlay.addEventListener('mouseleave', function() {
      if (!isLocked) {
        closeOverlay(false);
      }
    });

    // Cerrar con Escape
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && overlay.classList.contains('active')) {
        closeOverlay(true);
      }
    });

    return overlay;
  }

  function openOverlay(src, alt, lock) {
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
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeOverlay(immediate) {
    if (!overlay) return;
    clearTimeout(hoverTimer);
    if (immediate) {
      clearTimeout(closeTimer);
      overlay.classList.remove('active');
      document.body.style.overflow = '';
      isLocked = false;
    } else {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(function() {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        isLocked = false;
      }, 160);
    }
  }

  function setupElements() {
    var isTouchDevice = ('ontouchstart' in window || navigator.maxTouchPoints > 0);

    // 1. Tarjetas interactivas 1999, 2006, 2018
    var cards = document.querySelectorAll('.cca-tl-interactive-card');
    cards.forEach(function(card) {
      card.style.cursor = 'zoom-in';

      var getImg = function() {
        return card.querySelector('img');
      };

      // EN COMPUTADORA: al pasar el ratón (hover) ¡ZAS! salta la imagen
      if (!isTouchDevice) {
        card.addEventListener('mouseenter', function() {
          clearTimeout(closeTimer);
          clearTimeout(hoverTimer);
          hoverTimer = setTimeout(function() {
            var img = getImg();
            if (img && card.matches(':hover')) {
              openOverlay(img.currentSrc || img.src, img.alt, false);
            }
          }, 90);
        });

        card.addEventListener('mouseleave', function() {
          clearTimeout(hoverTimer);
          if (!isLocked) {
            closeOverlay(false);
          }
        });
      }

      // AL TOCAR O HACER CLIC: abre y fija la imagen en grande
      card.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        var img = getImg();
        if (img) {
          openOverlay(img.currentSrc || img.src, img.alt, true);
        }
      });
    });

    // 2. Separadores 2022+ (Estudiando, Creando, Pensando)
    var separadores = document.querySelectorAll('.cca-separador-item');
    separadores.forEach(function(sep) {
      sep.style.cursor = 'zoom-in';

      var getImg = function() {
        return sep.querySelector('img');
      };

      if (!isTouchDevice) {
        sep.addEventListener('mouseenter', function() {
          clearTimeout(closeTimer);
          clearTimeout(hoverTimer);
          // Retardo de 240ms para disfrutar el abanico antes de saltar la imagen
          hoverTimer = setTimeout(function() {
            var img = getImg();
            if (img && sep.matches(':hover')) {
              openOverlay(img.currentSrc || img.src, img.alt, false);
            }
          }, 240);
        });

        sep.addEventListener('mouseleave', function() {
          clearTimeout(hoverTimer);
          if (!isLocked) {
            closeOverlay(false);
          }
        });
      }

      sep.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        var img = getImg();
        if (img) {
          openOverlay(img.currentSrc || img.src, img.alt, true);
        }
      });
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
