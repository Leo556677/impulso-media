/* Piezas del molde Atlas (14/11/2026) · se cargan DESPUÉS de hf_kit.js y hf_logos.js. Cada pieza arma su HTML dentro de un contenedor
   (un <div id> vacío con position absolute) y lo anima en la línea de tiempo `tl`. Todo determinista: nada de Math.random, Date ni fetch.
   Uso: HF.P.busca(tl, "#c1", 2.0, { consulta: "..." }); luego HF.salir(tl, "#c1", 5). Interfaz y tipografía: nunca personas dibujadas. */
(function () {
  const HF = window.HF, P = (HF.P = {});
  const LG = window.HF_LOGOS || {};
  const $ = (s) => document.querySelector(s);
  const lcg = (seed) => { let x = seed >>> 0; return () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296); };

  /* Logo de cualquier empresa (kit/logos). color = relleno (por defecto el oficial). TikTok es negro: en fondo oscuro pasar "#fff". */
  HF.logo = function (slug, o = {}) {
    const l = LG[slug]; if (!l) throw new Error(`[HF.logo] No hay logo "${slug}" en hf_logos.js`);
    const lum = (h) => { const n = parseInt(h.slice(1), 16); return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };
    const s = o.size ?? 64, c = o.color ?? (lum(l.hex) < 0.2 ? "#ffffff" : l.hex);   // logos negros se pasan a blanco en fondo oscuro
    return `<svg class="ico" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${s}" height="${s}" role="img" aria-label="${l.t}"><path fill="${c}" d="${l.d}"/></svg>`;
  };
  const caja = (sel, cls, html) => { const el = $(sel); el.classList.add("pz", ...cls.split(" ").filter(Boolean)); el.innerHTML = html; return el; };
  const entra = (tl, sel, t0, o = {}) => HF.pop(tl, sel, t0, Object.assign({ d: 0.4 }, o));
  const trazo = (tl, sel, t0, d, ease = "power2.out") => {
    const el = $(sel), L = el.getTotalLength();
    gsap.set(sel, { strokeDasharray: L, strokeDashoffset: L });
    tl.to(sel, { strokeDashoffset: 0, duration: d, ease }, t0);
  };

  /* P1 · Suelo con perspectiva + partículas (fondo vivo de todo el video o de una escena). */
  P.suelo = function (tl, sel, t0, t1, o = {}) {
    const n = o.n ?? 26, r = lcg(7); let h = "";
    for (let i = 0; i < n; i++) h += `<i class="p" id="${sel.slice(1)}p${i}" style="left:${Math.round(r() * 1060)}px; top:${Math.round(900 + r() * 900)}px"></i>`;
    const el = caja(sel, "pz-suelo", `<div class="plano"></div><div class="luz"></div>${h}`);
    el.style.cssText += "left:0;top:0;";
    const pl = sel + " .plano";
    tl.fromTo(pl, { backgroundPositionY: 0 }, { backgroundPositionY: 120 * Math.round((t1 - t0) * 1.2), duration: t1 - t0, ease: "none" }, t0);
    for (let i = 0; i < n; i++) {
      const dur = 2.2 + r() * 2.8, dy = 380 + r() * 520, ph = r() * dur;
      for (let t = t0 - ph; t < t1; t += dur) {
        const a = Math.max(t, t0), b = Math.min(t + dur, t1); if (b <= a) continue;
        tl.fromTo(`#${sel.slice(1)}p${i}`, { y: (a - t) / dur * -dy, autoAlpha: 0.9 }, { y: (b - t) / dur * -dy, autoAlpha: 0, duration: b - a, ease: "none", immediateRender: false }, a);
      }
    }
    gsap.set(el, { autoAlpha: 0 }); tl.to(el, { autoAlpha: 1, duration: 0.4 }, t0);
  };

  /* P2 · Buscador antes/después: escribe la consulta; sin tu web "no sales"; con la web sales primero. */
  P.busca = function (tl, sel, t0, o = {}) {
    const q = o.consulta ?? "peluquería cerca de mí", mi = o.negocio ?? "TU NEGOCIO", d = o.dur ?? 1.1;
    caja(sel, "pz-busca", `<div class="barra">${HF.logo("google", { size: 54 })}<span id="${sel.slice(1)}q"></span></div>
      <div class="res" id="${sel.slice(1)}r1"><b>Otro resultado</b><i>Una página que ya existía</i></div>
      <div class="res" id="${sel.slice(1)}r2"><b>Otro resultado más</b><i>Otra página que ya existía</i></div>
      <div class="res vacio" id="${sel.slice(1)}v"></div>
      <div class="res top" id="${sel.slice(1)}t"><b>${mi}</b><i>Web propia · Dirección · WhatsApp</i></div>`);
    entra(tl, sel, t0);
    HF.escribir(tl, `#${sel.slice(1)}q`, q, t0 + 0.4, t0 + 0.4 + d);
    ["r1", "r2", "v"].forEach((k, i) => HF.pop(tl, `#${sel.slice(1)}${k}`, t0 + 0.5 + d + i * 0.12, { d: 0.3, dy: 24 }));
    // "después": la tarjeta de tu negocio entra arriba y empuja al resto
    const tt = o.despuesEn ?? t0 + 1.8 + d;
    gsap.set(`#${sel.slice(1)}t`, { autoAlpha: 0, scale: 0.9, y: -40, position: "absolute", left: 0, right: 0, top: 136 });
    tl.to(`#${sel.slice(1)}r1,#${sel.slice(1)}r2,#${sel.slice(1)}v`, { y: 160, duration: 0.35, ease: "power2.out" }, tt);
    tl.to(`#${sel.slice(1)}t`, { autoAlpha: 1, scale: 1, y: 0, duration: 0.4, ease: "back.out(1.6)" }, tt);
    HF.brillo && 0;
  };

  /* P3 · Terminal que escribe líneas (comandos o pasos). lineas = [{t:"texto", c:"ok|am|rs|gr", pausa:0.3}] */
  P.terminal = function (tl, sel, t0, lineas, o = {}) {
    const id = sel.slice(1);
    caja(sel, "pz-term", `<div class="tb"><i style="background:#ff5f56"></i><i style="background:#ffbd2e"></i><i style="background:#27c93f"></i><span style="margin-left:14px">${o.titulo ?? "terminal"}</span></div><div class="cuerpo" id="${id}b"></div>`);
    entra(tl, sel, t0);
    let t = t0 + 0.5;
    lineas.forEach((ln, i) => {
      const d = document.createElement("div"); d.className = "l " + (ln.c || ""); d.id = `${id}l${i}`; $(`#${id}b`).appendChild(d);
      const dur = Math.max(0.2, (ln.t.length * (ln.vel ?? 0.028)));
      HF.escribir(tl, `#${id}l${i}`, ln.t, t, t + dur, ln.cursor ?? "▍");
      t += dur + (ln.pausa ?? 0.25);
    });
    return t;
  };

  /* P4 · Rejilla de 8 capturas (webs viejas) con una X que cae sobre cada una. items = 8 textos cortos. */
  P.rejilla = function (tl, sel, t0, items, o = {}) {
    const id = sel.slice(1), st = o.paso ?? 0.16;
    const X = `<svg viewBox="0 0 100 100"><path d="M22 22 L78 78 M78 22 L22 78" stroke="#ff3b30" stroke-width="14" stroke-linecap="round" fill="none"/></svg>`;
    caja(sel, "pz-rej", items.map((t, i) => `<div class="t" id="${id}t${i}"><div class="bar"><i></i><i></i><i></i><span>web-${i + 1}.com</span></div><div class="tx">${t}</div><div class="x" id="${id}x${i}">${X}</div></div>`).join(""));
    items.forEach((_, i) => {
      HF.pop(tl, `#${id}t${i}`, t0 + i * st, { d: 0.3, dy: 30 });
      gsap.set(`#${id}x${i}`, { autoAlpha: 0, scale: 2.4 });
      tl.to(`#${id}x${i}`, { autoAlpha: 1, scale: 1, duration: 0.18, ease: "power3.in" }, (o.xEn ?? t0 + items.length * st + 0.3) + i * 0.09);
    });
  };

  /* P5 · Panel tipo Search Console: curva que se dibuja, dos métricas que suben y una lupa que recorre la curva. */
  P.panel = function (tl, sel, t0, o = {}) {
    const id = sel.slice(1), a = o.clics ?? 1280, b = o.impresiones ?? 18400;
    caja(sel, "pz-gsc", `<div class="cab">${HF.logo("googlesearchconsole", { size: 56 })}<span>Rendimiento</span></div>
      <div class="met"><div class="m a"><small>Clics totales</small><b id="${id}a">0</b></div><div class="m b"><small>Impresiones totales</small><b id="${id}b">0</b></div></div>
      <svg class="curva" viewBox="0 0 880 300"><path d="M0 280 L880 280" stroke="rgba(255,255,255,.18)" stroke-width="3"/><path id="${id}c1" d="M0 250 C120 240 200 260 300 200 S470 150 560 110 S760 60 880 20" fill="none" stroke="#8ab4f8" stroke-width="8" stroke-linecap="round"/><path id="${id}c2" d="M0 275 C120 270 220 262 320 240 S520 200 620 160 S780 110 880 70" fill="none" stroke="#ffd600" stroke-width="8" stroke-linecap="round"/></svg>
      <svg class="pz-lupa" id="${id}l" viewBox="0 0 100 100"><circle cx="42" cy="42" r="28" fill="rgba(138,180,248,.18)" stroke="#fff" stroke-width="8"/><path d="M63 63 L90 90" stroke="#fff" stroke-width="10" stroke-linecap="round"/></svg>`);
    entra(tl, sel, t0);
    trazo(tl, `#${id}c1`, t0 + 0.5, 1.4); trazo(tl, `#${id}c2`, t0 + 0.7, 1.4);
    HF.contador(tl, `#${id}a`, 0, a, t0 + 0.6, 1.4, (n) => Math.round(n).toLocaleString("en-US"));
    HF.contador(tl, `#${id}b`, 0, b, t0 + 0.6, 1.4, (n) => Math.round(n).toLocaleString("en-US"));
    gsap.set(`#${id}l`, { left: 40, top: 520, autoAlpha: 0, scale: 0.7 });
    tl.to(`#${id}l`, { autoAlpha: 1, scale: 1, duration: 0.25 }, t0 + 1.2);
    tl.to(`#${id}l`, { left: 640, top: 360, duration: 1.1, ease: "power2.inOut" }, t0 + 1.4);
  };

  /* P6 · Indicador de vidrio (medidor semicircular): el arco se llena y el número sube. */
  P.medidor = function (tl, sel, t0, o = {}) {
    const id = sel.slice(1), v = o.valor ?? 92, eti = o.etiqueta ?? "Puntaje";
    const arco = "M 70 330 A 310 310 0 0 1 690 330";
    const el = caja(sel, "pz-glass pz-gauge", `<svg viewBox="0 0 760 380"><defs><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#e8006f"/><stop offset=".6" stop-color="#ff6a00"/><stop offset="1" stop-color="#ffd600"/></linearGradient></defs>
      <path d="${arco}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="44" stroke-linecap="round"/><path id="${id}p" d="${arco}" fill="none" stroke="url(#${id}g)" stroke-width="44" stroke-linecap="round"/></svg>
      <div class="num" id="${id}n">0</div><div class="eti">${eti}</div>`);
    entra(tl, sel, t0);
    const L = 975; gsap.set(`#${id}p`, { strokeDasharray: L, strokeDashoffset: L });
    tl.to(`#${id}p`, { strokeDashoffset: L * (1 - v / 100), duration: 1.3, ease: "power2.out" }, t0 + 0.4);
    HF.contador(tl, `#${id}n`, 0, v, t0 + 0.4, 1.3);
  };

  /* P7 · Calendario con un día marcado + notificación de WhatsApp que baja. */
  P.calendario = function (tl, sel, t0, o = {}) {
    const id = sel.slice(1), dia = o.dia ?? 14, mes = o.mes ?? "NOVIEMBRE", msg = o.mensaje ?? "Nueva cita agendada", sub = o.sub ?? "Cliente · WhatsApp";
    let ds = ""; ["L", "M", "M", "J", "V", "S", "D"].forEach((x) => (ds += `<div class="h">${x}</div>`));
    for (let i = 1; i <= 28; i++) ds += `<div class="d${i === dia ? " sel" : ""}" id="${id}d${i}">${i}</div>`;
    caja(sel, "", `<div class="pz-cal" id="${id}c"><div class="mes"><span>${mes}</span><span>2026</span></div><div class="dias">${ds}</div></div>
      <div class="pz-noti" id="${id}n" style="margin-top:26px; position:relative"><div class="lg">${HF.logo("whatsapp", { size: 64, color: "#fff" })}</div><div><b>${msg}</b><span>${sub}</span></div></div>`);
    entra(tl, `#${id}c`, t0);
    gsap.set(`#${id}d${dia}`, { scale: 1 }); tl.fromTo(`#${id}d${dia}`, { scale: 0.6 }, { scale: 1.15, duration: 0.35, ease: "back.out(2)" }, t0 + 0.5);
    gsap.set(`#${id}n`, { y: -520, autoAlpha: 0 });
    tl.to(`#${id}n`, { y: 0, autoAlpha: 1, duration: 0.5, ease: "bounce.out" }, t0 + 1.0);
  };

  /* P8 · Comentarios con la palabra clave resaltada + respuesta por mensaje directo. Iniciales en círculo de color (nunca caras). */
  P.comentarios = function (tl, sel, t0, o = {}) {
    const id = sel.slice(1), kw = o.palabra ?? "WEB", cols = ["#ffd600", "#ff6ba8", "#8ab4f8", "#25d366"];
    const lista = o.lista ?? [["Ana", "Yo quiero mi " + "{kw}"], ["Luis", "{kw}, por favor"], ["Marta", "{kw} 🙌"]];
    caja(sel, "pz-com", lista.map((c, i) => `<div class="c" id="${id}c${i}"><div class="av" style="background:${cols[i % 4]}">${c[0][0]}</div><div><small>@${c[0].toLowerCase()}</small>${c[1].replace("{kw}", `<span class="kw">${kw}</span>`)}</div></div>`).join("") +
      `<div class="pz-dm" id="${id}dm">${HF.logo("whatsapp", { size: 44, color: "#0b0b0f" })} ¡Te lo envío por mensaje!</div>`);
    lista.forEach((_, i) => HF.pop(tl, `#${id}c${i}`, t0 + i * 0.35, { d: 0.35, dy: 30 }));
    HF.pop(tl, `#${id}dm`, t0 + lista.length * 0.35 + 0.3, { d: 0.4, dy: 30 });
  };

  /* P9 · Tarjeta de repositorio / enlace: logo + nombre + descripción + enlace con botón "Copiar". */
  P.enlace = function (tl, sel, t0, o = {}) {
    const id = sel.slice(1);
    caja(sel, "pz-repo", `<div class="cab">${HF.logo(o.logo ?? "github", { size: 64, color: "#fff" })}<span>${o.nombre ?? "usuario / proyecto"}</span></div>
      <div class="desc">${o.desc ?? "Descripción corta de lo que hace."}</div>
      <div class="link"><span id="${id}u"></span><span class="btn" id="${id}b">COPIAR</span></div>`);
    entra(tl, sel, t0);
    HF.escribir(tl, `#${id}u`, o.url ?? "github.com/usuario/proyecto", t0 + 0.5, t0 + 1.4);
    gsap.set(`#${id}b`, { scale: 1 }); tl.to(`#${id}b`, { scale: 1.2, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" }, t0 + 1.6);
  };

  /* P10 · Prueba social: número grande que sube + curva de crecimiento que se dibuja. */
  P.prueba = function (tl, sel, t0, o = {}) {
    const id = sel.slice(1);
    caja(sel, "pz-prueba", `<div class="big" id="${id}n">0</div><div class="sub2">${o.etiqueta ?? "estrellas"}</div>
      <svg viewBox="0 0 960 360"><path d="M0 340 L960 340" stroke="rgba(255,255,255,.2)" stroke-width="3"/><path id="${id}c" d="M10 330 C200 325 330 300 450 250 S700 120 950 20" fill="none" stroke="#ffd600" stroke-width="12" stroke-linecap="round"/></svg>`);
    entra(tl, sel, t0);
    HF.contador(tl, `#${id}n`, 0, o.valor ?? 5400, t0 + 0.3, 1.6, (n) => Math.round(n).toLocaleString("en-US"));
    trazo(tl, `#${id}c`, t0 + 0.3, 1.6, "power2.in");
  };

  /* P11 · Recibo de agencia con tachón de sello. filas = [["Concepto","—"]] (los montos los pone quien llama; sin precios inventados). */
  P.recibo = function (tl, sel, t0, filas, o = {}) {
    const id = sel.slice(1);
    caja(sel, "", `<div class="pz-recibo" id="${id}r"><h4>${o.titulo ?? "AGENCIA"}</h4>` + filas.map((f, i) => `<div class="f" id="${id}f${i}"><span>${f[0]}</span><span>${f[1]}</span></div>`).join("") +
      `<div class="tot"><span>${o.total ?? "TOTAL"}</span><span>${o.monto ?? "???"}</span></div></div><div class="sello" id="${id}s" style="position:absolute; left:380px; top:430px">${o.sello ?? "ABUSO"}</div>`);
    entra(tl, `#${id}r`, t0);
    filas.forEach((_, i) => HF.pop(tl, `#${id}f${i}`, t0 + 0.4 + i * 0.22, { d: 0.25, dy: 16 }));
    gsap.set(`#${id}s`, { autoAlpha: 0, scale: 3, rotation: -12 });
    tl.to(`#${id}s`, { autoAlpha: 1, scale: 1, duration: 0.22, ease: "power3.in" }, o.selloEn ?? t0 + 0.6 + filas.length * 0.22);
  };

  /* P12 · Verificador de densidad: filas con barra que se llena y ✓ (por ejemplo "efectos cada 3 s"). */
  P.densidad = function (tl, sel, t0, filas, o = {}) {
    const id = sel.slice(1), CK = `<svg viewBox="0 0 24 24" width="34" height="34"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    caja(sel, "pz-glass pz-dens", `<div class="tit">${o.titulo ?? "Revisión de ritmo"}</div>` + filas.map((f, i) => `<div class="r" id="${id}r${i}"><span class="n">${f}</span><div class="pista"><div class="rel" id="${id}b${i}"></div></div><div class="ck" id="${id}k${i}">${CK}</div></div>`).join(""));
    entra(tl, sel, t0);
    filas.forEach((_, i) => {
      gsap.set(`#${id}b${i}`, { scaleX: 0 }); gsap.set(`#${id}k${i}`, { scale: 0, autoAlpha: 0 });
      tl.to(`#${id}b${i}`, { scaleX: 1, duration: 0.6, ease: "power2.out" }, t0 + 0.4 + i * 0.35);
      tl.to(`#${id}k${i}`, { scale: 1, autoAlpha: 1, duration: 0.25, ease: "back.out(2)" }, t0 + 0.9 + i * 0.35);
    });
  };

  /* P13 · Lista escrita a mano con casillas que se tachan con lápiz (Caveat). */
  P.mano = function (tl, sel, t0, items, o = {}) {
    const id = sel.slice(1);
    caja(sel, "pz-mano", items.map((t, i) => `<div class="li" id="${id}i${i}"><div class="cj"><svg viewBox="0 0 90 90"><path id="${id}m${i}" d="M10 52 L32 74 L80 14" fill="none" stroke="#e8006f" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg></div><span id="${id}t${i}"></span></div>`).join(""));
    let t = t0;
    items.forEach((tx, i) => {
      HF.pop(tl, `#${id}i${i}`, t, { d: 0.25, dy: 12 });
      HF.escribir(tl, `#${id}t${i}`, tx, t + 0.1, t + 0.1 + tx.length * 0.045, "");
      const tc = t + 0.2 + tx.length * 0.045 + 0.15; trazo(tl, `#${id}m${i}`, tc, 0.28);
      t = tc + (o.paso ?? 0.35);
    });
  };

  /* P14 · Foto recortada (PNG con fondo transparente) con contorno neón que pulsa. src = archivo en la carpeta del video. */
  P.boton = function (tl, sel, t0, src, o = {}) {
    caja(sel, "pz-boton", `<img src="${src}" alt="">`);
    HF.pop(tl, sel, t0, { d: 0.45, dy: 60 });
    tl.to(sel, { scale: 1.06, duration: 0.5, yoyo: true, repeat: o.pulsos ?? 3, ease: "sine.inOut" }, t0 + 0.6);
  };

  /* Palabra clave resaltada en subtítulos (chip amarillo detrás de la palabra activa de una lista). */
  HF.chipClave = function (tl, sel, t0, t1) {
    gsap.set(sel, { autoAlpha: 0, scale: 0.7 });
    tl.to(sel, { autoAlpha: 1, scale: 1, duration: 0.2, ease: "back.out(2)" }, t0).to(sel, { autoAlpha: 0, duration: 0.15 }, t1);
  };
})();
