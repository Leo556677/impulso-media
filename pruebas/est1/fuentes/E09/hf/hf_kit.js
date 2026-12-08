/* Kit de animaciones para Hyperframes · Impulso Digital y Dr. Olano
   ------------------------------------------------------------------
   Uso en index.html (después de gsap.min.js y words.js):
     const tl = gsap.timeline({ paused: true });
     HF.pop(tl, "#titulo", HF.T("rinoplastia"), { out: 3.4 });
     ...
     window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl; tl.seek(0);
   Reglas de Hyperframes: todo determinista (nada de Math.random, Date ni fetch) y una sola línea de tiempo pausada.
   Los efectos copian los del motor de Python (pop, p3d.place, subtítulos de 3 palabras) para que el look no cambie. */
(function () {
  const HF = {};
  const WORDS = window.WORDS || [];
  const norm = (s) => String(s).toLowerCase().replace(/[^0-9a-záéíóúñü]/g, "");

  /* Segundo en que empieza una palabra dicha (igual que T() del motor). after = buscar desde ese segundo. */
  HF.T = function (word, after = 0, words = WORDS) {
    const n = norm(word);
    for (const w of words) if (w.s >= after - 1e-6 && norm(w.w).startsWith(n)) return w.s;
    throw new Error(`[HF.T] No encuentro "${word}" después de ${after} s en words.js`);
  };
  /* Segundo en que termina esa palabra. */
  HF.Tend = function (word, after = 0, words = WORDS) {
    const n = norm(word);
    for (const w of words) if (w.s >= after - 1e-6 && norm(w.w).startsWith(n)) return w.e;
    throw new Error(`[HF.Tend] No encuentro "${word}" después de ${after} s en words.js`);
  };

  /* Entrada desde desenfocado con rebote suave; salida con fundido y subida (pop() del motor). */
  HF.pop = function (tl, sel, t0, o = {}) {
    const d = o.d ?? 0.38, dy = o.dy ?? 40;
    gsap.set(sel, { autoAlpha: 0, y: dy, scale: 0.82, filter: "blur(10px)" });   // estado inicial fuera de la línea de tiempo (así el cuadro 0 sale bien)
    tl.to(sel, { scale: 1, duration: d, ease: "back.out(1.6)" }, t0);
    tl.to(sel, { y: 0, filter: "blur(0px)", duration: d, ease: "power2.out" }, t0);
    tl.to(sel, { autoAlpha: 1, duration: d / 2.2, ease: "none" }, t0);
    if (o.out != null) HF.salir(tl, sel, o.out);
  };
  HF.salir = function (tl, sel, t) {
    tl.to(sel, { autoAlpha: 0, scale: 1.06, y: -30, filter: "blur(8px)", duration: 0.25, ease: "none" }, t);
  };

  /* Vitrina 3D: la pieza entra desde atrás y desenfocada, gira hasta su ángulo y se enfoca.
     yaw y pitch con la convención de p3d.py (yaw negativo = lado derecho hacia el fondo). */
  HF.vitrina = function (tl, sel, t0, o = {}) {
    const yaw = o.yaw ?? -16, yawFrom = o.yawFrom ?? yaw + 10, pitch = o.pitch ?? 6;
    const dx = o.dx ?? 60, d = o.d ?? 0.45, blur = o.blur ?? 26;
    gsap.set(sel, { transformPerspective: 1800, transformOrigin: "50% 50%", x: dx, rotationY: -yawFrom,
                    rotationX: -pitch, scale: o.scale ?? 1, filter: `blur(${blur}px)`, autoAlpha: t0 <= 0.04 ? 1 : 0 });
    if (t0 > 0.04) tl.set(sel, { autoAlpha: 1 }, t0 - 0.04);
    tl.to(sel, { x: 0, rotationY: -yaw, filter: "blur(0px)", duration: d, ease: "power2.out" }, t0);
    if (o.zoomTo) tl.to(sel, { scale: o.zoomTo, duration: o.zoomDur ?? 3, ease: "none" }, t0);
    if (o.out != null) tl.to(sel, { autoAlpha: 0, filter: `blur(${blur}px)`, duration: 0.25, ease: "none" }, o.out);
  };

  /* Destello que barre una tarjeta (el elemento .brillo va dentro de la tarjeta, con overflow hidden). */
  HF.brillo = function (tl, sel, t0, d = 1.2, desde = -520, hasta = 1300) {
    tl.fromTo(sel, { x: desde }, { x: hasta, duration: d, ease: "none", immediateRender: true }, t0);
  };

  /* Círculo que marca algo (fechas, botones): crece con rebote cuando se dice la palabra. */
  HF.anillo = function (tl, sel, t0, d = 0.3) {
    gsap.set(sel, { scale: 0, autoAlpha: 0 });
    tl.to(sel, { scale: 1, autoAlpha: 1, duration: d, ease: "back.out(1.6)" }, t0);
  };

  /* Fondo: cámara siempre acercándose (de 1 a zoomTo en la escena). */
  HF.camara = function (tl, sel, t0, t1, zoomTo = 1.06) {
    tl.fromTo(sel, { scale: 1 }, { scale: zoomTo, duration: t1 - t0, ease: "none", immediateRender: false }, t0);
  };
  /* Transición sin cortes: desenfoque 26 px que entra 0,2 s antes del cambio y sale 0,2 s después. */
  HF.transicion = function (tl, sel, t, blur = 26) {
    if (t > 0.2) tl.to(sel, { filter: `blur(${blur}px)`, duration: 0.2, ease: "none" }, t - 0.2);
    tl.fromTo(sel, { filter: `blur(${blur}px)` }, { filter: "blur(0px)", duration: 0.2, ease: "none", immediateRender: t <= 0 }, t);
  };

  /* Golpe de cámara (punch-in) sobre lo que se nombra. */
  HF.punch = function (tl, sel, t0, k = 1.10, d = 0.3) {
    tl.to(sel, { scale: `+=${k - 1}`, duration: d, ease: "power2.out" }, t0);
  };

  /* Contador numérico que sube (precios, días, %). fmt recibe el número y devuelve el texto. */
  HF.contador = function (tl, sel, desde, hasta, t0, d = 0.55, fmt = (n) => String(Math.round(n))) {
    const el = document.querySelector(sel), st = { v: desde };
    el.textContent = fmt(desde);
    tl.to(st, { v: hasta, duration: d, ease: "power2.out", onUpdate: () => { el.textContent = fmt(st.v); } }, t0);
  };

  /* Texto que se escribe solo con cursor (barra de búsqueda o de URL). */
  HF.escribir = function (tl, sel, texto, t0, t1, cursor = "|") {
    const el = document.querySelector(sel), st = { n: 0 };
    const pinta = () => {
      const n = Math.round(st.n), tt = tl.time();
      el.textContent = texto.slice(0, n) + (n < texto.length && (tt * 2) % 1 < 0.6 ? cursor : "");
    };
    el.textContent = "";
    tl.to(st, { n: texto.length, duration: Math.max(0.05, t1 - t0), ease: "none", onUpdate: pinta }, t0);
  };

  /* Barra de progreso arriba (Impulso): crece en todo el video. */
  HF.progreso = function (tl, sel, total) {
    tl.fromTo(sel, { scaleX: 0 }, { scaleX: 1, duration: total, ease: "none", transformOrigin: "0% 50%" }, 0);
  };

  /* ---------- Subtítulos palabra por palabra (grupos de 3, palabra activa resaltada) ----------
     opciones: map = { "dieciocho,": "18," } · off = [[0, 7.15]] tramos sin subtítulos · offset = restar al tiempo
     (para escenas sueltas) · max = palabras por grupo · upper = mayúsculas. */
  HF.grupos = function (o = {}, words = WORDS) {
    const map = o.map || {}, off = o.off || [], max = o.max || 3, upper = o.upper !== false, offset = o.offset || 0;
    const toks = [];
    for (const w of words) {
      if (off.some(([a, b]) => a <= w.s && w.s < b)) continue;
      let disp = typeof o.mapFn === "function" ? o.mapFn(w) : undefined;
      if (disp === undefined) disp = map[w.w.toLowerCase()] ?? w.w;
      if (disp === "") continue;
      disp = disp.replace(/[«»…]/g, "");
      toks.push({ d: upper ? disp.toUpperCase() : disp, s: w.s - offset, e: w.e - offset, brk: /[.,:…]$/.test(w.w) });
    }
    const groups = []; let cur = [];
    for (const tk of toks) { cur.push(tk); if (cur.length === max || tk.brk) { groups.push(cur); cur = []; } }
    if (cur.length) groups.push(cur);
    return groups.map((g, i) => {
      const next = i + 1 < groups.length ? groups[i + 1][0].s : g[g.length - 1].e + 0.3;
      return { s: g[0].s, e: Math.min(next, g[g.length - 1].e + 0.6), w: g };
    });
  };
  HF.subtitulos = function (tl, contenedor, groups, o = {}) {
    const box = document.querySelector(contenedor), total = o.total ?? Infinity;
    const css = getComputedStyle(document.documentElement);
    const cOn = o.colorActivo || css.getPropertyValue("--sub-activo").trim() || "#5fd3c8";
    const cOff = o.color || css.getPropertyValue("--sub-color").trim() || "#ffffff";
    groups.forEach((g, gi) => {
      if (g.e <= 0 || g.s >= total) return;
      const row = document.createElement("div"); row.className = "sub"; row.id = `sub${gi}`;
      g.w.forEach((w, wi) => { const s = document.createElement("span"); s.id = `sub${gi}w${wi}`; s.textContent = w.d; row.appendChild(s); });
      box.appendChild(row);
      const r = "#" + row.id;
      gsap.set(r, { xPercent: -50, yPercent: -50 });
      if (g.s <= 0) gsap.set(r, { autoAlpha: 1, scale: 1 });
      else {
        gsap.set(r, { autoAlpha: 0, scale: 0.9 });
        tl.to(r, { autoAlpha: 1, duration: 0.08, ease: "none" }, g.s);
        tl.to(r, { scale: 1, duration: 0.12, ease: "none" }, g.s);
      }
      tl.set(r, { autoAlpha: 0 }, Math.max(0.001, g.e));
      g.w.forEach((w, wi) => {
        const el = `#sub${gi}w${wi}`, fin = w.e + 0.08;
        if (w.s > 0) {
          tl.fromTo(el, { scale: 1.1 }, { scale: 1, duration: 0.14, ease: "power2.out", immediateRender: false }, w.s);
          tl.set(el, { color: cOn }, w.s);
        } else if (fin > 0) gsap.set(el, { color: cOn });
        if (fin > 0) tl.set(el, { color: cOff }, fin);
      });
    });
  };

  window.HF = HF;
})();
