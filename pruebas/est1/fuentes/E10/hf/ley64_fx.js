/* LEY 64 · los 8 motion de Leo (02/12/2026; knowledge/64) para E06_impulso. Cargar después de impulso_mg.js.
   El motion de cada frase lo decide lo que DICE la frase; dentro de cada tipo, SOLO la opción que eligió Leo:
   1A letras que caen y rebotan ........ en P.KW poner  cae: true  (IM.kwAnim lo anima; icono opcional)
   2B pantalla que se arma por piezas .. IM.L64.piezas(tl, ["#a", "#b"], t0)
   3A+C bolita golpea / flota y explota  ya lo hace la bolita E06 (paradasPalabras + polvo)
   4C dos columnas problema/solución ... IM.L64.columnas(tl, capa, id, {izq:[título, ítems], der:[título, ítems]}, t0, t1)
   5B texto → objeto ................... IM.L64.morph(tl, capa, id, "TEXTO", svgHtml, t0, t1)
   6B+A bolita → logo que gira ......... IM.L64.logo(tl, capa, t0, t1)
   7B cámara que entra (push-in) ....... IM.L64.pushIn(tl, "#el", t0, t1)
   8C la bolita tapa y revela .......... bola = IM.L64.misma(bola, [{tipo:"tapa", a}])  (la MISMA bolita; L.tapa queda solo de respaldo)
   6B+A con la misma bolita ........... IM.L64.misma(bola, [{tipo:"logo", a, b, y}]) + IM.L64.logo(tl, capa, a, b, {sinBola:true, y}) */
