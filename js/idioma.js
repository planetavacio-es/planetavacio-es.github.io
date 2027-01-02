// Español e inglés. Lo elegido se recuerda en este aparato. L('español', 'inglés') devuelve el texto del idioma en uso.
(function (g) {
  'use strict';
  const lee = () => { try { return localStorage.getItem('idioma'); } catch (e) { return null; } }, guarda = v => { try { localStorage.setItem('idioma', v); } catch (e) { } };
  const pide = new URLSearchParams(location.search).get('lang'), avisa = []; let carga = null;
  const I = { lengua: /^(es|en)$/.test(pide || '') ? pide : lee() || (/^es|^ca|^gl|^eu/i.test(navigator.language || 'es') ? 'es' : 'en'), en: false,
    x: s => I.en && g.INGLES && g.INGLES[s] || s, L: (es, en) => I.en ? en : es, cambia: f => avisa.push(f),
    // El HTML lleva el español escrito y el inglés en data-en (texto), data-en-aria, data-en-ph y data-en-alt
    pinta(raiz = document) {
      for (const [d, p] of [['en', 'innerHTML'], ['enAria', 'aria-label'], ['enPh', 'placeholder'], ['enAlt', 'alt']]) raiz.querySelectorAll('[data-' + d.replace(/[A-Z]/g, c => '-' + c.toLowerCase()) + ']').forEach(e => { const k = '_' + d; if (e[k] === undefined) e[k] = p === 'innerHTML' ? e.innerHTML : e.getAttribute(p); const v = I.en ? e.dataset[d] : e[k]; if (p === 'innerHTML') { if (e.innerHTML !== v) e.innerHTML = v; } else e.setAttribute(p, v); });
      document.documentElement.lang = I.lengua; if (document.getElementById('globo')) document.title = I.L('El planeta vacío', 'The Empty Planet') + ' · @habitanteuno'; document.querySelectorAll('[data-lengua]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lengua === I.lengua)); const m = document.querySelector('link[rel=manifest]'); if (m) m.href = I.en ? 'app-en.webmanifest' : 'app.webmanifest';
    },
    textos: () => g.INGLES ? Promise.resolve() : carga || (carga = new Promise((ok, mal) => { const s = document.createElement('script'); s.src = 'js/ingles.js'; s.onload = ok; s.onerror = () => { carga = null; mal(new Error('idioma')); }; document.head.append(s); })),
    async pon(l) { if (l === 'en') await I.textos(); I.lengua = l; I.en = l === 'en'; guarda(l); I.pinta(); avisa.forEach(f => f()); }
  };
  g.Idioma = I; g.L = I.L;
})(window);
