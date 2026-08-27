/* ===================================================================== *
 *  BANCO DE PROBLEMAS
 * ===================================================================== */

const BANCO_A = [
  { f: "3*x", t: "f(x) = 3x", a: "0", b: "1" },
  { f: "2*x+1", t: "f(x) = 2x + 1", a: "0", b: "3" },
  { f: "2*x-1", t: "f(x) = 2x − 1", a: "1", b: "3" },
  { f: "3*x+4", t: "f(x) = 3x + 4", a: "-1", b: "2" },
  { f: "x^2", t: "f(x) = x²", a: "1", b: "3" },
  { f: "x^2+1", t: "f(x) = x² + 1", a: "0", b: "2" },
  { f: "x^2+2*x+3", t: "f(x) = x² + 2x + 3", a: "-1", b: "2" },
  { f: "1-x", t: "f(x) = 1 − x", a: "0", b: "2" },
  { f: "x^3", t: "f(x) = x³", a: "0", b: "1" },
  { f: "4*x-x^2", t: "f(x) = 4x − x²", a: "0", b: "3" },
  { f: "x^2-2*x", t: "f(x) = x² − 2x", a: "0", b: "2" }
];
const BANCO_B = [
  { f: "x^2", t: "f(x) = x²", a: "0", b: "1", bt: "1" },
  { f: "exp(x)", t: "f(x) = eˣ", a: "0", b: "1", bt: "1" },
  { f: "2^x", t: "f(x) = 2ˣ", a: "0", b: "1", bt: "1" },
  { f: "x^3", t: "f(x) = x³", a: "0", b: "1", bt: "1" },
  { f: "1/(1+x^2)", t: "f(x) = 1/(1+x²)", a: "0", b: "1", bt: "1" },
  { f: "sqrt(x)", t: "f(x) = √x", a: "0", b: "1", bt: "1" },
  { f: "sin(x)", t: "f(x) = sen x", a: "0", b: "pi/2", bt: "π/2" },
  { f: "1-x^2", t: "f(x) = 1 − x²", a: "0", b: "1", bt: "1" }
];
const BANCO_R = [{ v: "1/2", t: "1/2" }, { v: "1/3", t: "1/3" }, { v: "2/3", t: "2/3" }, { v: "3/4", t: "3/4" }];
const BANCO_C = [{ a: 1, b: 2 }, { a: 1, b: 3 }, { a: 1, b: 4 }, { a: 2, b: 6 }, { a: 1, b: 5 }, { a: 2, b: 8 }];
const BANCO_D = [
  {
    t: "lím<sub>n→∞</sub> Σ<sub>i=1..n</sub> (1/n)·√(i/n)", f: "sqrt(x)", a: "0", b: "1", tag: "der",
    sol: "Δx = 1/n y t<sub>i</sub> = i/n (extremo derecho de [0,1]) ⟹ ∫₀¹ √x dx = 2/3 ≈ 0,666667"
  },
  {
    t: "lím<sub>n→∞</sub> Σ<sub>i=1..n</sub> (1/n)·√((i−1)/n)", f: "sqrt(x)", a: "0", b: "1", tag: "izq",
    sol: "La misma integral con etiquetas en el extremo izquierdo: ∫₀¹ √x dx = 2/3. Dos sumas distintas, un solo límite."
  },
  {
    t: "lím<sub>n→∞</sub> Σ<sub>i=1..n</sub> (π/n)·sen(πi/n)", f: "sin(x)", a: "0", b: "pi", tag: "der",
    sol: "Δx = π/n sobre [0,π] con extremos derechos ⟹ ∫₀^π sen x dx = 2"
  },
  {
    t: "lím<sub>n→∞</sub> Σ<sub>i=1..n</sub> (2/n)·ln(1 + 2i/n)", f: "ln(1+x)", a: "0", b: "2", tag: "der",
    sol: "Δx = 2/n sobre [0,2] ⟹ ∫₀² ln(1+x) dx = 3ln3 − 2 ≈ 1,295837"
  },
  {
    t: "lím<sub>n→∞</sub> Σ<sub>i=1..n</sub> (1/n)·arctan((2i−1)/(2n))", f: "arctan(x)", a: "0", b: "1", tag: "med",
    sol: "t<sub>i</sub> = (2i−1)/(2n) es el punto medio de [0,1] ⟹ ∫₀¹ arctan x dx = π/4 − ½ln2 ≈ 0,438825"
  },
  {
    t: "lím<sub>n→∞</sub> Σ<sub>i=1..n</sub> n/(n² + i²)", f: "1/(1+x^2)", a: "0", b: "1", tag: "der",
    sol: "Se divide arriba y abajo por n²: el término es (1/n)·1/(1+(i/n)²) ⟹ ∫₀¹ dx/(1+x²) = π/4 ≈ 0,785398"
  }
];

