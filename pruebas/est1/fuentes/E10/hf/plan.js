/* PLANTILLA plan.js v2 (knowledge/62): copiada de NAV21. Cambiar TOTAL, VIS (isla k + inicio a), FONDOS, KW, MG y tiempos; validar la ruta con IM.rutaCheck. */
/* NAV21 «¿Qué necesito para empezar?» · plan E06 Impulso con REJILLA 2×3 (Leo 01/12/2026; knowledge/62). Voz acelerada ×1,1 (words.js ya reescalado). Sin DOM. */
(function () {
  const HF = window.HF, E = HF.E06, IM = E.IM;
  const TOTAL = 29.4, OFF = 0, L = TOTAL, DER = 0.004, PW = 600, PHH = 1180;
  const PH = IM.rejilla();                                                    // i1 i2 i3 (arriba) · i4 i5 i6 (abajo)
  const FONDOS = { i1: "B1", i2: "B7", i3: "B8", i4: "B2", i5: "B5", i6: "B4" };   // 6 islas FIJAS, cada una con su fondo (knowledge/61 y 62)
  /* Ruta NO lineal: 1→4→3→5→2→6→4→2→6→3→1 (arriba/abajo/diagonal). Cada llegada cae en el inicio de una palabra; la isla que se repite trae contenido NUEVO. */
  const VIS = [
    { k: "i1", a: 0 }, { k: "i4", a: 3.38 }, { k: "i3", a: 7.07 }, { k: "i5", a: 10.2 }, { k: "i2", a: 12.8 }, { k: "i6", a: 15.95 },
    { k: "i4", a: 19.58 }, { k: "i2", a: 21.6 }, { k: "i6", a: 24.09 }, { k: "i3", a: 25.87 }, { k: "i1", a: 28.745 },
  ];
  VIS.forEach((v, i) => (v.b = i + 1 < VIS.length ? VIS[i + 1].a : TOTAL));
  const RUTA = VIS.map((v) => v.k), FALLAS_RUTA = IM.rutaCheck(RUTA);
  if (FALLAS_RUTA.length) console.warn("RUTA: " + FALLAS_RUTA.join("; "));
  const VIAJES = IM.viajes(VIS, window.WORDS);                               // la cámara viaja EXACTO lo que salta la bolita
  const camara = IM.camaraRuta(VIS, PH, { PW, PHH });
  const cam = E.camara(camara, { deriva: DER });
  const sc = (sx, sy, tt) => { const c = cam(tt); return { x: c.x + (sx - 540) / c.z, y: c.y + (sy - 860) / c.z }; };

  /* Palabras clave grandes (≤ 4 cada 36 s): ícono + palabra; la UNICA vez que se escribe esa palabra (el subtítulo se apaga). */
  const KW = [
    { id: "k1", a: 2.5, b: 3.3, lineas: ["NADA"], size: 210, y: [930], icono: "x", w: [[2.56]], iy: 600 },
    { id: "k2", a: 8.2, b: 9.3, lineas: ["DICIEMBRE"], size: 150, y: [1280], icono: "calendar", w: [[8.27]], iy: 600 },
    { id: "k3", a: 24.9, b: 25.85, lineas: ["EMPEZAR"], size: 160, y: [930], icono: "rocket", w: [[24.95]], iy: 600 },
  ];
  /* Motion graphics: UNA pieza por idea, 1–2 s, del banco IM.MGP (impulso_mg.js). Nunca solo texto. */
  const MG = [
    { id: "mg1", tipo: "web", a: 0.9, b: 2.0, x: 830, y: 540, s: 380, rot: 6 },          // «tu web»
    { id: "mg2", tipo: "camara", a: 4.45, b: 5.45, x: 250, y: 540, s: 380, rot: -6 },     // «fotos de estudio»
    { id: "mg3", tipo: "lupa", a: 5.5, b: 6.6, x: 830, y: 540, s: 380, rot: 5 },          // «textos perfectos»
    { id: "mg4", tipo: "reloj", a: 7.1, b: 8.15, x: 830, y: 540, s: 380, rot: -5 },       // «mientras esperas»
    { id: "mg5", tipo: "calendario", a: 9.35, b: 10.25, x: 250, y: 540, s: 380, rot: 5 }, // «diciembre pasa»
    { id: "mg6", tipo: "checks", a: 11.5, b: 12.75, x: 250, y: 640, s: 400, rot: -4 },    // «tres cosas»
    { id: "mg7", tipo: "moneda", a: 14.9, b: 15.9, x: 830, y: 540, s: 360, rot: 8 },      // «con precios»
    { id: "mg8", tipo: "mensaje", a: 16.0, b: 17.0, x: 830, y: 540, s: 380, rot: -4 },    // «WhatsApp»
    { id: "mg9", tipo: "camara", a: 17.7, b: 18.85, x: 250, y: 540, s: 380, rot: 6 },     // «fotos de tu celular»
    { id: "mg10", tipo: "engranaje", a: 20.6, b: 21.55, x: 830, y: 540, s: 380, rot: 0 }, // «yo armo la web»
    { id: "mg11", tipo: "cohete", a: 22.6, b: 23.75, x: 830, y: 540, s: 380, rot: 6 },    // «ya tienes lo que hace falta»
    { id: "mg12", tipo: "ojo", a: 26.1, b: 27.4, x: 830, y: 540, s: 380, rot: -5 },       // «cómo se vería la tuya»
  ];
  /* LEY 64 (Leo 02/12/2026; knowledge/64): FRASE POR FRASE, el tipo de motion lo decide lo que DICE la frase.
     Opción elegida por Leo: 1 letras=A cae y rebota · 2 pantallas=B por piezas · 3 bolita=A+C · 4 infografía=C dos columnas
     · 5 morph=B texto→objeto · 6 logo=B+A bolita→logo girando · 7 profundidad=B cámara entra · 8 transición=C bolita tapa y revela.
     El candado (ley64_motion.py) bloquea si falta o si la opción no es la elegida. Reemplazar con las frases del guion. */
  const LEY64 = [
    { f: "¿Qué necesito para EMPEZAR?", tipo: 1, op: "A" },
    { f: "Tu web lista en WhatsApp", tipo: 2, op: "B" },
    { f: "Tres cosas: precios, fotos y textos", tipo: 4, op: "C" },
    { f: "Tu problema se convierte en solución", tipo: 5, op: "B" },
    { f: "Impulso Digital", tipo: 6, op: "B+A" },
  ];
  window.PLAN = { t: {}, TOTAL, OFF, L, PH, PW, PHH, KW, MG, LEY64, VIS, VIAJES, RUTA, FONDOS, camara, cam, sc, DER,
    stops: [{ t: 0, p: { x: 540, y: 1500 }, aplasta: 0 }] };
})();
