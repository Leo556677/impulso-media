/* E07 · Punto que une · motor para Hyperframes (va después de hf_kit.js). Armado el 11/11/2026 en el S08 «Ponlo por escrito».
   Receta (knowledge/estilos/E07_prompt.md) adaptada a Impulso: UN punto naranja #FF6A00 une todas las escenas (punto del "?", punto que traza la línea,
   punto que rebota en cada burbuja, punto que se vuelve botón, punto que cierra el anillo de palabras, punto que vuelve a ser el logo).
   - La posición, el radio y el ancho del punto salen de UNA función de t (closed-form, sin estado entre cuadros): E.punto(paradas).
   - Los trazos (líneas que se dibujan) se calculan desde la posición del punto, así línea y punto nunca se separan (regla "mismo movimiento").
   - GSAP solo hace las entradas/salidas de textos y tarjetas. Prohibido: degradados, brillos, partículas, cortes, movimiento sin elemento en pantalla.
   Uso: ver estilos/E07/README.md y el ejemplo videos/s08_ponlo_por_escrito/hf/. */
(function () {
  const E = {};
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  E.clamp = clamp;
  E.lerp = (a, b, u) => a + (b - a) * u;
  E.suave = (u) => { u = clamp(u, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); };
  E.resorte = function (dt, f = 3, z = 0.7) {
    if (dt <= 0) return 0;
    const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * dt) * (Math.cos(wd * dt) + (z * w / wd) * Math.sin(wd * dt));
  };

  /* ---------- El punto ----------
     paradas = [{ t, x, y, r, w?, d?, arco?, quieto? }]
       t      segundo de LLEGADA (normalmente el segundo de una palabra dicha)
       x, y   centro (px de pantalla 1080×1920)
       r      radio (alto = 2r). w = ancho (para volverse botón/píldora); por defecto 2r
       d      duración del viaje (s, default 0.45) · arco = cuánto sube en el camino (px, default 90)
       quieto = true → no viaja: aparece en el lugar (solo la primera parada)
     Entre paradas viaja con arco y desaceleración; al llegar se aplasta con resorte corto; en reposo respira 5 px. */
  E.punto = function (paradas, o = {}) {
    const P = paradas;
    function pos(t) {
      let i = -1;
      for (let k = 0; k < P.length; k++) if (P[k].t <= t + 1e-9) i = k;
      const nxt = P[i + 1];
      const A = P[Math.max(i, 0)];
      let x = A.x, y = A.y, r = A.r, w = A.w ?? A.r * 2, sq = 0, vuelo = false;
      if (i >= 0 && !A.quieto) {                                  // rebote de aterrizaje de la parada actual
        const dt = t - A.t; sq = Math.exp(-9 * dt) * Math.cos(2 * Math.PI * 3.2 * dt) * 0.20;
      }
      if (nxt) {
        const d = nxt.d ?? 0.45, ts = nxt.t - d;
        if (t > ts) {
          const u = E.suave((t - ts) / d), arco = nxt.arco ?? 90;
          x = E.lerp(A.x, nxt.x, u); y = E.lerp(A.y, nxt.y, u) - arco * 4 * u * (1 - u);
          r = E.lerp(A.r, nxt.r, u); w = E.lerp(A.w ?? A.r * 2, nxt.w ?? nxt.r * 2, u);
          sq = -0.10 * Math.sin(Math.PI * u);                      // se estira un poco al volar
          vuelo = true;
        }
      }
      if (!vuelo) y += 5 * Math.sin(t * 3.1);                      // respira (nada queda congelado)
      return { x, y, r, w, sq };
    }
    E.pos = pos;
    return pos;
  };

  E.motor = function (tl, total, render) {
    const st = { p: 0 }, pinta = () => render(tl.time());
    render(0);
    tl.to(st, { p: 1, duration: total, ease: "none", onUpdate: pinta, onComplete: pinta, onReverseComplete: pinta }, 0);
  };

  /* Pinta el punto (#punto) y los trazos (líneas que siguen al punto). trazos = [{ el, eje:"x"|"y", ini, t0, t1, y?|x? }]
     eje "x": la línea crece desde ini hasta la x del punto (entre t0 y t1); eje "y": desde ini hasta la y del punto. */
  E.pintar = function (pos, trazos = []) {
    const dot = document.getElementById("punto");
    const els = trazos.map((z) => document.querySelector(z.el));
    return function (t) {
      const p = pos(t);
      dot.style.width = p.w + "px"; dot.style.height = p.r * 2 + "px";
      dot.style.left = p.x - p.w / 2 + "px"; dot.style.top = p.y - p.r + "px";
      dot.style.transform = `scale(${1 + p.sq}, ${1 - p.sq})`;
      trazos.forEach((z, k) => {
        const e = els[k]; if (!e) return;
        if (t < z.t0 || t > z.t1) { return; }
        if (z.eje === "x") { e.style.left = Math.min(z.ini, p.x) + "px"; e.style.width = Math.abs(p.x - z.ini) + "px"; }
        else { e.style.top = Math.min(z.ini, p.y) + "px"; e.style.height = Math.abs(p.y - z.ini) + "px"; }
      });
    };
  };

  /* Entradas con resorte corto (GSAP) */
  E.entra = function (tl, sel, t, o = {}) {
    gsap.set(sel, { autoAlpha: 0, scale: o.desde ?? 0.7, y: o.dy ?? 0, x: o.dx ?? 0 });
    tl.to(sel, { autoAlpha: 1, duration: 0.08, ease: "none" }, t);
    tl.to(sel, { scale: 1, x: 0, y: 0, duration: o.d ?? 0.45, ease: o.ease ?? "back.out(1.3)" }, t);
    if (o.out != null) E.sale(tl, sel, o.out);
  };
  E.sale = function (tl, sel, t, d = 0.22) {
    tl.to(sel, { autoAlpha: 0, scale: 0.96, duration: d, ease: "power1.in" }, t);
  };
  window.HF = window.HF || {}; window.HF.E07 = E;
})();