const BANCO_EXTRA = [
  { f: "x^3", t: "f(x) = x³", a: "0", b: "1", cl: "mon", nota: "Creciente. Requiere Σi³ = n²(n+1)²/4." },
  { f: "x^2", t: "f(x) = x²", a: "1", b: "3", cl: "mon", nota: "Creciente con a ≠ 0: el desarrollo del binomio deja los tres términos." },
  { f: "1-x", t: "f(x) = 1 − x", a: "0", b: "2", cl: "mon", nota: "Decreciente: m_i = f(x_i), M_i = f(x_{i−1}). La integral es 0 y el área con signo cambia a la mitad." },
  { f: "3/2*x^3+x", t: "f(x) = (3/2)x³ + x", a: "-1", b: "0", cl: "mon", nota: "Coeficientes fraccionarios: buen ejercicio de aritmética exacta." },
  { f: "x^2-2*x", t: "f(x) = x² − 2x", a: "0", b: "2", cl: "no", nota: "Punto crítico c = 1 interior; n debe ser par. Caso testigo del taller." },
  { f: "4*x-x^2", t: "f(x) = 4x − x²", a: "0", b: "3", cl: "no", nota: "Punto crítico c = 2; n debe ser múltiplo de 3." },
  { f: "x^3-3*x", t: "f(x) = x³ − 3x", a: "-2", b: "2", cl: "no", nota: "Dos puntos críticos, c = ±1: tres tramos monótonos y n múltiplo de 4." },
  { f: "x^4-2*x^2", t: "f(x) = x⁴ − 2x²", a: "-2", b: "2", cl: "no", nota: "Tres puntos críticos (0, ±1) y cuatro tramos. La variación total tiene cuatro sumandos." },
  { f: "(x-1/2)^2", t: "f(x) = (x − ½)²", a: "0", b: "2", cl: "no", nota: "Crítico en c = 1/2: n debe ser múltiplo de 4. Muestra que la condición sobre n no es «n par»." },
  { f: "x^3-3*x^2+2*x", t: "f(x) = x³ − 3x² + 2x", a: "0", b: "3", cl: "irr", nota: "Los ceros de f′ son irracionales (1 ± 1/√3): ninguna partición regular los alcanza. El modo exacto lo detecta y se detiene." },
  { f: "abs(x-1)", t: "f(x) = |x − 1|", a: "0", b: "2", cl: "irr", nota: "No derivable en x = 1 pero sí continua y por tramos monótona. Solo modo numérico." },
  { f: "sin(x)", t: "f(x) = sen x", a: "0", b: "pi", cl: "irr", nota: "Máximo interior en π/2. Solo modo numérico; útil para el punto medio contra los extremos." },
  { f: "1/x", t: "f(x) = 1/x", a: "1", b: "3", cl: "mult", nota: "Decreciente. Compare la partición regular con la multiplicativa de Adams para el mismo n." }
];

/* ---------------- progreso (solo en memoria; se exporta a JSON) ------- */
let progreso = {};

function marcaHTML(id) {
  return '<label class="marcaest"><input type="checkbox" data-prog="' + id + '"' +
    (progreso[id] ? " checked" : "") + '> estudiado</label>';
}

function resumenExacto(fTxt, aTxt, bTxt) {
  let f, a, b;
  try { f = aPolinomio(fTxt); a = evalFr(aTxt); b = evalFr(bTxt); }
  catch (e) { return '<p style="color:var(--txt2);font-size:.86rem">Sin forma cerrada exacta: ' + esc(e.message) + '.</p>'; }
  let A;
  try { A = analisisExacto(f, a, b); } catch (e) { return '<p style="color:var(--txt2)">No fue posible el análisis exacto.</p>'; }
  if (!A.exacto)
    return '<div class="aviso" style="font-size:.85rem">f ′ tiene ceros irracionales: no hay partición ' +
      'regular que los tenga por nodos. Estudio numérico únicamente.</div>';
  const est = A.monotona
    ? "monótona (" + (A.tramos[0].dir >= 0 ? "creciente" : "decreciente") + ")"
    : "no monótona · críticos " + A.criticos.map(frTxt).join(", ") + " · n múltiplo de " + A.N0;
  return '<p style="margin:.3em 0"><span class="badge ' + (A.monotona ? "" : "r") + '">' + est + '</span></p>' +
    '<div class="formula exp" style="margin:6px 0">L(f,P<sub>n</sub>) = ' + lauHTML(A.L) + '</div>' +
    '<div class="formula exp" style="margin:6px 0">U(f,P<sub>n</sub>) = ' + lauHTML(A.U) + '</div>' +
    '<div class="formula exp" style="margin:6px 0">U − L = ' + lauHTML(A.UmL) +
    ' &nbsp;&nbsp; ∫ f = ' + frHTML(A.integral) + ' = ' + fmt(A.integral.aNumero()) + '</div>';
}

