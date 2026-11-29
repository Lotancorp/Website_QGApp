/* View 3D: the 360° turntable of a product (made with QG Turntable Studio, folder turntable/<name>/).
   products.json: "turntable": "turntable/<name>/index.html" on the product, or a list of them when the product has
   several sets (e.g. [".../dragon_knight_armor_wr/index.html", ".../dragon_knight_armor_rg/index.html", ...]).
   With a list the window shows one button per set, named after the part of the folder names that differs (WR, RG).
   storepage.js calls QG3D.show(prod) when the product popup opens; the button shows only when the product has a
   turntable. */
(function () {
  const overlay = document.createElement('div');
  overlay.className = 'qg3d-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML =
    '<div class="qg3d-panel" role="dialog" aria-modal="true" aria-label="3D view">' +
    '<button type="button" class="qg3d-close" aria-label="Close 3D view">&times;</button>' +
    '<div class="qg3d-sets" aria-label="Sets" hidden></div>' +
    '<iframe class="qg3d-frame" title="3D view" loading="lazy"></iframe></div>';
  const frame = overlay.querySelector('.qg3d-frame');
  const sets = overlay.querySelector('.qg3d-sets');

  function close() {
    overlay.setAttribute('aria-hidden', 'true');
    frame.src = 'about:blank';                       // stop the spinning page and its downloads
  }
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  overlay.querySelector('.qg3d-close').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && overlay.getAttribute('aria-hidden') === 'false') close(); });

  function urls(prod) {
    const raw = prod ? prod.turntable : null;
    const list = Array.isArray(raw) ? raw : [raw];
    return list.filter(u => typeof u === 'string' && u.trim())
      .map(u => { u = u.trim(); return u.endsWith('/') ? u + 'index.html' : u; })
      .filter((u, i, all) => all.indexOf(u) === i);
  }

  // dragon_knight_armor_wr, dragon_knight_armor_rg -> WR, RG (the words after the shared start)
  function labels(list) {
    const words = list.map(u => (u.split('/').slice(-2, -1)[0] || '').split(/[_-]+/));
    let shared = 0;
    while (words.every(w => w.length > shared + 1 && w[shared] === words[0][shared])) shared++;
    return words.map((w, i) => {
      const rest = w.slice(shared).join(' ');
      return list.length > 1 && rest ? (rest.length <= 3 ? rest.toUpperCase() : rest.replace(/\b\w/g, c => c.toUpperCase()))
                                     : 'View ' + (i + 1);
    });
  }

  function open(list, index) {
    sets.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    frame.src = list[index];
  }

  function show(prod) {
    if (!overlay.isConnected) document.body.appendChild(overlay);
    const button = document.getElementById('productView3D');
    if (!button) return;
    const list = urls(prod);
    button.style.display = list.length ? 'inline-flex' : 'none';
    if (!list.length) { button.onclick = null; return; }
    button.onclick = () => {
      sets.textContent = '';
      sets.hidden = list.length < 2;
      if (list.length > 1) labels(list).forEach((label, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = label;
        b.addEventListener('click', () => open(list, i));
        sets.appendChild(b);
      });
      open(list, 0);
      overlay.setAttribute('aria-hidden', 'false');
    };
  }

  window.QG3D = { show, close };
})();
