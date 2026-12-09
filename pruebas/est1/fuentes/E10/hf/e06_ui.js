/* E06 · piezas reutilizables (HF.E06.UI) · extraídas de NAV01 v4 (19/11/2026) · knowledge/22 §F y §G.
   Se usan dentro de index.html; los estilos están en e06_ui.css. Nada de esto dibuja personas: solo interfaz, tipografía e íconos Lucide. */
(function () {
  const HF = window.HF, E = HF.E06, clamp = E.clamp;
  const UI = (E.UI = {});

  /* Íconos Lucide de línea (se agregan más con UI.SVG.nombre = '<path …/>') */
  UI.SVG = {
    repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    hourglass: '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',
    eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    check: '<path d="M21.801 10A10 10 0 1 1 17 3.335"/><path d="m9 11 3 3L22 4"/>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    msg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    searchx: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/><path d="m13.5 8.5-5 5"/><path d="m8.5 8.5 5 5"/>',   // «búsqueda sin resultado» (22 §G)
  };
  UI.svg = (k, px, col = "#fff", sw = 2, extra = "") =>
    `<svg ${extra} width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${UI.SVG[k] || ""}</svg>`;
  UI.tick = (id) => `<svg class="tk" id="${id}" width="40" height="24" viewBox="0 0 44 26"><path d="M2 14 L9 21 L22 6 M16 18 L19 21 L34 4" fill="none" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  /* DOM */
  UI.mk = (parent, html) => { const d = document.createElement("div"); d.innerHTML = html; const el = d.firstElementChild; parent.appendChild(el); return el; };
  UI.box = (el, b) => { el.style.left = b[0] + "px"; el.style.top = b[1] + "px"; el.style.width = b[2] + "px"; el.style.height = b[3] + "px"; return el; };

  /* Componentes (tamaños fijos: los define e06_ui.css) */
  UI.phone = (mundo, id, ph, o = {}) => {
    const el = UI.mk(mundo, `<div class="ph" id="${id}" style="left:${ph.x}px;top:${ph.y}px;"></div>`);
    if (o.nm) UI.mk(el, `<div class="hd exento"><div class="av">${o.ini || o.nm[0]}</div><div class="nm">${o.nm}</div><div class="st">${o.st || "en línea"}</div></div>`);
    return el;
  };
  UI.bub = (par, id, cls, b, html, hora, tk) => UI.box(UI.mk(par, `<div class="bb ${cls}" id="${id}">${html}<div class="hr">${hora}${tk ? UI.tick(id + "tk") : ""}</div></div>`), b);
  UI.chip = (par, id, cls, b, html) => UI.box(UI.mk(par, `<div class="chp ${cls}" id="${id}">${html}</div>`), b);
  UI.pill = (mundo, id, x, y, w, n, texto) =>
    UI.mk(mundo, `<div class="pill" id="${id}" style="left:${x}px;top:${y}px;width:${w}px;"><div class="luz"></div><div class="hueco"></div><span><b class="num">${n}</b>&nbsp;&nbsp;${texto}</span></div>`);
  UI.url = (par, b, dominio) => UI.box(UI.mk(par, `<div class="url">${UI.svg("lock", 40, "#8696a0", 2.4)}<span>${dominio}</span></div>`), b);
  UI.tarjeta = (par, id, b, nombre, precio) => UI.box(UI.mk(par, `<div class="cd" id="${id}"><div class="n1">${nombre}</div><div class="pr">${precio}</div></div>`), b);
  UI.wabtn = (par, id, b, texto) => UI.box(UI.mk(par, `<div class="wabtn" id="${id}">${UI.svg("msg", 64, "#0b0b0f", 2.2)}<span>${texto}</span></div>`), b);

  /* Mapa con recorrido (22 §G1.6): bolita azul avanza por las calles y al llegar el pin cae de arriba y rebota («llegaste»).
     UI.mapa(par, id, b, {ruta:[[x,y],…]}) devuelve el contenedor; UI.mapaAnim(tl, id, t0, t1) anima el recorrido y la caída del pin. */
  UI.mapa = (par, id, b, o = {}) => {
    const w = b[2], h = b[3], r = o.ruta || [[40, h - 60], [40, h * 0.55], [w * 0.5, h * 0.55], [w * 0.5, h * 0.3]];
    const fin = r[r.length - 1];
    const d = r.map((p, i) => (i ? "L" : "M") + p[0] + " " + p[1]).join(" ");
    const el = UI.mk(par, `<div class="cd" id="${id}" style="overflow:hidden;background:#d9e2d3;"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="#dfe6da"/><path d="M0 ${h * 0.7} L${w} ${h * 0.58}" stroke="#fff" stroke-width="26"/><path d="M${w * 0.25} 0 L${w * 0.32} ${h}" stroke="#fff" stroke-width="22"/>
      <path d="M${w * 0.7} 0 L${w * 0.62} ${h}" stroke="#fff" stroke-width="18"/><path id="${id}ruta" d="${d}" fill="none" stroke="#3b82f6" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/>
      <circle id="${id}bola" r="16" fill="#3b82f6" stroke="#fff" stroke-width="5" cx="${r[0][0]}" cy="${r[0][1]}"/></svg>
      <div id="${id}pin" style="position:absolute;left:${fin[0] - 55}px;top:${fin[1] - 130}px;width:110px;height:130px;transform-origin:50% 100%;opacity:0;">${UI.svg("pin", 110, "#e8006f", 1.6).replace('fill="none"', 'fill="#e8006f"')}</div></div>`);
    UI.box(el, b); el._ruta = r; return el;
  };
  UI.mapaAnim = (tl, id, t0, t1) => {
    const ruta = document.getElementById(id + "ruta"), bola = document.getElementById(id + "bola"), len = ruta.getTotalLength();
    const o = { u: 0 };
    tl.fromTo(o, { u: 0 }, { u: 1, duration: t1 - t0, ease: "power1.inOut", immediateRender: false,
      onUpdate() { const p = ruta.getPointAtLength(len * o.u); bola.setAttribute("cx", p.x); bola.setAttribute("cy", p.y); } }, t0);
    gsap.set("#" + id + "pin", { autoAlpha: 0 });
    tl.fromTo("#" + id + "pin", { autoAlpha: 0, y: -140, scaleY: 1.2 }, { autoAlpha: 1, y: 0, scaleY: 1, duration: 0.3, ease: "power2.in", immediateRender: false }, t1);
    tl.fromTo("#" + id + "pin", { scaleY: 0.8 }, { scaleY: 1, duration: 0.4, ease: "elastic.out(1,0.4)", immediateRender: false }, t1 + 0.3);   // ¡puc! «llegaste»
  };

  /* Palabra clave (22 §F1.3): capa fija con ícono + líneas grandes. k = {id, a, b, lineas, size, y:[…], icono, w:[[t…]…], iy}.
     UI.kwBuild crea el DOM; UI.kwAnim agrega las entradas a la línea de tiempo. */
  UI.kwBuild = (capa, KW) => KW.forEach((k) => {
    const g = UI.mk(capa, `<div class="kwg" id="${k.id}"></div>`);
    UI.mk(g, `<div class="kwi" id="${k.id}i" style="top:${k.iy - 140}px;">${UI.svg(k.icono, 280, "#ffd600", 1.5)}</div>`);
    k.lineas.forEach((ln, i) => UI.mk(g, `<div class="kwl" id="${k.id}l${i}" style="font-size:${k.size}px;top:${k.y[i] - k.size * 0.55}px;">${ln}</div>`));
  });
  UI.kwAnim = (tl, KW) => KW.forEach((k) => {
    gsap.set("#" + k.id, { autoAlpha: 0 }); tl.set("#" + k.id, { autoAlpha: 1 }, k.a);
    tl.fromTo(`#${k.id}i`, { scale: 0.4, rotation: -40 }, { scale: 1, rotation: 0, duration: 0.5, ease: "back.out(1.7)", immediateRender: false }, k.a);
    k.lineas.forEach((ln, i) => {
      const ts = k.w[i][0], t0 = Math.max(k.a, ts - 0.04);
      tl.fromTo(`#${k.id}l${i}`, { scale: 0.55, y: 40, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: 0.36, ease: "back.out(1.8)", immediateRender: false }, t0);
      tl.fromTo(`#${k.id}l${i}`, { scale: 1.12 }, { scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false }, t0 + 0.36);
      gsap.set(`#${k.id}l${i}`, { autoAlpha: 0 });
    });
    tl.fromTo(`#${k.id}i`, { rotation: 0 }, { rotation: 6, duration: Math.max(0.2, k.b - k.a - 0.6), ease: "sine.inOut", immediateRender: false }, k.a + 0.5);
    tl.to("#" + k.id, { autoAlpha: 0, scale: 1.06, duration: 0.14, ease: "none", transformOrigin: "50% 50%" }, k.b - 0.1);
    tl.set("#" + k.id, { scale: 1 }, k.b + 0.1);
  });
  /* Fórmula del desenfoque (22 §F2): atenuación de palabra clave (0..1) y filtro del mundo.
     kwA(KW, t) → 0..1 · UI.filtroMundo(ka, velocidad) → texto de `filter` (≈26 px + oscurecido bajo palabra clave; desenfoque de movimiento si la cámara va rápido). */
  UI.kwA = (KW, tt) => { let a = 0; for (const k of KW) a = Math.max(a, clamp((tt - k.a) / 0.14, 0, 1) * (1 - clamp((tt - (k.b - 0.1)) / 0.16, 0, 1))); return a; };
  UI.filtroMundo = (ka, vel) => {
    const mb = clamp((vel - 600) / 300, 0, 14), b = Math.max(26 * ka, mb);
    return b > 0.4 || ka > 0.01 ? `blur(${b.toFixed(2)}px) brightness(${(1 - 0.58 * ka).toFixed(3)})` : "none";
  };
  UI.velocidad = (cam, tt) => { const h = 1 / 60, a = cam(tt - h), b = cam(tt + h), z = (a.z + b.z) / 2, dz = Math.log(b.z) - Math.log(a.z);
    return Math.hypot(b.x - a.x, b.y - a.y) * z / (2 * h) + Math.abs(dz) / (2 * h) * 500; };

  /* Subtítulos agrupados POR TRAMOS (22 §F2, bug de HF.grupos): fuera mientras haya palabra clave; cada grupo ≥ 0,5 s.
     UI.subtitulos(tl, "#subs", WORDS, KW, TOTAL, mapa?) */
  UI.subtitulos = (tl, sel, words, KW, TOTAL, MAPA = {}) => {
    const off = KW.map((k) => [k.a - 0.02, k.b]);
    const ws = (words || []).map((w) => ({ ...w, raw: w.w }));
    const limite = (s) => { const o = off.find(([a]) => a >= s - 1e-6); return o ? o[0] : TOTAL; };
    const inOff = (w) => off.some(([a, b]) => w.s < b && w.e > a);
    const groups = []; let seg = [];
    const flush = () => { if (!seg.length) return; const lim = limite(seg[0].s); const gs = []; let cur = [];
      for (const w of seg) { cur.push(w); if (/[.,:…?]$/.test(w.raw) || cur.length >= 5 || (cur.length >= 3 && w.e - cur[0].s >= 0.45)) { gs.push(cur); cur = []; } }
      if (cur.length) gs.push(cur);
      gs.forEach((g, i) => { const s = g[0].s, last = g[g.length - 1], nxt = i + 1 < gs.length ? gs[i + 1][0].s : lim;
        groups.push({ s, e: Math.min(nxt, lim, Math.max(last.e + 0.3, s + 0.55)),
          w: g.map((w) => ({ d: (MAPA[w.raw.toLowerCase()] ?? w.raw).replace(/[«»…]/g, "").toUpperCase(), s: w.s, e: w.e })) }); });
      seg = []; };
    for (const w of ws) { if (inOff(w)) flush(); else seg.push(w); }
    flush();
    HF.subtitulos(tl, sel, groups, { total: TOTAL });
    window.__subs = groups;
    return groups;
  };

  /* Ambiente navideño con periodo = duración del bucle (22 §F2): nieve, estrellas, guirnalda de 3 grupos.
     const amb = UI.ambiente({nieve:"#nieve", estrellas:"#estrellas", garl:"#garl"}, L); amb.render(tt, OFF) en render(t). Partículas permitidas (Leo 19/11). */
  UI.ambiente = (ids, L) => {
    const mk = UI.mk, $ = (s) => document.querySelector(s);
    const rnd = (() => { let s = 12345; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; })();
    const frac = (v) => v - Math.floor(v);
    const GL = ids.garl ? $(ids.garl) : null, bulbs = [], cols = ["#e8006f", "#ffd600", "#ff6a00"];
    const yS = (x) => 36 + 26 * Math.sin((x / 540) * Math.PI * 2 - 0.6);
    let d = "M -10 " + yS(-10); for (let x = 0; x <= 1090; x += 20) d += ` L ${x} ${yS(x).toFixed(1)}`;
    if (GL) mk(GL, `<svg width="1080" height="140" style="position:absolute;left:0;top:0;"><path d="${d}" fill="none" stroke="#3a3a44" stroke-width="5"/></svg>`);
    for (let i = 0; GL && i < 23; i++) { const x = 24 + i * 47, y = yS(x) + 4, c = cols[i % 3];
      bulbs.push({ el: mk(GL, `<div class="bu" style="left:${x}px;top:${y}px;background:${c};box-shadow:0 0 22px 8px ${c};"></div>`), g: i % 3 }); }
    const NI = ids.nieve ? $(ids.nieve) : null, flakes = [];
    for (let i = 0; NI && i < 46; i++) { const r = 5 + rnd() * 9;
      flakes.push({ el: mk(NI, `<i style="width:${r}px;height:${r}px;opacity:${(0.35 + rnd() * 0.5).toFixed(2)};"></i>`), x0: rnd() * 1080, y0: rnd() * 1920, n: 2 + Math.floor(rnd() * 3), amp: 18 + rnd() * 40, k: 3 + Math.floor(rnd() * 6), ph: rnd() }); }
    const SE = $(ids.estrellas), stars = [];
    for (let i = 0; i < 16; i++) stars.push({ el: mk(SE, `<i><svg width="26" height="26" viewBox="0 0 26 26"><path d="M13 0 L15.5 10.5 L26 13 L15.5 15.5 L13 26 L10.5 15.5 L0 13 L10.5 10.5 Z" fill="#fff6c8"/></svg></i>`), x: 40 + rnd() * 1000, y: 330 + rnd() * 1250, n: 30 + Math.floor(rnd() * 31), ph: rnd(), s: 0.6 + rnd() * 0.9 });
    const PB = L / 45;   // periodo de la guirnalda: divide exacto la duración del bucle
    return { render(tt, OFF) {
      const u = (tt - OFF) / L;
      flakes.forEach((f) => { const y = frac(f.y0 / 1920 + f.n * u) * 1920, x = f.x0 + f.amp * Math.sin(2 * Math.PI * (f.k * u + f.ph)); f.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; });
      stars.forEach((s) => { const o = 0.15 + 0.85 * (0.5 + 0.5 * Math.sin(2 * Math.PI * (s.n * u + s.ph))); s.el.style.opacity = o.toFixed(3); s.el.style.transform = `translate(${s.x}px, ${s.y}px) scale(${(s.s * (0.7 + 0.3 * o)).toFixed(3)})`; });
      bulbs.forEach((bu) => { const s = 0.5 + 0.5 * Math.sin(2 * Math.PI * (u * 45 - bu.g / 3)); const lit = clamp((s - 0.35) / 0.3, 0, 1); bu.el.style.opacity = (0.18 + 0.82 * lit).toFixed(3); });
    } };
  };
})();
