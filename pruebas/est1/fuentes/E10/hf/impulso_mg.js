/* E06 IMPULSO · rejilla de islas, ruta mezclada, luces intermitentes, chat real, navegador web, hielo y BANCO de motion graphics.
   Leo, 01/12/2026 (knowledge/62 §A–G). Se carga DESPUÉS de impulso_fx.js. Todo es función del tiempo (render(tt)): nada se anima solo.
   A  IM.rejilla / IM.rutaCheck / IM.camaraRuta / IM.viajes / IM.visita   2 filas × 3, ruta NO lineal, cámara = mismo viaje que la bolita, contenido NUEVO en cada visita
   B  IM.lucesBuild / IM.lucesRender                                         guirnalda que parpadea por colores, en grupos, con brillo suave
   C  IM.mgBuild / IM.mgRender / IM.MGP / IM.BANCO                           UNA pieza por idea (1–2 s): ícono SVG escandaloso o motion graphic, nunca solo texto
   D  IM.navegador                                                           «web» = una web NUESTRA real dentro de un navegador, no dentro de un celular
   E  IM.chat / IM.chatRender                                                burbujas separadas, hora, doble check JUNTO y azul al leerse
   F  IM.hielo                                                               efecto NO literal: «se enfrían» → el chat se congela como hielo */
