/* E03 · Una sola forma · piezas para Hyperframes (Impulso Digital). Armada el 12/11/2026 en el S17 (mapa 17: A = E03 en hook + dolor, B = E02).
   Ficha: knowledge/05_BANCO_ESTILOS.md (E03). Motor de referencia (Python/Chrome): engine/e03/reel_e03.html.
   Uso (después de gsap.min.js y hf_kit.js):  const E3 = HF.E03.init(tl);
     E3.forma("#pz", t, { w, h, r, d })         la pieza cambia de tamaño y radio con resorte (nunca desaparece)
     E3.cont("#a", "#b", t)                     el contenido cambia con desenfoque corto (0,12 s): sale #a, entra #b
     E3.vibrar("#burb", t0, t1)                 vibración corta (burbujas, avisos)
     E3.subrayar("#sub1", t, d)                 subrayado rosa que se dibuja
     E3.cursor("#cur", [[x0,y0,t0],[x1,y1,t1]]) cursor con aceleración suave
   Todo determinista (nada de Math.random, Date ni fetch). */
(function () {
  function init(tl) {
    const E = { tl };
    E.forma = function (sel, t, o = {}) {
      const v = {}; ["w", "h", "r"].forEach((k) => { if (o[k] != null) v[{ w: "width", h: "height", r: "borderRadius" }[k]] = o[k]; });
      tl.to(sel, Object.assign(v, { duration: o.d ?? 0.5, ease: o.ease ?? "back.out(1.25)" }), t);
    };
    E.cont = function (a, b, t) {
      tl.to(a, { autoAlpha: 0, filter: "blur(10px)", duration: 0.12, ease: "none" }, t);
      gsap.set(b, { autoAlpha: 0, filter: "blur(10px)" });
      tl.to(b, { autoAlpha: 1, filter: "blur(0px)", duration: 0.12, ease: "none" }, t + 0.08);
    };
    E.vibrar = function (sel, t0, t1) {
      for (let t = t0, i = 0; t < t1; t += 0.08, i++) tl.to(sel, { rotation: i % 2 ? 2.2 : -2.2, duration: 0.08, ease: "none" }, t);
      tl.to(sel, { rotation: 0, duration: 0.1, ease: "power2.out" }, t1);
    };
    E.subrayar = function (sel, t, d = 0.22) {
      gsap.set(sel, { scaleX: 0, autoAlpha: 1 });
      tl.to(sel, { scaleX: 1, duration: d, ease: "expo.out" }, t);
    };
    E.cursor = function (sel, pts) {
      gsap.set(sel, { x: pts[0][0], y: pts[0][1], autoAlpha: 0 });
      tl.set(sel, { autoAlpha: 1 }, pts[0][2]);
      for (let i = 1; i < pts.length; i++) tl.to(sel, { x: pts[i][0], y: pts[i][1], duration: pts[i][2] - pts[i - 1][2], ease: "power2.inOut" }, pts[i - 1][2]);
    };
    return E;
  }
  window.HF = window.HF || {};
  window.HF.E03 = { init };
})();
