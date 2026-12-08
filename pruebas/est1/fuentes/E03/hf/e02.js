/* E02 · Golpe a golpe · piezas para Hyperframes (Impulso Digital)
   Ficha: knowledge/05_BANCO_ESTILOS.md (E02). Motor de referencia: engine/e02/reel_e02.html.
   Plano estilo suizo: campos de color planos (rosa, naranja, amarillo) sobre negro y blanco. Sin brillos, degradados, destellos,
   temblor de cámara ni fundidos. 120 BPM: pasa algo en cada golpe (0,5 s). Curvas exponenciales; resorte sin rebote. Una sola letra: Montserrat.
   Uso (después de gsap.min.js, words.js y hf_kit.js):
     const E = HF.E02.init(tl);           // E.ent, E.sal, E.campo, E.sello, E.tachon, E.latir, E.marca, E.pasos …
   Todo es determinista (Hyperframes): nada de Math.random, Date ni fetch. */
(function () {
  const C = { k: "#0b0b0f", b: "#f7f5f2", rosa: "#e8006f", nar: "#ff6a00", am: "#ffd600", rojo: "#ff3b30", verde: "#25d366", gris: "#2a2a30" };
  const BEAT = 0.5;

  function init(tl) {
    const E = { C, BEAT, tl };

    /* Entrada plana: sube y escala con curva exponencial (sin fundido largo: 0,06 s de opacidad para no "aparecer" de golpe en un cuadro). */
    E.ent = function (sel, t, o = {}) {
      gsap.set(sel, { autoAlpha: 0, x: o.x ?? 0, y: o.y ?? 60, scale: o.s ?? 0.82, rotation: o.r0 ?? (o.r ?? 0) });
      tl.set(sel, { autoAlpha: 1 }, t);
      tl.to(sel, { x: 0, y: 0, scale: 1, rotation: o.r ?? 0, duration: o.d ?? 0.22, ease: o.ease ?? "expo.out" }, t);
      if (o.out != null) E.sal(sel, o.out, o);
    };
    /* Salida: se va de lado con curva exponencial y se apaga al final del movimiento. */
    E.sal = function (sel, t, o = {}) {
      tl.to(sel, { x: o.ox ?? -220, y: o.oy ?? 0, duration: 0.16, ease: "expo.in" }, t);
      tl.set(sel, { autoAlpha: 0 }, t + 0.16);
    };
    /* Sello: golpe grande que cae girado (NUNCA, VIEJOS…). */
    E.sello = function (sel, t, o = {}) {
      gsap.set(sel, { autoAlpha: 0, scale: o.s ?? 1.9, rotation: o.r ?? -4 });
      tl.set(sel, { autoAlpha: 1 }, t);
      tl.to(sel, { scale: 1, duration: o.d ?? 0.16, ease: "expo.in" }, t);
      tl.to(sel, { scale: 1.04, duration: 0.06, ease: "power2.out" }, t + (o.d ?? 0.16));
      tl.to(sel, { scale: 1, duration: 0.18, ease: "expo.out" }, t + (o.d ?? 0.16) + 0.06);
    };
    /* Campo de color que barre la pantalla. desde: "x" (entra por la derecha), "x-" (por la izquierda), "y" (por abajo), "y-" (por arriba). */
    E.campo = function (sel, t, desde = "x", o = {}) {
      const p = desde.startsWith("y") ? "yPercent" : "xPercent", v0 = desde.endsWith("-") ? -100 : 100;
      gsap.set(sel, { [p]: v0, autoAlpha: 1 });
      tl.to(sel, { [p]: 0, duration: o.d ?? 0.22, ease: "expo.out" }, t);
    };
    /* Tachón: barra que se dibuja de izquierda a derecha (scaleX). */
    E.tachon = function (sel, t, d = 0.18) {
      gsap.set(sel, { scaleX: 0, transformOrigin: "0% 50%", autoAlpha: 1 });
      tl.to(sel, { scaleX: 1, duration: d, ease: "expo.out" }, t);
    };
    /* Latido en cada golpe entre t0 y t1 (nada queda quieto más de 0,5 s). */
    E.latir = function (sel, t0, t1, k = 1.04, fase = 0) {
      const a = Math.ceil((t0 - fase) / BEAT - 1e-6) * BEAT + fase;
      for (let t = a; t < t1 - 0.25; t += BEAT) {
        tl.to(sel, { scale: k, duration: 0.07, ease: "power2.out" }, t);
        tl.to(sel, { scale: 1, duration: 0.2, ease: "power2.inOut" }, t + 0.07);
      }
    };
    /* Ocultar de un golpe (cuando el campo siguiente ya cubrió la pantalla). */
    E.fuera = function (sel, t) { tl.set(sel, { autoAlpha: 0 }, t); };
    /* Marca fija legible sobre cada campo: texto del logo y barra de progreso en blanco o negro. */
    E.marca = function (t, oscuro) {
      tl.set("#logo span", { color: oscuro ? C.b : C.k }, t);
      tl.set("#progreso", { backgroundColor: oscuro ? C.b : C.k }, t);
    };
    /* Barra de pasos "01–05" arriba (rehook permanente en videos de lista). ids = ["#p1", …]. */
    E.pasos = function (ids, tAparece, activos) {
      ids.forEach((id, i) => {
        gsap.set(id, { autoAlpha: 0, scale: 0.4 });
        tl.to(id, { autoAlpha: 0.45, scale: 1, duration: 0.18, ease: "expo.out" }, tAparece + i * 0.1);
      });
      activos.forEach(([i, t]) => {   // i = índice del paso que se enciende en t
        tl.to(ids[i], { autoAlpha: 1, scale: 1.18, backgroundColor: C.am, color: C.k, duration: 0.16, ease: "expo.out" }, t);
        if (i > 0) tl.to(ids[i - 1], { scale: 1, backgroundColor: C.b, color: C.k, duration: 0.12, ease: "expo.out" }, t);
      });
    };
    return E;
  }

  window.HF = window.HF || {};
  window.HF.E02 = { init, C, BEAT };
})();