function itemHTML(id, titulo, cuerpo, cfgExp, cfgDer) {
  return '<div class="item"><div class="cab"><span class="tit">' + titulo + '</span>' +
    marcaHTML(id) +
    '<span class="acc">' +
    (cfgExp ? '<button data-exp=\'' + esc(JSON.stringify(cfgExp)) + '\'>Explorador</button>' : '') +
    (cfgDer ? '<button data-der=\'' + esc(JSON.stringify(cfgDer)) + '\'>Derivación</button>' : '') +
    '</span></div><div class="cuerpo">' + cuerpo + '</div></div>';
}

function pintarBanco() {
  const P = [];

  P.push('<div class="card"><h2>Banco A · partición regular (Partes 1 y 2 del taller)</h2>' +
    '<p style="font-size:.88rem;color:var(--txt2)">Calcular L y U a mano para n = 4, 5 o 6, después la ' +
    'forma cerrada en n y el paso al límite. Las dos últimas entradas no son monótonas.</p>' +
    BANCO_A.map((it, k) => itemHTML("A" + k, "A" + (k + 1) + " · " + it.t + " en [" + it.a + ", " + it.b + "]",
      resumenExacto(it.f, it.a, it.b),
      { f: it.f, a: it.a, b: it.b, tipo: "regular", n: 6, tag: "min" },
      { f: it.f, a: it.a, b: it.b, n: 6 })).join("") + '</div>');

  P.push('<div class="card"><h2>Banco B · partición geométrica de razón fija (Parte 3)</h2>' +
    '<p style="font-size:.88rem;color:var(--txt2)">Anchuras proporcionales a 1, r, r², r³, … ' +
    'La norma tiende a (b−a)(1−r) ≠ 0: la sucesión de particiones no sirve para calcular la integral ' +
    'aunque n → ∞.</p>' +
    BANCO_B.map((it, k) => {
      const filas = BANCO_R.map(r =>
        '<button data-exp=\'' + esc(JSON.stringify({ f: it.f, a: it.a, b: it.b, tipo: "geo", n: 10, r: r.v, tag: "min" })) +
        '\'>r = ' + r.t + '</button>').join(" ");
      const lim = BANCO_R.map(r => {
        const rr = Fr.deTexto(r.v);
        const bb = it.b === "pi/2" ? Math.PI / 2 : parseFloat(it.b);
        return "r = " + r.t + " → ‖P‖ → " + fmt((bb - parseFloat(it.a)) * (1 - rr.aNumero()), 4);
      }).join(" &nbsp;·&nbsp; ");
      return itemHTML("B" + k, "B" + (k + 1) + " · " + it.t + " en [" + it.a + ", " + it.bt + "]",
        '<p style="font-size:.88rem">' + lim + '</p><div class="presets">' + filas + '</div>', null, null);
    }).join("") + '</div>');

  P.push('<div class="card"><h2>Banco C · partición multiplicativa de Adams (Parte 4)</h2>' +
    '<p style="font-size:.88rem;color:var(--txt2)">f(x) = 1/x con x<sub>i</sub> = a(b/a)<sup>i/n</sup>. ' +
    'No regular, pero ‖P‖ = b(1 − (a/b)<sup>1/n</sup>) → 0. Cada término de U vale q − 1 con ' +
    'q = (b/a)<sup>1/n</sup>, de modo que U = n(q − 1) → ln(b/a).</p>' +
    BANCO_C.map((it, k) => itemHTML("C" + k, "C" + (k + 1) + " · f(x) = 1/x en [" + it.a + ", " + it.b + "]",
      '<p style="font-size:.9rem">ln(' + it.b + "/" + it.a + ") = " + fmt(Math.log(it.b / it.a)) +
      '. Compare con la partición regular para el mismo n.</p>',
      { f: "1/x", a: String(it.a), b: String(it.b), tipo: "mult", n: 8, tag: "max" }, null)).join("") + '</div>');

  P.push('<div class="card"><h2>Banco D · reconocer un límite como integral (Parte 6)</h2>' +
    BANCO_D.map((it, k) => itemHTML("D" + k, "D" + (k + 1),
      '<div class="formula exp">' + it.t + '</div><p style="font-size:.9rem">' + it.sol + '</p>',
      { f: it.f, a: it.a, b: it.b, tipo: "regular", n: 200, tag: it.tag }, null)).join("") + '</div>');

  P.push('<div class="card"><h2>Problemas adicionales del laboratorio</h2>' +
    '<p style="font-size:.88rem;color:var(--txt2)">Casos escogidos para practicar los dos escenarios: ' +
    'f monótona en todo el intervalo y f con puntos críticos interiores; los tres últimos no admiten ' +
    'tratamiento exacto con partición regular y sirven precisamente para ver por qué.</p>' +
    BANCO_EXTRA.map((it, k) => {
      const bad = { mon: "", no: "r", irr: "o", mult: "m" }[it.cl];
      const et = { mon: "monótona", no: "no monótona", irr: "sin forma cerrada", mult: "multiplicativa" }[it.cl];
      return itemHTML("X" + k,
        '<span class="badge ' + bad + '">' + et + '</span> ' + it.t + " en [" + it.a + ", " + it.b + "]",
        '<p style="font-size:.9rem">' + it.nota + '</p>' +
        (it.cl === "mon" || it.cl === "no" ? resumenExacto(it.f, it.a, it.b) : ""),
        { f: it.f, a: it.a, b: it.b, tipo: it.cl === "mult" ? "mult" : "regular", n: it.cl === "no" ? 8 : 8, tag: "min" },
        (it.cl === "mon" || it.cl === "no") ? { f: it.f, a: it.a, b: it.b, n: 8 } : null);
    }).join("") + '</div>');

  $("salidaBanco").innerHTML = P.join("");
}