(function () {
  const HF = window.HF, E = HF.E06, UI = E.UI, IM = E.IM, clamp = E.clamp;
  const ROSA = "#e8006f", NAR = "#ff6a00", AM = "#ffd600", AZ = "#53bdeb", GRIS = "#8696a0";
  const suave = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const fr = (v) => v - Math.floor(v), lerp = (a, b, u) => a + (b - a) * u;

  /* =====================================================================================
     A) REJILLA 2×3 + RUTA MEZCLADA + CÁMARA + VISITAS
     Islas: i1 i2 i3 (arriba, izq→der) · i4 i5 i6 (abajo, izq→der). 6 islas FIJAS, cada una con su fondo B1–B8; la ruta se mezcla por video. */
  IM.rejilla = (o = {}) => {
    const GX = o.gx || 1560, GY = o.gy || 2350, x0 = o.x0 || 240, y0 = o.y0 || 150, PH = {};      // GY > alto de la isla (2100): entre filas se ve el «mar»
    for (let i = 1; i <= 6; i++) PH["i" + i] = { x: x0 + ((i - 1) % 3) * GX, y: y0 + (i > 3 ? GY : 0) };
    return PH;
  };
  const num = (k) => +String(k).replace("i", "");
  IM.posIsla = (k) => ({ col: (num(k) - 1) % 3, fila: num(k) > 3 ? 1 : 0 });
  /* Reglas de Leo (A): ruta NO lineal, con movimientos arriba/abajo y en diagonal; nunca izquierda→derecha obvio. Devuelve lista de fallas. */
  IM.rutaCheck = (ruta) => {
    const f = []; let vert = 0, diag = 0;
    for (let i = 1; i < ruta.length; i++) {
      if (ruta[i] === ruta[i - 1]) f.push("repite la misma isla seguida (" + ruta[i] + ")");
      const a = IM.posIsla(ruta[i - 1]), b = IM.posIsla(ruta[i]);
      if (a.fila !== b.fila) (a.col === b.col ? vert++ : diag++);
      if (i >= 2 && num(ruta[i]) === num(ruta[i - 1]) + 1 && num(ruta[i - 1]) === num(ruta[i - 2]) + 1) f.push("ruta lineal: " + [ruta[i - 2], ruta[i - 1], ruta[i]].join("→"));
    }
    if (ruta.length >= 4 && vert < 1) f.push("falta un movimiento vertical (arriba↔abajo)");
    if (ruta.length >= 4 && diag < 1) f.push("falta un movimiento en diagonal");
    return f;
  };
  /* Cada visita = {k, a, b, v}: llega en `a` (segundo de una palabra), se va en `b` (= llegada de la siguiente). v = duración del viaje.
     v sale del hueco entre palabras para que la cámara use el MISMO viaje que la bolita (0,22–0,34 s). */
  IM.viajes = (visitas, WORDS) => visitas.map((v, i) => {
    const prev = (WORDS || []).filter((w) => w.s < v.a - 0.02).pop(), gap = prev ? v.a - prev.s : 0.3;
    v.v = i === 0 ? 0 : clamp(gap - 0.01, 0.22, 0.34);
    return { t: v.a, d: v.v };
  });
  IM.camaraRuta = (visitas, PH, o = {}) => {
    const PW = o.PW || 600, PHH = o.PHH || 1180, zIn = o.zIn || 1.04, zOut = o.zOut || 0.97;
    const cx = (k) => PH[k].x + PW / 2, cy = (k) => PH[k].y + PHH / 2, c = [];
    visitas.forEach((v, i) => {
      const sig = visitas[i + 1], fin = sig ? sig.a - sig.v - 0.03 : v.b;
      if (i === 0) c.push({ t0: 0, t1: 0, x: cx(v.k), y: cy(v.k), z: o.z0 || 0.95 });
      else c.push({ t0: v.a - v.v, t1: v.a, x: cx(v.k), y: cy(v.k), z: zOut });
      const cierra = i === visitas.length - 1 && i > 0 && v.k === visitas[0].k;      // visita final = copia del inicio: termina con el zoom del cuadro 0 (loop)
      if (fin - (v.a + 0.35) > 0.5) c.push({ t0: i === 0 ? 0.6 : v.a + 0.35, t1: fin, x: cx(v.k), y: cy(v.k), z: cierra ? (o.z0 || 0.95) : zIn });      // empujón lento mientras se queda
    });
    return c;
  };
  /* Contenido de una visita: vive en un contenedor que solo se ve de a−v a b (por eso la isla puede repetirse con contenido NUEVO sin superponerse).
     build(raiz, {x:0,y:0}, a, b): crear los elementos con coordenadas LOCALES de la isla (0..600 × 0..1180) e ids únicos por visita. */
  IM.visita = (tl, mw, PH, vis, build, o = {}) => {
    const w = UI.mk(mw, `<div class="im-visita" data-isla="${vis.k}" style="position:absolute;left:${PH[vis.k].x}px;top:${PH[vis.k].y}px;width:${o.PW || 600}px;height:${o.PHH || 1180}px;"></div>`);
    const t0 = Math.max(0, vis.a - (vis.v || 0) - 0.05);
    gsap.set(w, { autoAlpha: t0 <= 0 ? 1 : 0 });                                 // la isla del inicio se ve YA en el cuadro 0 (loop: estado(0) = estado(T))
    if (t0 > 0) tl.set(w, { autoAlpha: 1 }, t0);
    tl.set(w, { autoAlpha: 0 }, vis.b + 0.03);
    build(w, { x: 0, y: 0 }, vis.a, vis.b);
    return w;
  };

  /* =====================================================================================
     B) LUCES NAVIDEÑAS INTERMITENTES: focos de varios colores; cada COLOR es un grupo que sube y baja su brillo con suavidad, con fase distinta
     (como una guirnalda real). Ciclos enteros en el bucle: el último cuadro empata con el primero. */
  const LUCES = [];
  IM.lucesBuild = (capa, o = {}) => {
    const cols = o.cols || ["#ff2d55", "#ffd600", "#22c55e", "#38bdf8", "#ff6a00"], n = o.n || 21, yS = (x) => 30 + 22 * Math.sin((x / 540) * Math.PI * 2 - 0.6);
    let d = "M -10 " + yS(-10).toFixed(1); for (let x = 0; x <= 1090; x += 20) d += ` L ${x} ${yS(x).toFixed(1)}`;
    UI.mk(capa, `<svg width="1080" height="110" style="position:absolute;left:0;top:0;"><path d="${d}" fill="none" stroke="#3a3a44" stroke-width="5"/></svg>`);
    for (let i = 0; i < n; i++) {
      const x = 26 + i * (1028 / (n - 1)), y = yS(x) + 3, g = i % cols.length;
      LUCES.push({ el: UI.mk(capa, `<div class="im-luz" data-g="${g}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--c:${cols[g]};"><i></i></div>`), g, c: cols[g], G: cols.length });
    }
  };
  IM.lucesRender = (tt, OFF, L, o = {}) => {
    const u = (tt - (OFF || 0)) / L, ciclos = Math.max(1, Math.round(L * (o.hz || 0.9)));
    LUCES.forEach((b) => {
      const s = 0.5 + 0.5 * Math.cos(2 * Math.PI * (ciclos * u - b.g / b.G)), lit = Math.pow(s, 1.7);      // suave: sube y baja sin cortes
      b.el.style.opacity = (0.16 + 0.84 * lit).toFixed(3);
      b.el.firstElementChild.style.boxShadow = `0 0 ${(8 + 26 * lit).toFixed(0)}px ${(2 + 9 * lit).toFixed(0)}px ${b.c}`;
    });
  };

  /* =====================================================================================
     D) NAVEGADOR con una web NUESTRA real (captura larga que se desplaza). Para «web» NUNCA un celular. */
  IM.navegador = (par, id, o) => {
    const w = o.w || 900, h = o.h || 1120, x = o.x != null ? o.x : -150, y = o.y != null ? o.y : 30;
    const el = UI.mk(par, `<div class="im-nav" id="${id}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;"><div class="im-nav-bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><div class="url" style="flex:1;height:78px;">${UI.svg("lock", 40, GRIS, 2.4)}<span>${o.dominio || "impulso-digital-webs.pages.dev"}</span></div></div><div class="im-nav-vp"><img id="${id}img" src="${o.img}" style="position:absolute;left:0;top:0;width:${w}px;will-change:transform;"></div></div>`);
    IM.scrollReg(id, { w, h, tramos: o.tramos || [[o.t0 || 0, 0], [o.t1 || 1, o.alto || 0]] });
    return el;
  };

  /* =====================================================================================
     E) CHAT REAL: burbujas SEPARADAS (nunca pegadas ni superpuestas), con HORA, doble check JUNTO y AZUL al leerse.
     msgs = [{de:"in"|"out", txt, t, hora, leido?}]  · «in» = el cliente (izquierda, sin check) · «out» = el dueño (derecha, con check).
     Si solo escribe el cliente, solo se ve su lado. Encabezado «Tu negocio · en línea» (le gusta a Leo). */
  const TICKS = [];
  IM.chat = (tl, par, id, o) => {
    const ph = UI.phone(par, id, o.ph || { x: 0, y: 0 }, { nm: o.nm || "Tu negocio", ini: o.ini, st: o.st || "en línea" }), FS = o.fs || 46, MAXW = 420, GAP = o.gap || 26;
    const ancho = (s) => [...s].reduce((a, ch) => a + FS * (ch === " " ? 0.3 : /[A-ZÁÉÍÓÚÑ0-9@]/.test(ch) ? 0.74 : /[ijl.,!¡?¿:;']/.test(ch) ? 0.34 : 0.6), 0);      // ancho estimado de la fuente de la marca (Montserrat 600)
    let y = o.y0 || 170; const cajas = [];
    o.msgs.forEach((m, i) => {
      const lines = []; let cur = "";
      m.txt.split(" ").forEach((w) => { const t = cur ? cur + " " + w : w; if (cur && ancho(t) > MAXW) { lines.push(cur); cur = w; } else cur = t; });
      lines.push(cur);
      const w = Math.max(190, Math.min(MAXW + 8, Math.max(...lines.map(ancho)) + 8) + 56), h = lines.length * (FS + 12) + 12 + 46, out = m.de === "out", x = out ? 600 - 26 - w : 26, bid = id + "m" + i;
      const b = UI.mk(ph, `<div class="bb im-bb ${out ? "out" : ""}" id="${bid}" data-de="${m.de}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;font-size:${FS}px;line-height:${FS + 12}px;">${lines.join("<br>")}<div class="hr">${m.hora}${out ? UI.tick(bid + "tk") : ""}</div></div>`);
      if (out) TICKS.push({ id: bid + "tk", leido: m.leido != null ? m.leido : 1e9 });
      gsap.set(b, { autoAlpha: 0 });
      tl.fromTo(b, { scale: 0.8, y: 16, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: 0.3, ease: "back.out(1.7)", immediateRender: false }, m.t);
      cajas.push({ x, y, w, h, id: bid }); y += h + GAP;
    });
    if (y - GAP > 1110) console.warn("IM.chat: los mensajes no caben en el celular (" + (y - GAP) + " px)");
    ph._cajas = cajas; return ph;
  };
  IM.chatRender = (tt) => TICKS.forEach((k) => { const el = document.getElementById(k.id); if (el) el.querySelector("path").style.stroke = tt >= k.leido ? AZ : GRIS; });

  /* =====================================================================================
     F) HIELO: «si te demoras, los clientes se te enfrían» → el celular se CONGELA (escarcha que entra por los bordes, carámbanos, temblor, tinte azul). */
  const FXL = [];
  IM.hielo = (par, id, box, a, b, target) => {
    const [x, y, w, h] = box, n = 9, tri = [];
    for (let i = 0; i < n; i++) { const cx = (i + 0.5) * (w / n), alto = 70 + ((i * 53) % 5) * 26; tri.push(`<path d="M${(cx - w / n / 2).toFixed(0)} 0 L${cx.toFixed(0)} ${alto} L${(cx + w / n / 2).toFixed(0)} 0Z" fill="#dff6ff" stroke="#8fd4ff" stroke-width="3" opacity=".92"/>`); }
    const el = UI.mk(par, `<div class="im-hielo" id="${id}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;opacity:0;"><div class="g"></div><svg class="cr" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;overflow:visible;"><g class="ca" style="transform-origin:50% 0;">${tri.join("")}</g></svg></div>`);
    FXL.push({ el, a, b, target, w, h });
    return el;
  };

  /* =====================================================================================
     C) BANCO DE MOTION GRAPHICS · UNA pieza por idea, de 1 a 2 s. Íconos de línea gruesa en amarillo/blanco con brillo fucsia (escandaloso).
     Cada pieza = { svg, fn(raiz, d, dur) } y se mueve con el tiempo d (segundos desde que entra). IM.BANCO dice qué pieza va con qué idea. */
  const sv = (b) => `<svg viewBox="0 0 200 200" width="100%" height="100%" fill="none" stroke-linecap="round" stroke-linejoin="round" style="overflow:visible">${b}</svg>`;
  const star = (cls) => `<path class="${cls}" d="M0 -14 L3.5 -3.5 L14 0 L3.5 3.5 L0 14 L-3.5 3.5 L-14 0 L-3.5 -3.5 Z" fill="#ffe08a" stroke="none"/>`;
  const rot = (el, deg, cx, cy) => el.setAttribute("transform", `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  const ticks = [...Array(12)].map((_, i) => { const a = (i * 30 * Math.PI) / 180; return `<path d="M${(100 + Math.sin(a) * 54).toFixed(1)} ${(106 - Math.cos(a) * 54).toFixed(1)} L${(100 + Math.sin(a) * 63).toFixed(1)} ${(106 - Math.cos(a) * 63).toFixed(1)}" stroke="#fff" stroke-width="5"/>`; }).join("");
  const P = (IM.MGP = {});
  P.info = { svg: sv(`<circle cx="100" cy="100" r="66" stroke="${AM}" stroke-width="10"/>${[0, 1, 2].map((i) => `<circle class="o${i}" cx="100" cy="100" r="66" stroke="${ROSA}" stroke-width="5"/>`).join("")}<circle cx="100" cy="62" r="9" fill="${AM}" stroke="none"/><path d="M100 88 V140" stroke="${AM}" stroke-width="16"/>`),
    fn(r, d) { for (let i = 0; i < 3; i++) { const ph = fr(d * 1.1 + i / 3), c = r.querySelector(".o" + i); c.setAttribute("r", (66 + ph * 70).toFixed(1)); c.setAttribute("opacity", (1 - ph).toFixed(2)); } } };
  P.reloj = { svg: sv(`<circle cx="100" cy="106" r="66" stroke="${AM}" stroke-width="10"/>${ticks}<path class="hm" d="M100 106 V56" stroke="#fff" stroke-width="9"/><path class="hh" d="M100 106 V76" stroke="${ROSA}" stroke-width="11"/><circle class="b1" cx="52" cy="40" r="17" stroke="${NAR}" stroke-width="8"/><circle class="b2" cx="148" cy="40" r="17" stroke="${NAR}" stroke-width="8"/>`),
    fn(r, d) { rot(r.querySelector(".hm"), d * 540, 100, 106); rot(r.querySelector(".hh"), d * 45, 100, 106); const w = Math.sin(d * 40) * 14; rot(r.querySelector(".b1"), w, 52, 40); rot(r.querySelector(".b2"), -w, 148, 40); } };
  P.candado = { svg: sv(`<g class="sh"><path d="M68 94 V68 a32 32 0 0 1 64 0 V94" stroke="${AM}" stroke-width="12"/></g><rect x="44" y="92" width="112" height="86" rx="18" fill="#232322" stroke="${AM}" stroke-width="10"/><circle cx="100" cy="128" r="11" fill="${AM}" stroke="none"/><path d="M100 132 V152" stroke="${AM}" stroke-width="9"/>${star("s0")}${star("s1")}${star("s2")}`),
    fn(r, d) { const u = suave((d - 0.25) / 0.4); r.querySelector(".sh").setAttribute("transform", `translate(0 ${(-u * 22).toFixed(1)}) rotate(${(-u * 38).toFixed(1)} 132 94)`);
      [0, 1, 2].forEach((i) => { const s = clamp((d - 0.55 - i * 0.08) / 0.4, 0, 1), a = ((-60 + i * 60) * Math.PI) / 180; r.querySelector(".s" + i).setAttribute("transform", `translate(${(100 + Math.sin(a) * (30 + s * 60)).toFixed(1)} ${(60 - Math.cos(a) * (30 + s * 60)).toFixed(1)}) scale(${(s * (1 - s * 0.4) * 1.6).toFixed(2)})`); }); } };
  P.hielo = { glow: "rgba(120,200,255,.95)", svg: sv(`<g class="w">${[0, 1, 2].map((i) => `<g transform="rotate(${i * 60} 100 100)"><path class="a" d="M100 28 V172" stroke="#bdeaff" stroke-width="10"/><path class="a" d="M100 56 L82 38 M100 56 L118 38 M100 144 L82 162 M100 144 L118 162" stroke="#fff" stroke-width="8"/></g>`).join("")}<circle cx="100" cy="100" r="13" fill="#fff" stroke="none"/></g>`),
    fn(r, d) { const g = suave(d / 0.5); r.querySelectorAll(".a").forEach((p) => { p.setAttribute("stroke-dasharray", 160); p.setAttribute("stroke-dashoffset", (160 * (1 - g)).toFixed(1)); }); rot(r.querySelector(".w"), d * 38 + Math.sin(d * 60) * 3 * (1 - g), 100, 100); } };
  P.moneda = { svg: sv(`<g class="m"><circle cx="100" cy="100" r="70" fill="${AM}" stroke="#ffb300" stroke-width="10"/><circle cx="100" cy="100" r="52" stroke="#ffb300" stroke-width="5"/><text x="100" y="122" text-anchor="middle" font-size="64" font-weight="900" fill="#232322" stroke="none" style="font-family:Montserrat,sans-serif">S/</text></g>`),
    fn(r, d) { const c = Math.abs(Math.cos(d * 7)) * 0.92 + 0.08; r.querySelector(".m").setAttribute("transform", `translate(100 100) scale(${c.toFixed(3)} 1) translate(-100 -100)`); } };
  P.lupa = { svg: sv(`<g class="lp"><circle cx="86" cy="86" r="44" stroke="#fff" stroke-width="12"/><path d="M118 118 L162 162" stroke="${AM}" stroke-width="18"/><path d="M62 70 a28 28 0 0 1 22 -18" stroke="${AM}" stroke-width="7"/></g>`),
    fn(r, d) { r.querySelector(".lp").setAttribute("transform", `translate(${(Math.sin(d * 4.2) * 28).toFixed(1)} ${(Math.cos(d * 3.1) * 18).toFixed(1)}) rotate(${(Math.sin(d * 4.2) * 8).toFixed(1)} 100 100)`); } };
  P.checks = { svg: sv([52, 100, 148].map((y, i) => `<rect x="30" y="${y - 18}" width="36" height="36" rx="8" stroke="#fff" stroke-width="7"/><path class="t${i}" d="M36 ${y} l9 9 l17 -20" stroke="${AM}" stroke-width="10"/><path d="M84 ${y} H168" stroke="#fff" stroke-width="9" opacity=".7"/>`).join("")),
    fn(r, d) { [0, 1, 2].forEach((i) => { const s = clamp((d - 0.12 - i * 0.3) / 0.25, 0, 1), p = r.querySelector(".t" + i); p.setAttribute("stroke-dasharray", 50); p.setAttribute("stroke-dashoffset", (50 * (1 - s)).toFixed(1)); }); } };
  P.camara = { svg: sv(`<path d="M70 62 L82 42 H118 L130 62" stroke="${AM}" stroke-width="9"/><rect x="28" y="62" width="144" height="100" rx="20" stroke="${AM}" stroke-width="10"/><circle cx="100" cy="112" r="32" stroke="#fff" stroke-width="9"/><circle class="ir" cx="100" cy="112" r="14" fill="${ROSA}" stroke="none"/><circle class="fl" cx="100" cy="112" r="105" fill="#fff" stroke="none" opacity="0"/>`),
    fn(r, d) { r.querySelector(".ir").setAttribute("r", (14 + 9 * Math.sin(d * 9)).toFixed(1)); r.querySelector(".fl").setAttribute("opacity", (0.85 * Math.exp(-Math.pow((d - 0.45) / 0.07, 2))).toFixed(3)); } };
  P.web = { svg: sv(`<rect x="18" y="34" width="164" height="132" rx="16" stroke="${AM}" stroke-width="9"/><path d="M18 62 H182" stroke="${AM}" stroke-width="7"/><circle cx="36" cy="48" r="4.5" fill="${ROSA}" stroke="none"/><circle cx="52" cy="48" r="4.5" fill="${AM}" stroke="none"/><rect class="b0" x="32" y="76" width="136" height="26" rx="8" fill="${ROSA}" stroke="none"/><rect class="b1" x="32" y="112" width="62" height="40" rx="8" fill="#fff" stroke="none"/><rect class="b2" x="106" y="112" width="62" height="40" rx="8" fill="#fff" stroke="none"/><path class="cu" d="M0 0 L0 30 L10 22 L18 38 L25 35 L17 19 L29 17Z" fill="#232322" stroke="#fff" stroke-width="4"/>`),
    fn(r, d) { [0, 1, 2].forEach((i) => { const s = suave((d - 0.1 - i * 0.2) / 0.25), b = r.querySelector(".b" + i); b.setAttribute("opacity", s.toFixed(2)); b.setAttribute("transform", `translate(0 ${((1 - s) * -16).toFixed(1)})`); });
      const u = suave((d - 0.2) / 0.7); r.querySelector(".cu").setAttribute("transform", `translate(${lerp(190, 124, u).toFixed(1)} ${lerp(196, 128, u).toFixed(1)}) scale(${(1 - 0.12 * Math.exp(-Math.pow((d - 0.95) / 0.05, 2))).toFixed(2)})`); } };
  P.calendario = { svg: sv(`<rect x="34" y="46" width="132" height="124" rx="18" fill="#232322" stroke="${AM}" stroke-width="10"/><path d="M34 84 H166" stroke="${AM}" stroke-width="8"/><path d="M68 34 V58 M132 34 V58" stroke="#fff" stroke-width="10"/>${[0, 1, 2].map((i) => `<g class="p${i}"><rect x="46" y="96" width="108" height="64" rx="10" fill="#fff" stroke="none"/><path d="M62 118 H138 M62 138 H110" stroke="${ROSA}" stroke-width="9"/></g>`).reverse().join("")}`),
    fn(r, d) { [0, 1, 2].forEach((i) => { const t = d - 0.2 - i * 0.3, g = r.querySelector(".p" + i); if (t < 0) { g.setAttribute("transform", ""); g.setAttribute("opacity", 1); return; } g.setAttribute("transform", `translate(${(Math.sin(t * 5) * 22).toFixed(1)} ${(t * t * 300).toFixed(1)}) rotate(${(t * 140).toFixed(1)} 100 128)`); g.setAttribute("opacity", clamp(1 - t * 1.3, 0, 1).toFixed(2)); }); } };
  P.cohete = { svg: sv(`<g class="ro"><path d="M100 24 C132 54 136 100 126 138 H74 C64 100 68 54 100 24Z" fill="#fff" stroke="${AM}" stroke-width="8"/><circle cx="100" cy="82" r="14" fill="${ROSA}" stroke="none"/><path d="M74 118 L48 150 L76 142Z M126 118 L152 150 L124 142Z" fill="${NAR}" stroke="none"/><path class="fa" d="M84 142 Q100 196 116 142Z" fill="${NAR}" stroke="none"/></g>`),
    fn(r, d) { const y = -Math.pow(Math.max(0, d - 0.4), 2) * 150, sh = d < 0.4 ? Math.sin(d * 120) * 3 : 0; r.querySelector(".ro").setAttribute("transform", `translate(${sh.toFixed(1)} ${y.toFixed(1)})`); r.querySelector(".fa").setAttribute("transform", `translate(100 142) scale(1 ${(1 + 0.4 * Math.sin(d * 50)).toFixed(2)}) translate(-100 -142)`); } };
  P.engranaje = { svg: sv(`<g class="g"><circle cx="100" cy="100" r="50" stroke="${AM}" stroke-width="14"/>${[...Array(8)].map((_, i) => `<rect x="90" y="22" width="20" height="30" rx="5" fill="${AM}" stroke="none" transform="rotate(${i * 45} 100 100)"/>`).join("")}<circle cx="100" cy="100" r="18" stroke="#fff" stroke-width="9"/></g>`),
    fn(r, d) { rot(r.querySelector(".g"), d * 140, 100, 100); } };
  P.guardar = { svg: sv(`<path class="bk" d="M58 30 H142 V170 L100 138 L58 170 Z" stroke="${AM}" stroke-width="10" fill="rgba(255,214,0,0)"/>${[0, 1, 2, 3, 4, 5].map((i) => star("e" + i)).join("")}`),
    fn(r, d) { const bk = r.querySelector(".bk"); bk.setAttribute("fill", `rgba(255,214,0,${clamp((d - 0.25) / 0.2, 0, 1).toFixed(2)})`); bk.setAttribute("transform", `translate(100 100) scale(${(1 + 0.16 * Math.exp(-Math.pow((d - 0.3) / 0.1, 2))).toFixed(3)}) translate(-100 -100)`);
      for (let i = 0; i < 6; i++) { const s = clamp((d - 0.3) / 0.6, 0, 1), a = (i * 60 * Math.PI) / 180, e = r.querySelector(".e" + i); e.setAttribute("transform", `translate(${(100 + Math.cos(a) * (50 + s * 70)).toFixed(1)} ${(100 + Math.sin(a) * (50 + s * 70)).toFixed(1)}) scale(${(Math.sin(Math.PI * s) * 1.5).toFixed(2)})`); } } };
  P.mensaje = { svg: sv(`<path d="M24 40 H150 a14 14 0 0 1 14 14 V110 a14 14 0 0 1 -14 14 H80 L50 152 V124 H38 a14 14 0 0 1 -14 -14 V54 a14 14 0 0 1 14 -14Z" stroke="${AM}" stroke-width="9"/>${[0, 1, 2].map((i) => `<circle class="d${i}" cx="${64 + i * 36}" cy="82" r="8" fill="#fff" stroke="none"/>`).join("")}<g class="rp"><rect x="104" y="136" width="76" height="40" rx="16" fill="${ROSA}" stroke="none"/><path d="M122 156 H162" stroke="#fff" stroke-width="8"/></g>`),
    fn(r, d) { [0, 1, 2].forEach((i) => r.querySelector(".d" + i).setAttribute("cy", (82 - 12 * Math.max(0, Math.sin(d * 11 - i * 0.9))).toFixed(1))); const s = E.resorte(d - 0.6, 3.6, 0.55); r.querySelector(".rp").setAttribute("transform", `translate(142 156) scale(${s.toFixed(3)}) translate(-142 -156)`); } };
  P.bombilla = { svg: sv(`<path class="bu" d="M100 30 a42 42 0 0 1 24 76 V124 H76 V106 A42 42 0 0 1 100 30Z" stroke="${AM}" stroke-width="9" fill="rgba(255,214,0,0)"/><path d="M80 142 H120 M88 160 H112" stroke="#fff" stroke-width="8"/>${[...Array(8)].map((_, i) => { const a = ((-180 + i * 25.7) * Math.PI) / 180; return `<path class="r${i}" d="M${(100 + Math.cos(a) * 62).toFixed(1)} ${(78 + Math.sin(a) * 62).toFixed(1)} L${(100 + Math.cos(a) * 84).toFixed(1)} ${(78 + Math.sin(a) * 84).toFixed(1)}" stroke="${AM}" stroke-width="8"/>`; }).join("")}`),
    fn(r, d) { r.querySelector(".bu").setAttribute("fill", `rgba(255,214,0,${(clamp((d - 0.2) / 0.3, 0, 1) * (0.85 + 0.15 * Math.sin(d * 30))).toFixed(2)})`); for (let i = 0; i < 8; i++) r.querySelector(".r" + i).setAttribute("opacity", clamp((d - 0.25 - i * 0.03) / 0.15, 0, 1).toFixed(2)); } };
  P.ojo = { svg: sv(`<g class="ey"><path d="M20 100 Q100 28 180 100 Q100 172 20 100Z" stroke="${AM}" stroke-width="9"/><circle class="ir" cx="100" cy="100" r="28" fill="${ROSA}" stroke="none"/><circle class="pu" cx="100" cy="100" r="11" fill="#232322" stroke="none"/></g>`),
    fn(r, d) { const x = 30 * Math.sin(d * 5), b = Math.exp(-Math.pow((fr(d * 1.2) - 0.9) / 0.04, 2)); r.querySelector(".ir").setAttribute("cx", (100 + x).toFixed(1)); r.querySelector(".pu").setAttribute("cx", (100 + x * 1.1).toFixed(1)); r.querySelector(".ey").setAttribute("transform", `translate(100 100) scale(1 ${(1 - 0.9 * b).toFixed(3)}) translate(-100 -100)`); } };
  P.flecha = { svg: sv(`${[0, 1, 2].map((i) => `<rect class="br${i}" x="${34 + i * 46}" y="100" width="32" height="70" rx="8" fill="${i === 2 ? ROSA : "#fff"}" stroke="none"/>`).join("")}<path class="ar" d="M30 124 L84 84 L112 106 L166 48" stroke="${AM}" stroke-width="12"/><path class="ah" d="M134 46 H168 V80" stroke="${AM}" stroke-width="12"/>`),
    fn(r, d) { [0, 1, 2].forEach((i) => { const h = 50 + 40 * i, s = E.resorte(d - 0.1 - i * 0.12, 3.6, 0.6), e = r.querySelector(".br" + i); e.setAttribute("y", (170 - h * s).toFixed(1)); e.setAttribute("height", (h * s).toFixed(1)); });
      const a = suave((d - 0.4) / 0.4), ar = r.querySelector(".ar"); ar.setAttribute("stroke-dasharray", 170); ar.setAttribute("stroke-dashoffset", (170 * (1 - a)).toFixed(1)); r.querySelector(".ah").setAttribute("opacity", a > 0.95 ? 1 : 0); } };
  P.borra = { svg: sv([34, 66, 98, 130, 162].map((y, i) => `<circle cx="34" cy="${y}" r="8" fill="#fff" stroke="none"/><rect class="l${i}" x="56" y="${y - 7}" width="${120 - (i % 2) * 24}" height="14" rx="7" fill="#fff" stroke="none"/>`).join("")),
    fn(r, d) { [0, 1, 2, 3, 4].forEach((i) => { const s = suave((d - 0.12 - i * 0.14) / 0.22), e = r.querySelector(".l" + i); e.setAttribute("width", ((120 - (i % 2) * 24) * (1 - s)).toFixed(1)); e.setAttribute("fill", s > 0 ? ROSA : "#fff"); }); } };

  /* --- Piezas nuevas (01/12/2026): cada una REPRESENTA la idea, no es genérica --- */
  P.paquete = { svg: sv(`<g class="ln">${[0, 1, 2].map((i) => `<path class="v${i}" d="M10 ${86 + i * 26} H62" stroke="#fff" stroke-width="7" opacity=".8"/>`).join("")}</g><g class="bx"><path d="M62 74 L118 56 L174 74 V142 L118 160 L62 142Z" fill="#232322" stroke="${AM}" stroke-width="9"/><path d="M62 74 L118 92 L174 74 M118 92 V160" stroke="${AM}" stroke-width="8"/><path d="M90 66 L146 84" stroke="${ROSA}" stroke-width="12"/></g>`),
    fn(r, d) { const u = suave(d / 0.45), b = d > 0.45 ? Math.exp(-(d - 0.45) * 7) * Math.abs(Math.sin((d - 0.45) * 22)) * 16 : 0;
      r.querySelector(".bx").setAttribute("transform", `translate(${((1 - u) * -120).toFixed(1)} ${(-b).toFixed(1)})`);
      [0, 1, 2].forEach((i) => { const q = r.querySelector(".v" + i); q.setAttribute("opacity", (Math.max(0, 1 - u) * 0.9).toFixed(2)); q.setAttribute("transform", `translate(${((1 - u) * -60).toFixed(1)} 0)`); }); } };
  P.pasa = { svg: sv(`<g class="mm"><path d="M24 50 H150 a14 14 0 0 1 14 14 V112 a14 14 0 0 1 -14 14 H80 L50 150 V126 H38 a14 14 0 0 1 -14 -14 V64 a14 14 0 0 1 14 -14Z" stroke="${AM}" stroke-width="9"/><path d="M60 88 H128" stroke="#fff" stroke-width="9"/><circle class="rd" cx="158" cy="48" r="20" fill="${ROSA}" stroke="none"/><text x="158" y="57" text-anchor="middle" font-size="26" font-weight="900" fill="#fff" stroke="none" style="font-family:Montserrat,sans-serif">1</text></g>`),
    fn(r, d) { const u = suave((d - 0.35) / 0.55), s = 1 + 0.2 * Math.max(0, Math.sin(Math.min(d, 0.35) / 0.35 * Math.PI));
      r.querySelector(".mm").setAttribute("transform", `translate(${(u * 170).toFixed(1)} ${(-u * 34).toFixed(1)}) rotate(${(u * 18).toFixed(1)} 100 100) scale(${s.toFixed(3)})`);
      r.querySelector(".mm").setAttribute("opacity", (1 - u * 0.95).toFixed(2)); } };
  P.libreta = { svg: sv(`<rect x="38" y="18" width="124" height="164" rx="16" fill="#232322" stroke="${AM}" stroke-width="9"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M82 ${50 + i * 30} H146" stroke="#fff" stroke-width="7" opacity=".75"/><path class="t${i}" d="M52 ${50 + i * 30} l7 8 l13 -17" stroke="${AM}" stroke-width="8"/>`).join("")}<g class="pn"><path d="M150 150 L176 112 L186 120 L160 158Z" fill="${ROSA}" stroke="none"/></g>`),
    fn(r, d) { [0, 1, 2, 3, 4].forEach((i) => { const s = clamp((d - 0.12 - i * 0.2) / 0.16, 0, 1), p = r.querySelector(".t" + i); p.setAttribute("stroke-dasharray", 40); p.setAttribute("stroke-dashoffset", (40 * (1 - s)).toFixed(1)); });
      const k = clamp((d - 0.12) / 0.8, 0, 1); r.querySelector(".pn").setAttribute("transform", `translate(${(-80 + 6 * Math.sin(d * 30)).toFixed(1)} ${(-12 + k * 120).toFixed(1)})`); } };
  P.repetir = { svg: sv(`<g class="ro"><path d="M50 100 a50 50 0 0 1 86 -34" stroke="${AM}" stroke-width="12"/><path d="M136 36 V70 H102" stroke="${AM}" stroke-width="12"/><path d="M150 100 a50 50 0 0 1 -86 34" stroke="#fff" stroke-width="12"/><path d="M64 164 V130 H98" stroke="#fff" stroke-width="12"/></g><circle cx="100" cy="100" r="13" fill="${ROSA}" stroke="none"/>`),
    fn(r, d) { rot(r.querySelector(".ro"), d * 330, 100, 100); } };
  P.carpeta = { svg: sv(`<path d="M22 58 V160 a10 10 0 0 0 10 10 H168 a10 10 0 0 0 10 -10 V72 a10 10 0 0 0 -10 -10 H100 L84 44 H32 a10 10 0 0 0 -10 10Z" fill="#232322" stroke="${AM}" stroke-width="9"/>${[0, 1, 2].map((i) => `<rect class="p${i}" x="62" y="80" width="76" height="52" rx="8" fill="#fff" stroke="none"/>`).join("")}<path class="fr" d="M22 90 H178 V160 a10 10 0 0 1 -10 10 H32 a10 10 0 0 1 -10 -10Z" fill="#232322" stroke="${AM}" stroke-width="9"/>`),
    fn(r, d) { [0, 1, 2].forEach((i) => { const u = suave((d - 0.05 - i * 0.2) / 0.3), p = r.querySelector(".p" + i); p.setAttribute("transform", `translate(${((1 - u) * (i - 1) * 140).toFixed(1)} ${((1 - u) * -110 - u * i * 6).toFixed(1)}) rotate(${((1 - u) * (i - 1) * 40).toFixed(1)} 100 100)`); p.setAttribute("opacity", Math.min(1, u * 3).toFixed(2)); }); } };
  P.avion = { svg: sv(`<path class="tr" d="M10 170 Q60 150 90 120" stroke="#fff" stroke-width="6" stroke-dasharray="4 14" opacity=".8"/><g class="pl"><path d="M20 100 L180 28 L130 170 L96 120Z" fill="#232322" stroke="${AM}" stroke-width="9"/><path d="M180 28 L96 120 L90 160 L116 138" stroke="${AM}" stroke-width="8"/></g>`),
    fn(r, d) { const u = suave(d / 0.6); r.querySelector(".pl").setAttribute("transform", `translate(${(-110 + u * 110 + Math.max(0, d - 0.7) * 60).toFixed(1)} ${(80 - u * 80 - Math.max(0, d - 0.7) * 60).toFixed(1)})`); r.querySelector(".tr").setAttribute("opacity", (0.8 * (1 - suave((d - 0.6) / 0.3))).toFixed(2)); } };
  P.globo = { svg: sv(`<circle cx="100" cy="100" r="66" stroke="${AM}" stroke-width="10"/><g class="gl"><ellipse class="m0" cx="100" cy="100" rx="30" ry="66" stroke="#fff" stroke-width="6"/><ellipse class="m1" cx="100" cy="100" rx="30" ry="66" stroke="#fff" stroke-width="6"/><ellipse class="m2" cx="100" cy="100" rx="30" ry="66" stroke="#fff" stroke-width="6"/></g><path d="M36 100 H164 M48 66 H152 M48 134 H152" stroke="${ROSA}" stroke-width="6"/>`),
    fn(r, d) { [0, 1, 2].forEach((i) => { const c = Math.cos(d * 4 + (i * Math.PI) / 3); r.querySelector(".m" + i).setAttribute("rx", (66 * Math.abs(c) + 2).toFixed(1)); }); } };
  /* Qué pieza va con qué idea (IM.BANCO); el guionista elige UNA por idea y no repite la palabra escrita. */
  IM.BANCO = {
    info: "info, datos, dato, consulta, aviso", reloj: "tiempo, esperar, tarde, ya, rápido, demora, horario", candado: "acceso, abre, desbloquea, seguro, accesible", hielo: "se enfrían, frío, se congelan, se pierden",
    moneda: "precio, cuesta, pago, S/", lupa: "buscar, encontrar, ver, comparar, google", checks: "tres cosas, lista, requisitos, pasos", camara: "foto, fotos, imagen, catálogo", web: "web, página, sitio, tu web",
    calendario: "diciembre, fecha, día, pasa el tiempo", cohete: "empezar, lanzar, arrancar, crecer rápido", engranaje: "armo, construyo, funciona, automático", guardar: "guárdalo, guardar, anótalo",
    mensaje: "escríbeme, chat, mensaje, responder", bombilla: "idea, tip, truco, descubrir", ojo: "visible, ver, mirada, atención", flecha: "crecer, ventas, subir, resultados", borra: "casi nada, se borra, quitar, tachar, sobra", paquete: "delivery, envío, entrega, pedido, domicilio", pasa: "se te pasa, se pierde, se escapa, sin responder", libreta: "anota, lista de 5, apuntar, tus preguntas", repetir: "repetidas, otra vez, siempre lo mismo, ciclo", carpeta: "un solo lugar, ordenado, todo junto, archivo", globo: "tu web, sitio, internet, página, en línea", avion: "mandas el link, envías, enviar, compartir enlace",
  };
  /* MG = [{id, tipo, a, b, x, y, s?, rot?}] (a y b en segundos; 1,0–2,2 s cada una). Vive en la capa de pantalla #mgc. */
  const MGL = [];
  IM.mgBuild = (capa, MG) => {
    window.__mg = MG;
    MG.forEach((m) => {
      const Pz = P[m.tipo]; if (!Pz) throw new Error("IM.mg: no existe la pieza «" + m.tipo + "» (banco: " + Object.keys(P).join(", ") + ")");
      const s = m.s || 400, g = Pz.glow || "rgba(232,0,111,.9)";
      const el = UI.mk(capa, `<div class="im-mg" id="${m.id}" data-tipo="${m.tipo}" style="left:${m.x - s / 2}px;top:${m.y - s / 2}px;width:${s}px;height:${s}px;opacity:0;filter:drop-shadow(0 0 22px ${g}) drop-shadow(0 0 9px rgba(255,106,0,.7));">${Pz.svg}</div>`);
      MGL.push({ m, el, Pz });
    });
  };
  IM.mgRender = (tt) => {
    MGL.forEach(({ m, el, Pz }) => {
      const d = tt - m.a; if (d < 0 || tt > m.b) { el.style.opacity = 0; return; }
      const sal = clamp((tt - (m.b - 0.16)) / 0.16, 0, 1), ent = E.resorte(d, 3.6, 0.5);
      el.style.opacity = (clamp(d / 0.06, 0, 1) * (1 - sal)).toFixed(3);
      el.style.transform = `scale(${(ent * (1 + 0.12 * sal)).toFixed(3)}) rotate(${((m.rot || 0) + 4 * Math.sin(d * 6)).toFixed(2)}deg)`;
      Pz.fn(el, d, m.b - m.a);
    });
    FXL.forEach((f) => {                                                                // hielo sobre el celular
      const d = tt - f.a, vive = d >= 0 && tt <= f.b, p = vive ? suave(d / 0.9) : 0, R = (1 - p) * 82;
      f.el.style.opacity = vive ? 1 : 0;
      if (vive) {
        const m = `radial-gradient(ellipse 80% 75% at 50% 50%, transparent ${R.toFixed(1)}%, #000 ${(R + 20).toFixed(1)}%)`; f.el.style.webkitMaskImage = m; f.el.style.maskImage = m;
        f.el.querySelector(".ca").style.transform = `scaleY(${suave(d / 1.1).toFixed(3)})`;
      }
      if (f.target) { f.target.style.filter = p > 0 ? `saturate(${(1 - 0.55 * p).toFixed(2)}) hue-rotate(${(-18 * p).toFixed(0)}deg) brightness(${(1 + 0.12 * p).toFixed(2)})` : "none"; f.target.style.translate = vive && p < 1 ? `${(Math.sin(d * 90) * 6 * (1 - p)).toFixed(1)}px 0px` : "0px 0px"; }
    });
  };
})();
