/* E06 IMPULSO · piezas propias de Impulso Digital (30/11/2026; knowledge/56). NO existe en E06 de Olano: nada de aquí lo toca.
   Se carga después de e06_ui.js. Todo es función del tiempo (render(tt)); nada se anima por su cuenta.
   IM.kwRender      ícono de palabra clave ESCANDALOSO (latido, giro 360°, balanceo, brillo rosa/naranja, destellos, sacudida)
   IM.rafaga        ráfaga de N fotos reales cayendo una por una y luego carrusel 3D (fotos de ChatGPT Work)
   IM.scrollTel     celular con captura larga que se desplaza (scroll real): chat largo, lista, web de Impulso
   IM.clima         clima de fecha: "navidad" (hasta 24/12) o "anonuevo" (25–31/12) + árbol, campanas y luces */
(function () {
  const HF = window.HF, E = HF.E06, UI = E.UI, clamp = E.clamp;
  const IM = (E.IM = {});
  const ROSA = "#e8006f", NAR = "#ff6a00";
  const suave = (u) => u * u * (3 - 2 * u), lerp = (a, b, u) => a + (b - a) * u;

  /* ---------- 1) Ícono escandaloso (regla Leo 22/11: knowledge/35 §6; olano_fx.js hacía esto solo para Olano) ---------- */
  IM.kwBuild = (capa, KW) => KW.forEach((k) => {
    const g = UI.mk(capa, `<div class="kwg" id="${k.id}"></div>`);
    const w = k.icono ? UI.mk(g, `<div class="kwi" id="${k.id}i" style="top:${k.iy - 140}px;"><div class="kwii" id="${k.id}ii">${UI.svg(k.icono, 280, "#ffd600", 1.7)}</div></div>`) : null;
    const ii = w ? w.firstElementChild : null;
    if (ii) for (let s = 0; s < 6; s++) UI.mk(ii, `<svg class="im-dest" width="40" height="40" viewBox="0 0 26 26" style="position:absolute;left:0;top:0;"><path d="M13 0 L15.5 10.5 L26 13 L15.5 15.5 L13 26 L10.5 15.5 L0 13 L10.5 10.5 Z" fill="#ffe08a"/></svg>`);
    k.lineas.forEach((ln, i) => UI.mk(g, `<div class="kwl" id="${k.id}l${i}" style="font-size:${k.size}px;top:${k.y[i] - k.size * 0.55}px;">${ln}</div>`));
  });
  IM.kwAnim = (tl, KW) => KW.forEach((k) => {
    gsap.set("#" + k.id, { autoAlpha: 0 }); tl.set("#" + k.id, { autoAlpha: 1 }, k.a);
    if (k.icono) tl.fromTo(`#${k.id}i`, { scale: 0.25, rotation: -70, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.5, ease: "back.out(2.2)", immediateRender: false }, k.a);
    k.lineas.forEach((ln, i) => {
      const ts = k.w[i][0], t0 = Math.max(k.a, ts - 0.04);
      if (k.cae) {   // LEY 64 · 1A (Leo 02/12/2026): la palabra CAE desde arriba, se aplasta al golpear y rebota
        const sel = `#${k.id}l${i}`, tc = Math.max(k.a, t0 - 0.12 + i * 0.08);
        gsap.set(sel, { autoAlpha: 0, transformOrigin: "50% 100%" });
        tl.set(sel, { autoAlpha: 1 }, tc);                                   // aparecer y caer van separados: así sobrevive a los saltos del render (02/12)
        tl.fromTo(sel, { y: -520, scaleX: 0.82, scaleY: 1.3 }, { y: 0, scaleX: 1, scaleY: 1, duration: 0.42, ease: "bounce.out", immediateRender: false }, tc);
        tl.fromTo(sel, { scaleX: 1, scaleY: 1 }, { scaleX: 1.22, scaleY: 0.74, duration: 0.06, yoyo: true, repeat: 1, ease: "power1.out", immediateRender: false }, tc + 0.2);
        return;
      }
      tl.fromTo(`#${k.id}l${i}`, { scale: 0.55, y: 40, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: 0.36, ease: "back.out(1.8)", immediateRender: false }, t0);
      tl.fromTo(`#${k.id}l${i}`, { scale: 1.12 }, { scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false }, t0 + 0.36);
      gsap.set(`#${k.id}l${i}`, { autoAlpha: 0 });
    });
    tl.to("#" + k.id, { autoAlpha: 0, scale: 1.06, duration: 0.14, ease: "none", transformOrigin: "50% 50%" }, k.b - 0.1);
    tl.set("#" + k.id, { scale: 1 }, k.b + 0.1);
  });
  IM.kwRender = (KW, tt) => KW.forEach((k) => {
    const el = document.getElementById(k.id + "ii"); if (!el) return;
    const d = tt - k.a; if (d < 0 || tt > k.b) return;
    const lat = Math.pow(Math.max(0, Math.sin(2 * Math.PI * 2.4 * d)), 2), s = 1 + 0.22 * lat + 0.05 * Math.sin(2 * Math.PI * 0.9 * d);
    const ph = (d % 1.7) / 1.7, giro = ph < 0.3 ? suave(ph / 0.3) * 360 : 0, bal = 12 * Math.sin(2 * Math.PI * 1.1 * d);
    let sx = 0, sy = 0;
    for (const h of [k.a + 0.2, ...(k.hit || [])]) { const dt = tt - h; if (dt >= 0 && dt < 0.45) { const a = Math.exp(-dt * 11); sx += 16 * a * Math.cos(dt * 90); sy += 11 * a * Math.sin(dt * 77); } }
    const br = 20 + 18 * lat + 6 * Math.sin(2 * Math.PI * 1.3 * d);
    el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) rotate(${(bal + giro).toFixed(1)}deg) scale(${s.toFixed(3)})`;
    el.style.filter = `drop-shadow(0 0 ${br.toFixed(0)}px rgba(232,0,111,.95)) drop-shadow(0 0 ${(br * 0.5).toFixed(0)}px rgba(255,106,0,.9))`;
    el.querySelectorAll(".im-dest").forEach((st, i) => { const a = 2 * Math.PI * (i / 6 + 0.13 * d), r = 170 + 30 * Math.sin(2 * Math.PI * (1.7 * d + i / 6));
      const o = clamp(0.5 + 0.5 * Math.sin(2 * Math.PI * (2.1 * d + i * 0.31)), 0, 1);
      st.style.opacity = o.toFixed(3); st.style.transform = `translate(${(140 + Math.cos(a) * r - 20).toFixed(1)}px, ${(140 + Math.sin(a) * r - 20).toFixed(1)}px) scale(${(0.5 + o * 0.9).toFixed(2)}) rotate(${(d * 180 + i * 40).toFixed(0)}deg)`; });
  });

  /* ---------- 2) Ráfaga de fotos → carrusel 3D ----------
     IM.rafaga(capa, id, {fotos:[url…], n:40, t0, tCarr, t1, w:360, h:480})
     Desde t0 cae una foto cada (tCarr-t0)/n s (rota y se apila); de tCarr a t1 las fotos giran en carrusel 3D. Las fotos son REALES (ChatGPT Work), nunca colores. */
  const R = [];
  IM.rafaga = (capa, id, o) => {
    const w = o.w || 360, h = o.h || 480, n = o.n || o.fotos.length;
    const c = UI.mk(capa, `<div id="${id}" style="position:absolute;inset:0;perspective:1600px;opacity:0;"></div>`);
    const items = [];
    for (let i = 0; i < n; i++) {
      const f = UI.mk(c, `<div style="position:absolute;left:0;top:0;width:${w}px;height:${h}px;border-radius:28px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.6);border:6px solid #fff;background:#222;"><img src="${o.fotos[i % o.fotos.length]}" style="width:100%;height:100%;object-fit:cover;"></div>`);
      const sd = (i * 9301 + 49297) % 233280 / 233280;     // pseudo-azar fijo por foto
      items.push({ f, sd, i });
    }
    R.push({ id, c, items, o: Object.assign({ w, h, n }, o) });
  };
  IM.rafagaRender = (tt) => R.forEach((r) => {
    const { o, items, c } = r, vis = tt >= o.t0 && tt <= o.t1; c.style.opacity = vis ? 1 : 0; if (!vis) return;
    const paso = (o.tCarr - o.t0) / o.n;
    items.forEach(({ f, sd, i }) => {
      const ti = o.t0 + i * paso, d = tt - ti;
      if (d < 0) { f.style.display = "none"; return; } f.style.display = "block";
      if (tt < o.tCarr) {
        const u = clamp(d / 0.35, 0, 1), caida = (1 - Math.pow(1 - u, 3)), reb = d > 0.35 ? Math.exp(-(d - 0.35) * 9) * Math.sin((d - 0.35) * 40) * 10 : 0;
        const rx = 540 + (sd - 0.5) * 520, ry = 760 + ((i * 37) % 11 - 5) * 28;
        const x = rx - o.w / 2, y = lerp(-o.h - 80, ry - o.h / 2, caida) + reb;
        f.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${((sd - 0.5) * 36 * (1 - 0.3 * u)).toFixed(1)}deg)`;
      } else {                                              // carrusel 3D: cilindro que gira
        const ang = ((i / o.n) * 360 + (tt - o.tCarr) * (o.giro || 70)), rad = 620;
        const k = clamp((tt - o.tCarr) / 0.5, 0, 1);
        f.style.transform = `translate(${540 - o.w / 2}px, ${760 - o.h / 2}px) rotateY(${ang.toFixed(1)}deg) translateZ(${(rad * k).toFixed(0)}px)`;
        f.style.opacity = (0.55 + 0.45 * Math.cos((ang * Math.PI) / 180) ** 2).toFixed(2);
      }
    });
  });

  /* ---------- 3) Celular con scroll real ----------
     IM.scrollTel(mundo, id, ph, {img, alto, t0, t1, tramos:[[t,y],…]}) : captura LARGA (chat, lista de servicios, web) dentro del marco.
     La captura se desplaza con aceleración suave (o por `tramos` = [segundo, y px]); IM.scrollRender(tt) la mueve. */
  const S = [];
  IM.scrollTel = (mundo, id, ph, o) => {
    const w = o.w || 572, h = o.h || 1152;
    const el = UI.mk(mundo, `<div class="ph" id="${id}" style="left:${ph.x}px;top:${ph.y}px;"><div style="position:absolute;left:14px;top:14px;width:${w}px;height:${h}px;overflow:hidden;border-radius:72px;background:#fff;"><img id="${id}img" src="${o.img}" style="position:absolute;left:0;top:0;width:${w}px;will-change:transform;"></div></div>`);
    S.push({ id, o: Object.assign({ w, h }, o) }); return el;
  };
  IM.scrollReg = (id, o) => S.push({ id, o });      // para otras piezas con captura que se desplaza (IM.navegador)
  IM.scrollRender = (tt) => S.forEach((s) => {
    const img = document.getElementById(s.id + "img"); if (!img) return; const o = s.o;
    const tr = o.tramos || [[o.t0, 0], [o.t1, o.alto]];
    let y = tr[0][1];
    for (let i = 1; i < tr.length; i++) { if (tt >= tr[i - 1][0]) { const u = clamp((tt - tr[i - 1][0]) / Math.max(0.001, tr[i][0] - tr[i - 1][0]), 0, 1); y = lerp(tr[i - 1][1], tr[i][1], suave(u)); } }
    img.style.transform = `translateY(${(-y).toFixed(1)}px)`;
  });

  /* ---------- 4) Clima de fecha (knowledge/56 §5) ---------- */
  IM.clima = (fechaISO) => { const [y, m, d] = fechaISO.split("-").map(Number); if (m === 12 && d <= 24 || (m === 11 && d >= 20)) return "navidad"; if (m === 12 && d >= 25) return "anonuevo"; return null; };

  /* ---------- 5) COPOS NAVIDEÑOS DE LEO (knowledge/58, 30/11/2026): copo.png de Leo, tamaños variados, algunos giran sobre su eje ----------
     IM.copos(capa, L, {n:16, gira:0.4}) → devuelve render(tt, OFF). Determinista; el ciclo divide exacto la duración (loop). */
  IM.copos = (capa, L, o = {}) => {
    const n = o.n || 16, gira = o.gira != null ? o.gira : 0.4, TAM = o.tam || [34, 46, 62, 84, 110, 140, 175];
    let sd = 777; const rnd = () => { sd = (sd * 1664525 + 1013904223) % 4294967296; return sd / 4294967296; };
    const fr = (v) => v - Math.floor(v), F = [];
    for (let i = 0; i < n; i++) { const r = TAM[i % TAM.length];
      F.push({ el: UI.mk(capa, `<img src="copo.png" style="position:absolute;left:0;top:0;width:${r}px;height:auto;opacity:${(0.7 + rnd() * 0.3).toFixed(2)};will-change:transform;">`), r, x0: rnd() * 1080, y0: rnd(), n: 1 + Math.floor(rnd() * 3), amp: 20 + rnd() * 50, k: 2 + Math.floor(rnd() * 4), ph: rnd(), vuelta: rnd() < gira ? (rnd() < 0.5 ? 1 : -1) * (1 + Math.floor(rnd() * 3)) : 0 }); }
    return (tt, OFF) => { const u = (tt - (OFF || 0)) / L;
      F.forEach((f) => { const y = fr(f.y0 + f.n * u) * (1920 + 2 * f.r) - f.r, x = f.x0 + f.amp * Math.sin(2 * Math.PI * (f.k * u + f.ph)), rot = f.vuelta * 360 * u;
        f.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`; }); };
  };

  /* ---------- 6) NÚMERO GIGANTE LATERAL (knowledge/58): casi la mitad de la altura, a un costado, con rebote; se queda mientras se dice ---------- */
  IM.numero = (tl, capa, id, txt, lado, t0, t1, o = {}) => {
    const tam = o.size || 880, col = o.color || "#ffd600", top = o.top != null ? o.top : 470;
    UI.mk(capa, `<div id="${id}" style="position:absolute;${lado === "izq" ? "left:-20px" : "right:-20px"};top:${top}px;font-family:Anton;font-size:${tam}px;line-height:1;color:${col};-webkit-text-stroke:14px #000;paint-order:stroke fill;text-shadow:0 20px 60px rgba(0,0,0,.6);opacity:0;z-index:6;">${txt}</div>`);
    tl.fromTo("#" + id, { scale: 0.3, autoAlpha: 0, transformOrigin: "50% 60%" }, { scale: 1, autoAlpha: 1, duration: 0.55, ease: "bounce.out", immediateRender: false }, t0);
    tl.to("#" + id, { autoAlpha: 0, scale: 0.9, duration: 0.2, ease: "power1.in" }, t1);
  };

  /* ---------- 7) BOLITA NUEVA (Leo 01/12/2026; knowledge/62): negra con borde fucsia, TOCA CADA PALABRA del subtítulo en el segundo en que se dice,
     deja polvillo brillante (chasquido de Thanos) y nunca queda quieta. La bolita vive en una capa de PANTALLA (#bolaS), no en el mundo:
     la cámara viaja de isla en isla y la bolita sigue saltando sobre las palabras. ---------- */
  /* Paradas = una por palabra del subtítulo (grupos de UI.subtitulos) + una por palabra clave grande. Se llama DESPUÉS de UI.subtitulos. */
  IM.paradasPalabras = (grupos, KW, total, o = {}) => {
    const SY = o.subY ?? 1580, GAP = o.gap ?? 58, st = [];
    const base = { x: 540, y: SY - GAP };
    st.push({ t: 0, p: base, aplasta: 0 });
    KW.forEach((k) => st.push({ t: k.w[0][0], p: { x: 540, y: k.y[0] - k.size * 0.62 }, d: 0.3, arco: 90 }));
    const med = {};                                              // medidas del subtítulo (se toman al primer cuadro, con la fuente ya cargada)
    grupos.forEach((g, gi) => g.w.forEach((w, wi) => {
      st.push({ t: w.s, d: 0.26, arco: 64, pal: 1, p: () => {
        if (!med[gi]) { const row = document.getElementById("sub" + gi); if (!row) return base;
          med[gi] = { rw: row.offsetWidth, rh: row.offsetHeight, sp: [...row.querySelectorAll("span")].map((e) => [e.offsetLeft, e.offsetWidth]) }; }
        const m = med[gi], sp = m.sp[wi]; if (!sp) return base;
        return { x: 540 - m.rw / 2 + sp[0] + sp[1] / 2, y: SY - m.rh / 2 - GAP + 10 };
      } });
      if (w.e != null && w.e - w.s > 0.55) { const s0 = st[st.length - 1]; st.push({ t: w.s + (w.e - w.s) / 2, d: 0.22, arco: 44, pal: 1, p: s0.p }); }   // palabra larga: rebota en su sitio (nunca > 0,3 s quieta)
    }));
    st.push({ t: total, p: base, d: 0.6, arco: 90, aplasta: 0 });
    st.sort((a, b) => a.t - b.t);
    const out = [];                                              // una palabra del subtítulo NUNCA se pierde: si choca con una clave de palabra clave o de reposo, gana la palabra
    st.forEach((s) => { const u = out[out.length - 1];
      if (!u) { out.push(s); return; }
      const g = s.t - u.t;
      if (g > 0.1 || (s.pal && !u.pal && g > 0.035)) out.push(s);
      else if (s.pal && !u.pal) out[out.length - 1] = s;
      else if (s.pal && u.pal && g > 0.035) out.push(s); });
    (o.viajes || []).forEach((v) => { const s_ = out.find((q) => Math.abs(q.t - v.t) < 0.07); if (s_) { s_.d = v.d; s_.arco = Math.max(s_.arco || 0, 130); } });   // la bolita llega a la isla nueva en el MISMO viaje que la cámara (knowledge/62 §A)
    for (let i = 1; i < out.length; i++) out[i].d = Math.min(out[i].d ?? 0.3, out[i].t - out[i - 1].t - 0.01);
    return out;
  };
  /* Polvillo: n piezas que nacen en la bolita y se deshacen subiendo como ceniza brillante. Todo es función del tiempo (sin estado). */
  IM.polvoBuild = (capa, n = 48) => { const a = []; for (let i = 0; i < n; i++) a.push(UI.mk(capa, `<div class="im-polvo"></div>`)); return a; };
  IM.polvoRender = (els, bola, tt, o = {}) => {
    const VIDA = o.vida ?? 0.8, n = els.length, dE = VIDA / n, cols = ["#ffd600", "#ff9a1f", "#ff3d9a", "#ffffff"];
    const h = (k) => { const q = Math.sin(k * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
    const kk = Math.floor(tt / dE);
    els.forEach((el, i) => {
      const k = kk - ((((kk - i) % n) + n) % n), te = k * dE, age = tt - te;
      if (te < 0 || bola.oculta) { el.style.opacity = 0; return; }
      const b = bola(te), u = age / VIDA, r1 = h(k + 1), r2 = h(k * 1.7 + 5), r3 = h(k * 0.37 + 9), r4 = h(k * 2.3 + 2);
      const ang = r1 * 6.2832, rad = (8 + 46 * r2) * (0.35 + u);
      const x = b.x + Math.cos(ang) * rad + 90 * u * u, y = b.y + Math.sin(ang) * rad - 140 * u * u;   // el viento se lo lleva hacia arriba y a la derecha
      const sz = (0.9 + 1.5 * r3) * (1 - 0.6 * u), c = cols[Math.floor(r4 * 4)];
      el.style.opacity = (Math.pow(1 - u, 1.25) * (0.6 + 0.4 * Math.sin(tt * 38 + i * 4.1))).toFixed(3);
      el.style.background = c; el.style.boxShadow = `0 0 10px 3px ${c}`;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sz.toFixed(3)})`;
    });
  };
/* 8 · La cámara sigue a la bolita (Leo 01/12/2026, knowledge/62): el mundo se desplaza en sentido contrario a la bolita, al mismo ritmo y velocidad que ella. */
IM.camSigue = (mundo, bola, tt, k = 0) => {   // Leo 02/12 noche (knowledge/67): por defecto 0 = la isla NO tiembla con cada rebote de la bolita
  const q = bola(tt), dx = -k * (q.x - 540), dy = -k * (q.y - 1500);
  mundo.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
};
/* 9 · Fondos como ISLAS (Leo 01/12/2026, knowledge/62): cada isla del mundo trae su propio fondo (B1–B8) con bordes redondeados y sombra; el "mar" fijo queda detrás y se ve al alejarse la cámara entre islas. */
IM.islasBuild = (mw, PH, PW, PHH, VENT, FONDOS) => {
  const W = 1260, H = 2100;
  Object.keys(VENT).forEach((k) => {
    const t0 = VENT[k][0]; let f = "B1"; if (Array.isArray(FONDOS)) FONDOS.forEach(([a, c]) => { if (t0 + 0.01 >= a) f = c; }); else f = FONDOS[k] || "B1";   // objeto {isla:"B1"} = fondo FIJO por isla (rejilla 2×3, knowledge/62 §A)
    const d = document.createElement("div"); d.className = "isla fondo-e06 f-" + f.toLowerCase(); d.setAttribute("data-layout-ignore", ""); d.setAttribute("data-isla", k);
    d.style.left = (PH[k].x + PW / 2 - W / 2) + "px"; d.style.top = (PH[k].y + PHH / 2 - H / 2) + "px"; d.style.width = W + "px"; d.style.height = H + "px";
    mw.insertBefore(d, mw.firstChild);
  });
};
})();