(function () {
  const E = window.HF.E06, UI = E.UI, IM = E.IM;
  const MAG = "#EA036A", CAR = "#232322";
  const L = (IM.L64 = {});

  /* 2B · cada pieza entra volando desde un lado distinto y encaja con rebote corto */
  L.piezas = (tl, sels, t0, o = {}) => {
    const dt = o.dt != null ? o.dt : 0.12, dist = o.dist || 300;
    sels.forEach((s, i) => {
      const a = (i * 137.5 * Math.PI) / 180, dx = Math.cos(a) * dist, dy = Math.sin(a) * dist * 0.7;
      gsap.set(s, { autoAlpha: 0 });
      tl.fromTo(s, { x: dx, y: dy, rotation: (i % 2 ? 18 : -18), scale: 0.55, autoAlpha: 0 },
        { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 0.42, ease: "back.out(1.7)", immediateRender: false }, t0 + i * dt);
    });
  };

  /* 8C · la bolita crece hasta tapar la pantalla y se recoge revelando lo nuevo */
  L.tapa = (tl, capa, t0, o = {}) => {
    const id = o.id || "l64tapa" + Math.round(t0 * 100), x = o.x || 540, y = o.y || 960;
    UI.mk(capa, `<div id="${id}" style="position:absolute;left:${x - 80}px;top:${y - 80}px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#4a4a48 0%,${CAR} 45%,#000 100%);border:10px solid ${MAG};box-shadow:0 0 40px rgba(234,3,106,.9);opacity:0;z-index:20;"></div>`);
    tl.set("#" + id, { autoAlpha: 1, scale: 0.2 }, t0);
    tl.to("#" + id, { scale: 16, duration: 0.28, ease: "power3.in" }, t0);
    tl.to("#" + id, { scale: 0.25, duration: 0.32, ease: "power3.out" }, t0 + 0.36);
    tl.to("#" + id, { autoAlpha: 0, duration: 0.1 }, t0 + 0.66);
  };


  /* MISMA BOLITA (Leo 02/12/2026, knowledge/66 P3 y P9): la tapa (8C) y el logo (6B+A) los hace la bolita REAL que rebota en las palabras,
     no una bolita nueva. Envuelve el estado de E.pelota:  bola = IM.L64.misma(E.pelota(...), [{tipo:"tapa", a}, {tipo:"logo", a, b, y}]).
     tapa: crece desde donde está hasta cubrir la pantalla (0,28 s), sostiene y se encoge volviendo a su camino (0,32 s).
     logo: vuela al centro (0,25 s), gira y se estira, desaparece al entrar el logo (IM.L64.logo con sinBola) y reaparece al cerrar el logo. */
  L.misma = (estado, efectos) => {
    const D = 84, CUBRE = 2500 / D, sm = (u) => u * u * (3 - 2 * u);
    const f = function (t) {
      const r = estado(t);
      for (const e of efectos) {
        if (e.tipo === "tapa" && t >= e.a && t < e.a + 0.7) {
          const p0 = estado(e.a), u = t - e.a;
          const C = { x: 540, y: 900 };                                    // crece desde donde está y va al centro (así cubre todo)
          if (u < 0.28) { const k = (u / 0.28) ** 2, m = sm(u / 0.28); r.x = p0.x + (C.x - p0.x) * m; r.y = p0.y + (C.y - p0.y) * m; r.sx = r.sy = 1; r.rot = 0; r.escala = 1 + (CUBRE - 1) * k; }
          else if (u < 0.36) { r.x = C.x; r.y = C.y; r.sx = r.sy = 1; r.rot = 0; r.escala = CUBRE; }
          else { const k = sm(Math.min(1, (u - 0.36) / 0.32)); r.x = C.x + (r.x - C.x) * k; r.y = C.y + (r.y - C.y) * k; r.escala = CUBRE + (1 - CUBRE) * (1 - (1 - k) ** 3); }
          r.tapa = true;
        }
        if (e.tipo === "logo" && t >= e.a && t < e.b + 0.3) {
          const p0 = estado(e.a), u = t - e.a, cx = 540, cy = e.y || 620;
          if (u < 0.25) { const k = sm(u / 0.25); r.x = p0.x + (cx - p0.x) * k; r.y = p0.y + (cy - p0.y) * k - 120 * 4 * k * (1 - k); r.escala = 1 + 0.4 * k; }
          else if (u < 0.6) { const k = (u - 0.25) / 0.35; r.x = cx; r.y = cy - 40 * Math.sin(Math.PI * k); r.rot = 540 * k; r.sx = r.sy = 1; r.escala = 1.4 + 1.2 * k; }
          else if (t < e.b) { const k = sm(Math.min(1, (u - 0.6) / 0.15)), ang = (u - 0.6) * 7.5 - Math.PI / 2, R = 250 * k;   // nunca quieta: chiquita, da vueltas alrededor del logo (el logo manda)
            r.x = cx + R * Math.cos(ang); r.y = cy + R * Math.sin(ang); r.rot = 0; r.sx = r.sy = 1; r.escala = 0.45 * k; }
          else { const k = sm(Math.min(1, (t - e.b) / 0.3)), ang = (e.b - e.a - 0.6) * 7.5 - Math.PI / 2, q = { x: cx + 250 * Math.cos(ang), y: cy + 250 * Math.sin(ang) };
            r.x = q.x + (r.x - q.x) * k; r.y = q.y + (r.y - q.y) * k; r.escala = 0.45 + 0.55 * k; }
        }
      }
      return r;
    };
    f.contactos = estado.contactos;
    f.aplicar = function (el, t) {
      const b = f(t);
      el.style.transform = `translate(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px) rotate(${(b.rot || 0).toFixed(2)}deg) scale(${(b.sx * b.escala).toFixed(4)}, ${(b.sy * b.escala).toFixed(4)}) rotate(${(-(b.rot || 0)).toFixed(2)}deg)`;
      const S = el.parentElement; if (S) S.style.zIndex = b.tapa ? 30 : "";
      return b;
    };
    return f;
  };

  /* 7B · cámara que entra: el elemento se acerca y se desenfoca al final */
  L.pushIn = (tl, sel, t0, t1, o = {}) => {
    tl.fromTo(sel, { scale: 1, filter: "blur(0px)" }, { scale: o.z || 1.45, duration: t1 - t0 - 0.15, ease: "power2.in", immediateRender: false }, t0);
    tl.to(sel, { filter: "blur(10px)", duration: 0.15, ease: "none" }, t1 - 0.15);
  };

  /* 6B+A · la bolita aparece, gira y se transforma en el logo de Impulso, que entra girando */
  L.logo = (tl, capa, t0, t1, o = {}) => {
    const id = o.id || "l64logo", y = o.y || 620, s = o.s || 420;
    UI.mk(capa, `<div id="${id}" style="position:absolute;left:${540 - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;opacity:0;z-index:12;perspective:1200px;">
      <div id="${id}b" style="position:absolute;left:${s / 2 - 70}px;top:${s / 2 - 70}px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#4a4a48 0%,${CAR} 45%,#000 100%);border:9px solid ${MAG};box-shadow:0 0 36px rgba(234,3,106,.9);"></div>
      <img id="${id}i" src="logo_badge.png" style="position:absolute;left:0;top:0;width:${s}px;height:${s}px;object-fit:contain;opacity:0;filter:drop-shadow(0 0 30px rgba(234,3,106,.8));"></div>`);
    tl.set("#" + id, { autoAlpha: 1 }, t0);
    if (o.sinBola) {   // la MISMA bolita (IM.L64.misma) hace el giro; aquí solo entra el logo
      gsap.set(`#${id}b`, { autoAlpha: 0 });
      tl.fromTo(`#${id}i`, { autoAlpha: 0, rotationY: 720, scale: 0.4 }, { autoAlpha: 1, rotationY: 0, scale: 1, duration: 0.7, ease: "back.out(1.4)", immediateRender: false }, t0 + 0.55);
      tl.to("#" + id, { autoAlpha: 0, scale: 0.9, duration: 0.18 }, t1 - 0.18);
      return;
    }
    tl.fromTo(`#${id}b`, { scale: 0 }, { scale: 1, duration: 0.22, ease: "back.out(2)", immediateRender: false }, t0);
    tl.to(`#${id}b`, { rotation: 540, scale: 1.6, borderRadius: "34%", duration: 0.38, ease: "power2.in" }, t0 + 0.22);
    tl.to(`#${id}b`, { autoAlpha: 0, scale: 2.2, duration: 0.12 }, t0 + 0.58);
    tl.fromTo(`#${id}i`, { autoAlpha: 0, rotationY: 720, scale: 0.4 }, { autoAlpha: 1, rotationY: 0, scale: 1, duration: 0.7, ease: "back.out(1.4)", immediateRender: false }, t0 + 0.55);
    tl.to("#" + id, { autoAlpha: 0, scale: 0.9, duration: 0.18 }, t1 - 0.18);
  };

  /* 4C · dos columnas: problema (gris, tachado) vs solución (verde, con check) */
  L.columnas = (tl, capa, id, c, t0, t1) => {
    const col = (lado, [tit, items], bien) => `<div style="position:absolute;${lado}:40px;top:0;width:470px;padding:30px;border-radius:36px;background:${bien ? "rgba(31,191,107,.14)" : "rgba(35,35,34,.08)"};border:6px solid ${bien ? "#1fbf6b" : "#8696a0"};">
      <div style="font-family:Anton;font-size:64px;color:${bien ? "#1fbf6b" : CAR};">${tit}</div>${items.map((t, i) => `<div class="${id}it" style="font:800 44px Montserrat;color:${CAR};margin-top:22px;${bien ? "" : "text-decoration:line-through;opacity:.7;"}">${t}</div>`).join("")}</div>`;
    UI.mk(capa, `<div id="${id}" style="position:absolute;left:0;top:520px;width:1080px;height:800px;opacity:0;z-index:8;"><div id="${id}L">${col("left", c.izq, false)}</div><div id="${id}R">${col("right", c.der, true)}</div></div>`);
    tl.set("#" + id, { autoAlpha: 1 }, t0);
    tl.fromTo(`#${id}L`, { x: -600 }, { x: 0, duration: 0.4, ease: "back.out(1.5)", immediateRender: false }, t0);
    tl.fromTo(`#${id}R`, { x: 600 }, { x: 0, duration: 0.4, ease: "back.out(1.5)", immediateRender: false }, t0 + 0.25);
    tl.to("#" + id, { autoAlpha: 0, duration: 0.18 }, t1 - 0.18);
  };

  /* 5B · el texto se encoge y se convierte en el objeto que nombra */
  L.morph = (tl, capa, id, txt, svg, t0, t1, o = {}) => {
    const y = o.y || 760;
    UI.mk(capa, `<div id="${id}" style="position:absolute;left:0;top:${y - 200}px;width:1080px;height:400px;opacity:0;z-index:8;">
      <div id="${id}t" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:Anton;font-size:150px;color:#fff;-webkit-text-stroke:10px ${CAR};paint-order:stroke fill;">${txt}</div>
      <div id="${id}o" style="position:absolute;left:340px;top:0;width:400px;height:400px;opacity:0;filter:drop-shadow(0 0 22px rgba(234,3,106,.9));">${svg}</div></div>`);
    tl.set("#" + id, { autoAlpha: 1 }, t0);
    tl.fromTo(`#${id}t`, { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.25, ease: "back.out(2)", immediateRender: false }, t0);
    tl.to(`#${id}t`, { scaleX: 0.05, scaleY: 0.4, autoAlpha: 0, duration: 0.25, ease: "power2.in" }, t0 + 0.55);
    tl.fromTo(`#${id}o`, { scale: 0.1, rotation: -90, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.4, ease: "back.out(1.8)", immediateRender: false }, t0 + 0.72);
    tl.to("#" + id, { autoAlpha: 0, duration: 0.18 }, t1 - 0.18);
  };
})();
