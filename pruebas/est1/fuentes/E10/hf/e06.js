/* E06 · Pelota guía · motor para Hyperframes (va después de hf_kit.js). Armado el 10/11/2026 en el S07 «¿Precio? como a tu mejor amigo».
   Receta (knowledge/estilos/E06_prompt.md): todo sale del tiempo dentro de seek(t) — una sola función render(t) calcula la cámara,
   la pelota, los interruptores, el deslizador y las tarjetas que crecen. GSAP solo pone las entradas de textos y burbujas.
   - Un solo mundo: todas las piezas viven en #mundo; la cámara (#cam) es UNA transformación con posición y zoom en escala log.
   - La pelota blanca nunca se teletransporta: viaja de parada en parada con arco, se estira al volar y se aplasta al caer.
   - Resortes en forma cerrada (sin estado entre cuadros) con poco sobrepaso. Prohibido: cortes, brillos, partículas, rebote exagerado.
   Uso: ver engine/hyperframes/estilos/E06/README.md y el ejemplo videos/s07_precio_mejor_amigo/hf/. */
(function () {
  const E = {};
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  E.clamp = clamp;
  E.lerp = (a, b, u) => a + (b - a) * u;
  E.suave = (u) => { u = clamp(u, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); };      // smootherstep: arranca y frena sin saltos
  E.sale = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);                                     // frena al final
  E.cae = (u) => { u = clamp(u, 0, 1); return u * u; };                                     // acelera (gravedad)

  /* Resorte amortiguado en forma cerrada: 0 → 1 desde dt = 0. f = frecuencia (Hz), z = amortiguación (0,7 ≈ 4 % de sobrepaso). */
  E.resorte = function (dt, f = 3, z = 0.72) {
    if (dt <= 0) return 0;
    const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * dt) * (Math.cos(wd * dt) + (z * w / wd) * Math.sin(wd * dt));
  };
  /* Valor que pasa de a → b con resorte que empieza en t0 (antes de t0 vale a). */
  E.sp = (t, t0, a, b, f, z) => a + (b - a) * E.resorte(t - t0, f, z);
  /* Mezcla de colores "#rrggbb" (u de 0 a 1). */
  E.mezcla = function (c1, c2, u) {
    u = clamp(u, 0, 1);
    const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const a = p(c1), b = p(c2);
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(",")})`;
  };

  /* ---------- Cámara única ----------
     claves = [{ t0, t1, x, y, z, salto? }]: entre t0 y t1 viaja al punto (x, y) del mundo con zoom z; luego se queda con una deriva lenta
     (zoom +deriva por segundo) para que nada quede quieto. El zoom se interpola en escala log y en los viajes largos se aleja a mitad
     de camino (salto = cuánto se aleja, en log; automático según la distancia) para que el mundo se vea entero y no haya cortes.
     ancla = punto de la pantalla donde cae el centro de la cámara (por defecto 540, 860: centro de la zona segura de 1080×1920). */
  E.camara = function (claves, o = {}) {
    const ax = o.ax ?? 540, ay = o.ay ?? 860, deriva = o.deriva ?? 0.006;
    const quieta = (i, t) => { const k = claves[i]; return { x: k.x, y: k.y, z: k.z * (1 + deriva * Math.max(0, t - (k.t1 ?? 0))) }; };
    const estado = function (t) {
      let i = 0;
      for (let k = 1; k < claves.length; k++) if (claves[k].t0 <= t) i = k;
      const k = claves[i];
      if (i === 0 || t >= k.t1) return quieta(i, t);
      const a = quieta(i - 1, k.t0), u = E.suave((t - k.t0) / (k.t1 - k.t0));
      const dist = Math.hypot(k.x - a.x, k.y - a.y) * Math.sqrt(a.z * k.z);                // distancia en píxeles de pantalla
      const salto = k.salto ?? clamp(Math.log(Math.max(1, dist / 800)) * 0.9, 0, 1.4);
      const z = Math.exp(E.lerp(Math.log(a.z), Math.log(k.z), u) - salto * Math.sin(Math.PI * u));
      return { x: E.lerp(a.x, k.x, u), y: E.lerp(a.y, k.y, u), z };
    };
    estado.aplicar = function (el, t) {
      const c = estado(t);
      el.style.transform = `translate(${(ax - c.x * c.z).toFixed(2)}px, ${(ay - c.y * c.z).toFixed(2)}px) scale(${c.z.toFixed(5)})`;
      return c;
    };
    return estado;
  };

  /* ---------- Pelota guía ----------
     paradas = [{ t, p, d?, arco?, lado?, mov?, aplasta?, sigue? }] en orden de tiempo.
       t = segundo en que LLEGA (el contacto cae en la palabra) · p = {x, y} o función (t) → {x, y} (blanco que se mueve)
       d = segundos de viaje (sale en t − d) · arco = cuánto sube a mitad de camino (px) · lado = desvío horizontal a mitad de camino
       mov = curva del viaje (E.suave por defecto; E.cae para caídas) · aplasta = fuerza del aplastamiento al llegar (0,22 por defecto)
       sigue = función (t) → {x, y} mientras está quieta (la pelota empuja la perilla de un interruptor o arrastra un deslizador).
     o.ocultar = [[desde, hasta], …]: tramos en que la pelota se vuelve otra pieza (botón) y reaparece creciendo.
     Devuelve estado(t) → {x, y, sx, sy, rot, escala}; estado.contactos = segundos de cada llegada (para los sonidos). */
  E.pelota = function (paradas, o = {}) {
    const P = (s, t) => (typeof s.p === "function" ? s.p(t) : s.p);
    /* o.reposo = px de rebote en su sitio (Leo 01/12/2026: la bolita NUNCA queda quieta): 0,06 s después de llegar rebota sin parar hasta la siguiente salida. */
    const R = o.reposo || 0;
    const reb = (s, t) => { if (!R) return 0; const dt = t - s.t - 0.06; if (dt <= 0) return 0; const ph = (dt % 0.4) / 0.4; return -R * 4 * ph * (1 - ph); };
    const quieta = (s, t) => { const q = s.sigue ? s.sigue(t) : P(s, t); return R ? { x: q.x, y: q.y + reb(s, t) } : q; };
    const ocultar = o.ocultar || [];
    const estado = function (t) {
      let i = 0;
      for (let k = 0; k < paradas.length; k++) if (paradas[k].t <= t) i = k;
      const s = paradas[i], n = paradas[i + 1];
      let r;
      if (n && t >= n.t - (n.d ?? 0.32) && t > s.t) {
        const d = n.d ?? 0.32, sal = n.t - d, u = clamp((t - sal) / d, 0, 1), e = (n.mov || E.suave)(u);
        const a = quieta(s, sal), b = P(n, t);
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        let arco = n.arco ?? clamp(dist * 0.25, 30, 240); const lado = n.lado ?? 0;
        if (o.tope !== false && dist < 400) arco = Math.min(arco, Math.max(24, dist * 0.35));       // 22 §G2.1: saltos cortos en palabras muy cercanas (sin cambios de rumbo en el aire)
        const x = E.lerp(a.x, b.x, e) + lado * 4 * e * (1 - e), y = E.lerp(a.y, b.y, e) - arco * 4 * e * (1 - e);
        const dx = (b.x - a.x) + lado * 4 * (1 - 2 * e), dy = (b.y - a.y) - arco * 4 * (1 - 2 * e);
        const est = Math.sin(Math.PI * u) * clamp(Math.hypot(dx, dy) / 2600, 0, 0.2);       // se estira en la dirección del viaje
        r = { x, y, sx: 1 + est, sy: 1 - est * 0.6, rot: Math.atan2(dy, dx) * 180 / Math.PI };
      } else {
        const q = quieta(s, t), dt = t - s.t, A = s.aplasta ?? 0.22;
        const a = i === 0 && dt < 0 ? 0 : A * Math.exp(-dt * 11) * Math.cos(dt * 2 * Math.PI * 4.2);
        r = { x: q.x, y: q.y, sx: 1 + a * 0.75, sy: 1 - a, rot: 0 };
      }
      r.escala = 1;
      for (const [a, b] of ocultar) {
        if (t >= a && t < b) r.escala = 0;
        else if (t >= b && t < b + 0.6) r.escala = E.resorte(t - b, 3.4, 0.75);
      }
      return r;
    };
    estado.contactos = paradas.map((s) => s.t);
    estado.aplicar = function (el, t) {
      const b = estado(t);
      el.style.transform = `translate(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px) rotate(${b.rot.toFixed(2)}deg) scale(${(b.sx * b.escala).toFixed(4)}, ${(b.sy * b.escala).toFixed(4)}) rotate(${(-b.rot).toFixed(2)}deg)`;
      return b;
    };
    return estado;
  };

  /* ---------- Piezas de interfaz (se llaman dentro de render) ---------- */
  /* Interruptor: la perilla se corre con resorte desde tOn y la pista pasa de gris carbón a rosa. el = .e06-int (con .perilla dentro). */
  E.interruptor = function (el, t, tOn, o = {}) {
    const u = tOn == null ? 0 : E.resorte(t - tOn, o.f ?? 3.2, o.z ?? 0.7);
    const perilla = el.querySelector(".perilla");
    perilla.style.transform = `translateX(${(u * (o.recorrido ?? 64)).toFixed(2)}px)`;
    el.style.background = E.mezcla(o.apagado ?? "#2a2a33", o.encendido ?? "#e8006f", clamp(u, 0, 1));
    return u;
  };
  /* Tarjeta que crece hacia abajo (recorta su fondo): alturas = [[t, alto], …] — entre cada cambio, resorte. */
  E.alto = function (t, alturas, f = 2.6, z = 0.78) {
    let h = alturas[0][1];
    for (let k = 1; k < alturas.length; k++) h += (alturas[k][1] - alturas[k - 1][1]) * E.resorte(t - alturas[k][0], f, z);
    return h;
  };
  E.recorte = function (el, h, total, radio = 40) {
    el.style.clipPath = `inset(0px 0px ${Math.max(0, total - h).toFixed(2)}px 0px round ${radio}px)`;
  };

  /* ---------- Motor: una sola función render(t) colgada de la línea de tiempo ----------
     Hyperframes busca cada cuadro con seek(t): el tween de abajo llama a render con el tiempo exacto (sin estado entre cuadros). */
  E.motor = function (tl, total, render) {
    const st = { p: 0 }, pinta = () => render(tl.time());
    render(0);
    tl.to(st, { p: 1, duration: total, ease: "none", onUpdate: pinta, onComplete: pinta, onReverseComplete: pinta }, 0);
  };

  /* ---------- Entradas con resorte corto (GSAP) ---------- */
  /* Aparece con escala y resorte (sobrepaso chico). */
  E.entra = function (tl, sel, t, o = {}) {
    gsap.set(sel, { autoAlpha: 0, scale: o.desde ?? 0.6, y: o.dy ?? 0, x: o.dx ?? 0 });
    tl.to(sel, { autoAlpha: 1, duration: 0.08, ease: "none" }, t);
    tl.to(sel, { scale: 1, x: 0, y: 0, duration: o.d ?? 0.5, ease: o.ease ?? "back.out(1.35)" }, t);
    if (o.out != null) E.sale_(tl, sel, o.out);
  };
  E.sale_ = function (tl, sel, t, d = 0.22) {
    tl.to(sel, { autoAlpha: 0, scale: 0.85, duration: d, ease: "power2.in" }, t);
  };
  /* Golpe corto de escala cuando la pelota toca algo. */
  E.toque = function (tl, sel, t, k = 1.08) {
    tl.fromTo(sel, { scale: k }, { scale: 1, duration: 0.45, ease: "elastic.out(1, 0.55)", immediateRender: false }, t);
  };

  window.HF = window.HF || {};
  window.HF.E06 = E;
  if (typeof module !== "undefined") module.exports = E;     // para calcular los tiempos de los sonidos con node
})();