function tablaMaestra() {
  let fil = "";
  BANCO_A.concat(BANCO_EXTRA.filter(x => x.cl === "mon" || x.cl === "no")).forEach(it => {
    let f, a, b, A;
    try { f = aPolinomio(it.f); a = evalFr(it.a); b = evalFr(it.b); A = analisisExacto(f, a, b); }
    catch (e) { return; }
    if (!A.exacto) return;
    fil += "<tr><td style='text-align:left'>" + polHTML(f) + "</td><td>" + intervaloHTML(a, b) + "</td><td>" +
      (A.monotona ? (A.tramos[0].dir >= 0 ? "crece" : "decrece") : "no") + "</td><td>" +
      (A.criticos.length ? A.criticos.map(frTxt).join(", ") : "—") + "</td><td>" + A.N0 + "</td><td>" +
      lauHTML(A.L) + "</td><td>" + lauHTML(A.U) + "</td><td>" + lauHTML(A.UmL) + "</td><td>" +
      frHTML(A.integral) + "</td></tr>";
  });
  $("salidaMaestra").innerHTML = '<div class="card"><h2>Tabla maestra de soluciones exactas</h2>' +
    '<div class="tabla-scroll alta"><table style="font-family:inherit"><thead><tr>' +
    '<th style="text-align:left">f(x)</th><th>[a,b]</th><th>monótona</th><th>críticos</th>' +
    '<th>n múltiplo de</th><th>L(f,P<sub>n</sub>)</th><th>U(f,P<sub>n</sub>)</th><th>U − L</th>' +
    '<th>∫ f</th></tr></thead><tbody>' + fil + '</tbody></table></div>' +
    '<p style="font-size:.82rem;color:var(--txt2)">Todo calculado con aritmética racional exacta a ' +
    'partir de las sumas notables; ninguna cifra proviene de un cálculo numérico.</p></div>';
}

function exportarProgreso() {
  const datos = JSON.stringify({ generado: new Date().toISOString(), progreso: progreso }, null, 2);
  const url = URL.createObjectURL(new Blob([datos], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url; a.download = "progreso-riemann.json";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  $("avisoBanco").innerHTML = '<div class="aviso ok">Progreso exportado a progreso-riemann.json.</div>';
}

function importarProgreso(fichero) {
  const lector = new FileReader();
  lector.onload = () => {
    try {
      const d = JSON.parse(lector.result);
      progreso = (d && d.progreso) || {};
      pintarBanco();
      $("avisoBanco").innerHTML = '<div class="aviso ok">Progreso importado.</div>';
    } catch (e) {
      $("avisoBanco").innerHTML = '<div class="aviso err">No fue posible leer el archivo.</div>';
    }
  };
  lector.readAsText(fichero);
}

/* ---------------- cargar configuraciones ---------------- */
function cargarEnExplorador(cfg) {
  $("fx").value = cfg.f; $("ia").value = cfg.a; $("ib").value = cfg.b;
  $("tipoP").value = cfg.tipo || "regular";
  if (cfg.n) { $("nNum").value = cfg.n; $("nSlider").value = Math.min(200, cfg.n); $("nEti").textContent = cfg.n; }
  if (cfg.r) { $("rTexto").value = cfg.r; $("rSlider").value = Fr.deTexto(cfg.r).aNumero(); }
  if (cfg.tag) $("tag").value = cfg.tag;
  ajustarCampos();
  irAPanel("explorador");
  dibujarExplorador();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function cargarEnDerivacion(cfg) {
  $("dfx").value = cfg.f; $("dia").value = cfg.a; $("dib").value = cfg.b;
  if (cfg.n) $("dn").value = cfg.n;
  irAPanel("derivacion");
  generarDerivacion();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
