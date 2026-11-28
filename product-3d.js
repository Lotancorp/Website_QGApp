/* View 3D: the 360° turntable of a product (made with QG Turntable Studio, folder turntable/<name>/).
   products.json: "turntable": "turntable/<name>/index.html" on the product. storepage.js calls QG3D.show(prod)
   when the product popup opens; the button shows only when the product has a turntable. */
(function () {
  const overlay = document.createElement('div');
  overlay.className = 'qg3d-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML =
    '<div class="qg3d-panel" role="dialog" aria-modal="true" aria-label="3D view">' +
    '<button type="button" class="qg3d-close" aria-label="Close 3D view">&times;</button>' +
    '<iframe class="qg3d-frame" title="3D view" loading="lazy"></iframe></div>';
  const frame = overlay.querySelector('.qg3d-frame');

  function close() {
    overlay.setAttribute('aria-hidden', 'true');
    frame.src = 'about:blank';                       // stop the spinning page and its downloads
  }
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  overlay.querySelector('.qg3d-close').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && overlay.getAttribute('aria-hidden') === 'false') close(); });

  function url(prod) {
    let u = prod && typeof prod.turntable === 'string' ? prod.turntable.trim() : '';
    if (!u) return '';
    if (u.endsWith('/')) u += 'index.html';
    return u;
  }

  function show(prod) {
    if (!overlay.isConnected) document.body.appendChild(overlay);
    const button = document.getElementById('productView3D');
    if (!button) return;
    const u = url(prod);
    button.style.display = u ? 'inline-flex' : 'none';
    button.onclick = u ? () => { frame.src = u; overlay.setAttribute('aria-hidden', 'false'); } : null;
  }

  window.QG3D = { show, close };
})();
