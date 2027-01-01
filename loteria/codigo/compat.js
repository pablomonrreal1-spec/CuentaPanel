/* Arreglos para Safari viejo (iPadOS 12 a 15). Se ejecuta antes que el juego y está escrito en JavaScript antiguo a propósito. */
(function () {
  var h = document.documentElement, err = '', css = function (p, v) { try { return !!(window.CSS && CSS.supports && CSS.supports(p, v)); } catch (e) { return false; } };
  window.addEventListener('error', function (e) { if (e.message && !err) err = e.message + ' (' + e.lineno + ')'; });
  setTimeout(function () { var a = document.getElementById('app'); if (a && a.childElementCount) return; var d = document.createElement('div'), v = (navigator.userAgent.match(/(?:Version|OS|CriOS)[\/ ][\d._]+/g) || []).join(', ');
    d.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;padding:60px 30px;background:#4a1470;color:#fff;font:600 20px/1.5 sans-serif;text-align:center;z-index:99'; d.textContent = 'La Lotería no pudo abrir en este navegador. Actualiza tu dispositivo o abre el enlace en otro, y manda captura de esto: ' + (err || 'sin detalle') + '. ' + v; document.body.appendChild(d); }, 9000);
  if (!css('height', '1dvh')) { var alto = function () { h.style.setProperty('--dvh', window.innerHeight / 100 + 'px'); }; alto(); window.addEventListener('resize', alto); }
  /* separación entre elementos en fila: Safari 14.1 */
  document.addEventListener('DOMContentLoaded', function () { var f = document.createElement('div'); f.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden'; f.appendChild(document.createElement('div')); f.appendChild(document.createElement('div')); document.body.appendChild(f); if (f.scrollHeight !== 1) h.classList.add('sinsep'); document.body.removeChild(f); });
  /* WebP: Safari 14 */
  if (!window.BigInt) h.classList.add('sinwebp'); else { var i = new Image(); i.onerror = function () { h.classList.add('sinwebp'); window.dispatchEvent(new Event('sinwebp')); }; i.src = 'data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA'; }
  /* proporción de las cartas (Safari 15) y letra a la medida de cada carta (Safari 16) */
  var prop = css('aspect-ratio', '1'), med = css('width', '1cqw'); if (prop && med) return; h.classList.add('sinmed');
  var t = 0, mide = function () { t = 0; var l = document.querySelectorAll('.ct,.hue'), w = [], k; for (k = 0; k < l.length; k++) w[k] = l[k].clientWidth; for (k = 0; k < l.length; k++) if (w[k]) { if (!med) l[k].style.setProperty('--q', w[k] / 100 + 'px'); if (!prop) l[k].style.height = Math.round(w[k] * 1.35 * 10) / 10 + 'px'; } }, pide = function () { if (!t) t = requestAnimationFrame(mide); };
  document.addEventListener('DOMContentLoaded', function () { new MutationObserver(function () { mide(); pide(); }).observe(document.body, { childList: true, subtree: true }); });
  window.addEventListener('resize', pide); window.addEventListener('load', pide);
})();
