/* EST-1 · Muestrario de estilos (08/12/2026). Pieza común para los videos muestra de cada estilo.
   Cada parte se queda 2,6 s en pantalla con su rótulo «E0N · parte k/N · nombre» y una línea «Mira: …».
   No se publica. Determinista (sin Math.random ni Date). */
(function () {
  const M = {};
  const css = `
  .m-rot{position:absolute;left:0;right:0;top:1660px;text-align:center;z-index:60;pointer-events:none}
  .m-rot b{display:inline-block;padding:14px 34px;border-radius:44px;background:#232322;color:#fff;font:900 50px Montserrat;letter-spacing:.01em;box-shadow:0 8px 30px rgba(0,0,0,.35)}
  .m-rot b em{font-style:normal;color:#FFD600}
  .m-rot i{display:inline-block;margin-top:12px;padding:8px 24px;border-radius:28px;background:rgba(255,255,255,.95);font:700 34px Montserrat;font-style:normal;color:#232322}
  .m-seg{position:absolute;left:60px;right:60px;top:1630px;display:flex;gap:8px;z-index:60}
  .m-seg span{flex:1;height:8px;border-radius:4px;background:rgba(127,127,127,.35)}
  .m-seg span.on{background:linear-gradient(90deg,#e8006f,#ff6a00)}
  .m-port{position:absolute;inset:0;z-index:70;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;color:#232322;text-align:center}
  .m-port .c{font:900 64px Montserrat;color:#e8006f;letter-spacing:.06em}
  .m-port .n{font:400 150px/1 Anton;text-transform:uppercase;margin-top:10px}
  .m-port .d{font:700 40px Montserrat;margin-top:28px;max-width:860px;white-space:normal}
  .m-port .p{margin-top:40px;padding:12px 30px;border-radius:30px;background:#FFD600;font:900 36px Montserrat}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* Portada de 0 a t1 y también en el último tramo (lazo: el último cuadro = el primero). */
  M.portada = function (tl, root, cod, nombre, desc, nPartes, t1, total) {
    const el = document.createElement("div"); el.className = "m-port"; el.id = "mPort";
    el.innerHTML = `<div class="c">${cod} · MUESTRA</div><div class="n">${nombre}</div><div class="d">${desc}</div><div class="p">${nPartes} PARTES · 2,6 s CADA UNA · NO SE PUBLICA</div>`;
    root.appendChild(el);
    gsap.set(el, { autoAlpha: 1 });
    tl.to(el, { autoAlpha: 0, scale: 1.04, duration: 0.3, ease: "power2.in" }, t1 - 0.3);
    tl.fromTo(el, { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "power2.out", immediateRender: false }, total - 0.45);
  };

  /* Rótulos de cada parte + barra de segmentos. partes = [{n:"nombre", m:"qué mirar"}]. */
  M.partes = function (tl, root, cod, partes, t0, dur) {
    const seg = document.createElement("div"); seg.className = "m-seg"; seg.id = "mSeg";
    seg.innerHTML = partes.map((_, i) => `<span data-k="${i}"></span>`).join(""); root.appendChild(seg);
    gsap.set(seg, { autoAlpha: 0 }); tl.set(seg, { autoAlpha: 1 }, t0); tl.set(seg, { autoAlpha: 0 }, t0 + dur * partes.length - 0.3);
    const spans = seg.querySelectorAll("span");
    partes.forEach((p, i) => {
      const a = t0 + i * dur, b = a + dur;
      tl.set(spans[i], { className: "on" }, a);
      const r = document.createElement("div"); r.className = "m-rot"; r.id = "mRot" + i;
      r.innerHTML = `<b>${cod} · <em>${i + 1}/${partes.length}</em> · ${p.n}</b><br><i>Mira: ${p.m}</i>`;
      root.appendChild(r);
      gsap.set(r, { autoAlpha: 0 });
      tl.fromTo(r, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out", immediateRender: false }, a + 0.05);
      tl.to(r, { autoAlpha: 0, duration: 0.18, ease: "none" }, b - 0.2);
    });
  };
  window.M = M;
})();
