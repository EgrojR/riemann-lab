/* ===================================================================== *
 *  PANELES: explorador, derivacion, convergencia, banco
 * ===================================================================== */

/* ---------------- estado global menor ---------------- */
let rndPts = [], rndTags = [], animId = null;
function nuevosAleatorios() {
  rndPts = []; rndTags = [];
  for (let i = 0; i < 5000; i++) { rndPts.push(Math.random()); rndTags.push(Math.random()); }
}
nuevosAleatorios();

const cacheMon = new Map();
function monotoniaDe(st) {
  const clave = st.fxs + "|" + $("ia").value + "|" + $("ib").value;
  if (cacheMon.has(clave)) return cacheMon.get(clave);
  let r;
  if (st.pol && st.aF) {
    const T = tramosMonotonia(st.pol, st.aF, st.bF);
    r = {
      exacto: true, valido: T.exacto,
      criticosFr: T.criticos, criticos: T.criticos.map(c => c.aNumero()),
      tramos: T.tramos.map(t => ({ a: t.a.aNumero(), b: t.b.aNumero(), dir: t.dir })),
      tramosFr: T.tramos,
      N0: nAdmisible(T.criticos, st.aF, st.bF)
    };
  } else {
    const T = tramosNumericos(st.f, st.a, st.b);
    r = { exacto: false, valido: false, criticosFr: [], criticos: T.criticos, tramos: T.tramos, tramosFr: [], N0: 1n };
  }
  if (cacheMon.size > 60) cacheMon.clear();
  cacheMon.set(clave, r);
  return r;
}

function thetaDeTag(tag) {
  if (tag === "izq") return Fr.CERO;
  if (tag === "der") return Fr.UNO;
  if (tag === "med") return Fr.MEDIO;
  return null;
}

/* ---------------- lectura de los controles ---------------- */
function leerEstado() {
  const tipo = $("tipoP").value;
  const fxs = $("fx").value;
  const f = compilar(fxs);
  let pol = null;
  try { pol = aPolinomio(fxs); } catch (e) { pol = null; }
  const a = evalNum($("ia").value), b = evalNum($("ib").value);
  if (!(b > a)) throw new Error("se requiere a < b");
  let aF = null, bF = null;
  try { aF = evalFr($("ia").value); bF = evalFr($("ib").value); } catch (e) { aF = bF = null; }
  let n = Math.max(1, Math.min(5000, parseInt($("nNum").value) || 1));
  const pv = parseFloat($("pSlider").value);
  const op = {
    r: parseFloat($("rSlider").value), rTexto: $("rTexto").value,
    p: pv, pEntero: Number.isInteger(pv) ? pv : null,
    orient: $("orient").value, rnd: rndPts, pts: [], puntosTexto: []
  };
  if (tipo === "mult" && !(a > 0)) throw new Error("la partición multiplicativa exige 0 < a < b");
  if (tipo === "geo") {
    try { const rr = Fr.deTexto(op.rTexto); if (!(rr.signo() > 0)) throw new Error("r debe ser positiva"); }
    catch (e) { throw new Error("razón r no válida: escriba 1/2, 2/3, 0.75…"); }
  }
  if (tipo === "manual") {
    const bruto = $("manual").value.split(/[,;\s]+/).filter(s => s.length);
    op.puntosTexto = bruto;
    const pts = bruto.map(evalNum).filter(v => v > a && v < b).sort((u, v) => u - v);
    const limpio = []; pts.forEach(v => { if (!limpio.length || v > limpio[limpio.length - 1]) limpio.push(v); });
    op.pts = limpio; n = limpio.length + 1;
  }
  return { f: f, pol: pol, a: a, b: b, aF: aF, bF: bF, n: n, tipo: tipo, op: op, tag: $("tag").value, fxs: fxs };
}

function ajustarCampos() {
  const t = $("tipoP").value;
  $("fldR").hidden = t !== "geo";
  $("fldP").hidden = t !== "pot";
  $("fldOr").hidden = !(t === "geo" || t === "pot");
  $("fldMan").hidden = t !== "manual";
  $("fldN").hidden = t === "manual";
  $("btnRand").hidden = t !== "rand";
}

/* ===================================================================== *
 *  EXPLORADOR
 * ===================================================================== */
function dibujarExplorador() {
  let st;
  try { st = leerEstado(); $("errFn").innerHTML = ""; }
  catch (e) { $("errFn").innerHTML = '<div class="aviso err">⚠ ' + esc(e.message) + "</div>"; return; }

  const mon = monotoniaDe(st);
  const xs = particion(st.tipo, st.a, st.b, st.n, st.op);
  const S = sumas(st.f, xs, st.tag, rndTags, "alta", mon.criticos);

  pintar($("lienzo"), {
    f: st.f, a: st.a, b: st.b, xs: xs, tag: st.tag, rndTags: rndTags,
    criticos: mon.criticos, tramos: mon.tramos,
    verU: $("verU").checked, verL: $("verL").checked, verR: $("verR").checked,
    verPts: $("verPts").checked, verRej: $("verRej").checked,
    verTramos: $("verTramos").checked, verCritico: $("verCritico").checked,
    titulo: "y = " + st.fxs, alto: 470
  });

  /* --- estado del modo exacto --- */
  let est = "";
  if (!st.pol) est = '<div class="aviso info" style="font-size:.83rem">Modo exacto no disponible: ' +
    'f(x) no es un polinomio de coeficientes racionales. Los valores mostrados son numéricos.</div>';
  else if (!st.aF) est = '<div class="aviso info" style="font-size:.83rem">Modo exacto no disponible: ' +
    'a o b no son racionales.</div>';
  else if (!mon.valido) est = '<div class="aviso" style="font-size:.83rem">f′ tiene ceros irracionales en (a,b): ' +
    'los tramos monótonos se detectan numéricamente y la derivación exacta no se aplica.</div>';
  else est = '<div class="aviso ok" style="font-size:.83rem"><b>Modo exacto activo.</b> ' +
    (mon.criticos.length ? 'Puntos críticos: ' + mon.criticosFr.map(frTxt).join(", ") +
      '. Para que sean nodos de la partición regular, n debe ser múltiplo de <b>' + mon.N0 + '</b>.'
      : 'f es monótona en todo el intervalo.') + '</div>';
  $("estadoExacto").innerHTML = est;

  /* --- valores exactos --- */
  let E = null, nodosFr = null;
  const tope = st.tipo === "regular" ? 2000 : 40;      /* las familias no regulares
        producen fracciones enormes muy deprisa: se limita el modo exacto */
  const exacto = $("verExacto").checked && st.pol && st.aF && st.tipo !== "rand" && st.n <= tope;
  if (exacto) {
    nodosFr = nodosRacionales(st.tipo, st.aF, st.bF, st.n, st.op);
    if (nodosFr) {
      const th = thetaDeTag(st.tag);
      E = sumasEnumeradas(st.pol, nodosFr, mon.criticosFr, th === null ? undefined : th);
      if (st.tag === "min") E.R = E.L;
      if (st.tag === "max") E.R = E.U;
      if (st.tag === "azar") E.R = null;
    }
  }

  /* --- integral de referencia --- */
  let I = NaN, Iexacta = null;
  if (st.pol && st.aF) { const F = st.pol.integral(); Iexacta = F.evalFr(st.bF).resta(F.evalFr(st.aF)); I = Iexacta.aNumero(); }
  else { try { I = simpsonAdapt(st.f, st.a, st.b, 1e-11); } catch (e) { } }

  const tarj = [
    ["L", "L(f,P) inferior", fmt(S.L), E ? frCorto(E.L) : ""],
    ["U", "U(f,P) superior", fmt(S.U), E ? frCorto(E.U) : ""],
    ["R", "R(f,P,t) de Riemann", fmt(S.R), E && E.R ? frCorto(E.R) : ""],
    ["", "U − L", fmt(S.U - S.L), E ? frCorto(E.U.resta(E.L)) : ""],
    ["", "‖P‖ norma", fmt(S.norma), E ? frCorto(E.norma) : ""],
    ["I", "∫ f", fmt(I), Iexacta ? frCorto(Iexacta) : "referencia numérica"],
    ["E", "|R − ∫ f|", fmt(Math.abs(S.R - I)), ""],
    ["X", "n subintervalos", String(S.n), mon.criticos.length ? "críticos: " + mon.criticos.length : "f monótona"]
  ];
  $("resultados").innerHTML = tarj.map(([c, k, v, x]) =>
    '<div class="v ' + c + '"><div class="k">' + k + '</div><div class="n">' + v + '</div>' +
    (x ? '<div class="x">' + x + '</div>' : '') + '</div>').join("");

  /* --- avisos de la familia --- */
  const av = [];
  if (st.tipo === "geo") {
    const lim = (st.b - st.a) * (1 - st.op.r);
    av.push('<div class="aviso"><b>Geométrica de razón fija.</b> ‖P‖ = (b−a)(1−r)/(1−rⁿ) → <b>' +
      fmt(lim, 6) + '</b> ≠ 0. Aumentar n no refina donde hace falta: el primer subintervalo conserva casi toda su anchura.</div>');
  }
  if (st.tipo === "mult") {
    const q = Math.pow(st.b / st.a, 1 / st.n);
    av.push('<div class="aviso ok"><b>Multiplicativa (Adams, §5.2, Ejemplo 3).</b> xᵢ = a(b/a)^(i/n), ' +
      '‖P‖ = b(1−(a/b)^(1/n)) = ' + fmt(st.b * (1 - Math.pow(st.a / st.b, 1 / st.n)), 6) + ' → 0. ' +
      'Con f(x)=1/x cada término de U vale q−1 = ' + fmt(q - 1, 6) + ' y U = n(q−1) → ln(b/a) = ' +
      fmt(Math.log(st.b / st.a), 6) + '.</div>');
  }
  if (E) {
    const dif = E.U.resta(E.L);
    if (dif.esCero() && st.n > 1)
      av.push('<div class="aviso ok">U − L = 0 exactamente: esta partición determina la integral sin error.</div>');
  }
  $("avisos").innerHTML = av.join("");

  /* --- caja exacta --- */
  if (E) {
    const dif = E.U.resta(E.L);
    $("cajaExacta").innerHTML =
      '<div class="card" style="margin-top:14px"><h2>Valores exactos con esta partición</h2>' +
      '<div class="formula exp">L(f,P) = ' + frHTMLc(E.L) + ' = ' + fmt(E.L.aNumero()) + '</div>' +
      '<div class="formula exp">U(f,P) = ' + frHTMLc(E.U) + ' = ' + fmt(E.U.aNumero()) + '</div>' +
      '<div class="formula exp">U − L = ' + frHTMLc(dif) + ' = ' + fmt(dif.aNumero()) + '</div>' +
      (Iexacta ? '<div class="formula exp">∫<sub>a</sub><sup>b</sup> f = ' + frHTML(Iexacta) +
        ' = ' + fmt(Iexacta.aNumero()) + '</div>' : '') +
      '<p style="font-size:.85rem;color:var(--txt2);margin:6px 0 0">Calculados con aritmética racional exacta: ' +
      'los mᵢ y Mᵢ se toman en los extremos y en los puntos críticos exactos de cada subintervalo.</p></div>';
  } else $("cajaExacta").innerHTML = "";

  /* --- caja de la hipotesis falsa --- */
  if ($("verFalsa").checked) {
    const hayInterior = S.filas.some(r => r.critico);
    let cuerpo =
      '<table style="font-family:inherit"><thead><tr><th style="text-align:left">Cantidad</th>' +
      '<th>Valor correcto</th><th>Con mᵢ = f(xᵢ₋₁), Mᵢ = f(xᵢ)</th><th>Diferencia</th></tr></thead><tbody>' +
      filaFalsa("L(f,P)", S.L, S.Sizq, E ? E.L : null, E ? sumaExtremosFr(st.pol, nodosFr, 0) : null) +
      filaFalsa("U(f,P)", S.U, S.Sder, E ? E.U : null, E ? sumaExtremosFr(st.pol, nodosFr, 1) : null) +
      '</tbody></table>';
    const nota = hayInterior
      ? '<div class="aviso err" style="margin-top:10px"><b>La hipótesis falla en esta partición.</b> ' +
      'Hay subintervalos que contienen un punto crítico: allí el mínimo o el máximo se alcanza en el ' +
      'interior y no en un extremo, de modo que Σf(xᵢ₋₁)Δxᵢ <b>no</b> es la suma inferior. ' +
      'Obsérvese que aun así las dos columnas tienen el mismo límite: el error no se ve al pasar al límite, ' +
      'se ve en que la columna falsa deja de encerrar a la integral.</div>'
      : '<div class="aviso ok" style="margin-top:10px">En esta partición ningún subintervalo contiene un ' +
      'punto crítico y f es monótona en cada uno, de modo que las dos columnas coinciden. Eso es una ' +
      '<em>consecuencia</em> de la monotonía, no la definición de mᵢ y Mᵢ.</div>';
    $("cajaFalsa").innerHTML = '<div class="card" style="margin-top:14px">' +
      '<h2>Contraste con la hipótesis m<sub>i</sub> = f(x<sub>i−1</sub>)</h2>' + cuerpo + nota + '</div>';
  } else $("cajaFalsa").innerHTML = "";

  /* --- tabla --- */
  tablaParticion(S, E, st);
}

function filaFalsa(nombre, correcto, falso, corrEx, falsoEx) {
  const d = falso - correcto;
  const ex = corrEx && falsoEx ? frTxt(falsoEx.resta(corrEx)) : "";
  return '<tr><td style="text-align:left">' + nombre + '</td><td>' + fmt(correcto) + '</td><td>' +
    fmt(falso) + '</td><td>' + fmt(d) + (ex ? " &nbsp;(" + ex + ")" : "") + '</td></tr>';
}

/* suma con etiquetas en un extremo fijo, exacta */
function sumaExtremosFr(pol, nodos, theta) {
  if (!pol || !nodos) return null;
  let s = Fr.CERO;
  for (let i = 1; i < nodos.length; i++) {
    const u = nodos[i - 1], v = nodos[i];
    const t = theta === 0 ? u : v;
    s = s.suma(pol.evalFr(t).mul(v.resta(u)));
  }
  return s;
}

function tablaParticion(S, E, st) {
  const usaEx = !!E;
  let html = '<thead><tr><th>i</th><th>x<sub>i−1</sub></th><th>x<sub>i</sub></th><th>Δx<sub>i</sub></th>' +
    '<th>m<sub>i</sub></th><th>M<sub>i</sub></th><th>t<sub>i</sub></th><th>f(t<sub>i</sub>)</th>' +
    '<th>dónde</th></tr></thead><tbody>';
  const filas = S.filas.slice(0, 60);
  filas.forEach((r, k) => {
    const e = usaEx && E.filas[k] ? E.filas[k] : null;
    const donde = r.critico ? "interior" : (Math.abs(r.xmin - r.u) < 1e-9 || Math.abs(r.xmin - r.v) < 1e-9 ? "extremos" : "interior");
    const c = e => e === null ? "" : e;
    html += '<tr class="' + (r.critico ? "crit" : "") + '"><td>' + r.i + '</td>' +
      '<td>' + (e ? frCorto(e.u, 18) : fmt(r.u, 5)) + '</td>' +
      '<td>' + (e ? frCorto(e.v, 18) : fmt(r.v, 5)) + '</td>' +
      '<td>' + (e ? frCorto(e.dx, 18) : fmt(r.dx, 5)) + '</td>' +
      '<td>' + (e ? frCorto(e.m, 18) : fmt(r.m, 5)) + '</td>' +
      '<td>' + (e ? frCorto(e.M, 18) : fmt(r.M, 5)) + '</td>' +
      '<td>' + (e && e.t ? frCorto(e.t, 18) : fmt(r.t, 5)) + '</td>' +
      '<td>' + (e && e.ft ? frCorto(e.ft, 18) : fmt(r.ft, 5)) + '</td>' +
      '<td>' + donde + '</td></tr>';
  });
  $("tblP").innerHTML = html + "</tbody>";
}

/* ===================================================================== *
 *  CONVERGENCIA
 * ===================================================================== */
function convergencia() {
  let st;
  try { st = leerEstado(); }
  catch (e) { $("avisoConv").innerHTML = '<div class="aviso err">⚠ ' + esc(e.message) + "</div>"; return; }
  if (st.tipo === "manual") {
    $("avisoConv").innerHTML = '<div class="aviso err">La partición escrita a mano es fija: ' +
      'elija otra familia para estudiar el refinamiento.</div>';
    return;
  }
  const mon = monotoniaDe(st);
  const nmax = parseInt($("nMax").value);
  let I = NaN, Iex = null;
  if (st.pol && st.aF) { const F = st.pol.integral(); Iex = F.evalFr(st.bF).resta(F.evalFr(st.aF)); I = Iex.aNumero(); }
  else { try { I = simpsonAdapt(st.f, st.a, st.b, 1e-11); } catch (e) { } }

  const quiereEx = $("convExacto").checked && st.pol && st.aF && st.tipo !== "rand";
  const datos = [];
  for (let n = 1; n <= nmax; n *= 2) {
    const xs = particion(st.tipo, st.a, st.b, n, st.op);
    const S = sumas(st.f, xs, st.tag, rndTags, n <= 512 ? "alta" : "baja", mon.criticos);
    let ex = null;
    if (quiereEx && n <= 2048) {
      const nodos = nodosRacionales(st.tipo, st.aF, st.bF, n, st.op);
      if (nodos) { const Ee = sumasEnumeradas(st.pol, nodos, mon.criticosFr); ex = Ee; }
    }
    datos.push({ n: n, L: S.L, U: S.U, R: S.R, d: S.U - S.L, nor: S.norma, err: Math.abs(S.R - I), ex: ex });
  }
  const conEx = datos.some(d => d.ex);
  let html = '<thead><tr><th>n</th><th>‖P‖</th><th>L(f,P)</th><th>U(f,P)</th><th>R(f,P,t)</th>' +
    '<th>U − L</th>' + (conEx ? '<th>U − L exacto</th>' : '') + '<th>|R − ∫f|</th></tr></thead><tbody>';
  datos.forEach(d => {
    html += "<tr><td>" + d.n + "</td><td>" + fmt(d.nor, 6) + "</td><td>" + fmt(d.L, 6) + "</td><td>" +
      fmt(d.U, 6) + "</td><td>" + fmt(d.R, 6) + "</td><td>" + fmt(d.d, 6) + "</td>" +
      (conEx ? "<td>" + (d.ex ? frCorto(d.ex.U.resta(d.ex.L), 20) : "—") + "</td>" : "") +
      "<td>" + fmt(d.err, 6) + "</td></tr>";
  });
  $("tblConv").innerHTML = html + "</tbody>";

  const ult = datos[datos.length - 1];
  let msg;
  if (ult.d < 1e-6) {
    msg = '<div class="aviso ok"><b>U − L → 0.</b> Con n = ' + ult.n + ' la diferencia vale ' + fmt(ult.d, 8) +
      '. Se cumple el criterio de integrabilidad y las sumas atrapan ∫f = ' + fmt(I, 8) + '.</div>';
  } else {
    msg = '<div class="aviso"><b>U − L no tiende a cero.</b> Con n = ' + ult.n + ' todavía vale ' + fmt(ult.d, 8) +
      ', mientras la norma se ha estancado en ' + fmt(ult.nor, 8) + '. Multiplicar el número de ' +
      'subintervalos no sirve si la norma no decrece: la definición no se puede aplicar a esta sucesión ' +
      'de particiones. Compárese con ∫f = ' + fmt(I, 8) + '.</div>';
  }
  $("avisoConv").innerHTML = msg;
  graficarConv(datos, I);
}

function graficarConv(datos, I) {
  const cv = $("lienzoConv");
  const { g, w, h } = prepararLienzo(cv, 340);
  g.fillStyle = cssVar("--bg"); g.fillRect(0, 0, w, h);
  const mL = 66, mR = 116, mT = 16, mB = 34, K = datos.length;
  const PX = k => mL + (K < 2 ? 0.5 : k / (K - 1)) * (w - mL - mR);
  let lo = Infinity, hi = -Infinity;
  datos.forEach(d => [d.L, d.U, d.R].forEach(v => { if (isFinite(v)) { if (v < lo) lo = v; if (v > hi) hi = v; } }));
  if (isFinite(I)) { if (I < lo) lo = I; if (I > hi) hi = I; }
  if (!isFinite(lo)) { lo = 0; hi = 1; }
  if (hi - lo < 1e-9) { hi += .5; lo -= .5; }
  const pad = (hi - lo) * .12; lo -= pad; hi += pad;
  const PY = v => h - mB - (v - lo) / (hi - lo) * (h - mT - mB);

  g.strokeStyle = cssVar("--linea"); g.setLineDash([2, 3]);
  for (let k = 0; k <= 5; k++) { const y = PY(lo + (hi - lo) * k / 5); g.beginPath(); g.moveTo(mL, y); g.lineTo(w - mR, y); g.stroke(); }
  g.setLineDash([]);
  g.strokeStyle = cssVar("--txt2");
  g.beginPath(); g.moveTo(mL, mT); g.lineTo(mL, h - mB); g.lineTo(w - mR, h - mB); g.stroke();
  g.fillStyle = cssVar("--txt2"); g.font = "11px ui-monospace,monospace"; g.textAlign = "right";
  for (let k = 0; k <= 5; k++) { const v = lo + (hi - lo) * k / 5; g.fillText(v.toFixed(3), mL - 6, PY(v) + 4); }
  g.textAlign = "center";
  datos.forEach((d, k) => { if (K <= 12 || k % 2 === 0) g.fillText(String(d.n), PX(k), h - mB + 15); });
  g.fillText("n", (mL + w - mR) / 2, h - 4);
  if (isFinite(I)) {
    g.strokeStyle = cssVar("--ocre"); g.lineWidth = 2; g.setLineDash([6, 4]);
    g.beginPath(); g.moveTo(mL, PY(I)); g.lineTo(w - mR, PY(I)); g.stroke(); g.setLineDash([]);
  }
  [["U", "--verde-osc", d => d.U], ["L", "--verde", d => d.L], ["R", "--azul", d => d.R]].forEach(([nom, col, sel]) => {
    g.strokeStyle = cssVar(col); g.lineWidth = 2.2; g.beginPath();
    let arr = true;
    datos.forEach((d, k) => { const v = sel(d); if (!isFinite(v)) { arr = true; return; } if (arr) { g.moveTo(PX(k), PY(v)); arr = false; } else g.lineTo(PX(k), PY(v)); });
    g.stroke();
    g.fillStyle = cssVar(col);
    datos.forEach((d, k) => { const v = sel(d); if (isFinite(v)) { g.beginPath(); g.arc(PX(k), PY(v), 3, 0, 7); g.fill(); } });
  });
  g.textAlign = "left"; g.font = "600 12px 'Segoe UI',system-ui,sans-serif";
  [["U(f,P)", "--verde-osc"], ["L(f,P)", "--verde"], ["R(f,P,t)", "--azul"], ["∫ f", "--ocre"]].forEach(([t, c], k) => {
    g.fillStyle = cssVar(c); g.fillRect(w - mR + 8, mT + 6 + k * 20, 12, 3);
    g.fillStyle = cssVar("--txt"); g.fillText(t, w - mR + 26, mT + 12 + k * 20);
  });
}

/* ===================================================================== *
 *  DERIVACION EXACTA PASO A PASO
 * ===================================================================== */
function paso(num, titulo, cuerpo, clase) {
  return '<div class="paso ' + (clase || "") + '"><h3><span class="num">' + num + '</span>' +
    titulo + '</h3>' + cuerpo + '</div>';
}
const F1 = c => '<div class="formula exp">' + c + '</div>';

function generarDerivacion() {
  let f, a, b, nC;
  const sal = $("salidaDeriv");
  try {
    f = aPolinomio($("dfx").value);
    a = evalFr($("dia").value); b = evalFr($("dib").value);
    if (!b.mayor(a)) throw new Error("se requiere a < b");
    nC = Math.max(1, Math.min(500, parseInt($("dn").value) || 6));
  } catch (e) {
    sal.innerHTML = '<div class="aviso err">⚠ ' + esc(e.message) +
      '<br>El modo exacto admite polinomios de coeficientes racionales (por ejemplo ' +
      '<span class="mat">x^2-2*x</span>, <span class="mat">(x-1/2)^2</span>, ' +
      '<span class="mat">3/2*x^3-x</span>) y extremos racionales.</div>';
    return;
  }

  const A = analisisExacto(f, a, b);
  const H = A.H, df = f.derivada();
  const N0 = Number(A.N0);
  const nUsar = (nC % N0 === 0) ? nC : N0 * Math.max(1, Math.round(nC / N0));
  const out = [];

  /* ---- 1. datos ---- */
  out.push(paso(1, "Datos y partición regular",
    F1("f(x) = " + polHTML(f) + " &nbsp;&nbsp;en&nbsp;&nbsp; " + intervaloHTML(a, b) +
      " ,&nbsp; b − a = " + frHTML(H)) +
    F1("Δx = <span class='fr'><span>b − a</span><span>n</span></span> = " +
      "<span class='fr'><span>" + frHTML(H) + "</span><span>n</span></span> ,&nbsp;&nbsp; " +
      "x<sub>i</sub> = a + i·Δx = " + frTxt(a) + " + i·<span class='fr'><span>" + frHTML(H) +
      "</span><span>n</span></span> ,&nbsp; i = 0, 1, …, n") +
    F1("‖P<sub>n</sub>‖ = Δx = <span class='fr'><span>" + frHTML(H) + "</span><span>n</span></span> → 0" +
      " &nbsp; cuando n → ∞") +
    "<p>La partición es regular, así que la norma tiende a cero de manera automática: " +
    "aquí <em>n → ∞</em> y <em>‖P‖ → 0</em> sí son la misma cosa. Es la única familia en la que " +
    "esa identificación es legítima.</p>"));

  /* ---- 2. monotonia ---- */
  let c2 = F1("f ′(x) = " + polHTML(df));
  if (!A.exacto) {
    c2 += '<div class="aviso err">f ′ tiene ceros irracionales en el interior del intervalo. ' +
      'La partición regular no puede hacerlos coincidir con sus nodos para ningún n, de modo que las ' +
      'formas cerradas de abajo <b>no</b> son válidas. Estudie este caso en el explorador, con ' +
      'valores numéricos, o cambie el intervalo para que los puntos críticos queden en los extremos.</div>';
    sal.innerHTML = out.join("") + paso(2, "Análisis de monotonía", c2, "alerta");
    return;
  }
  if (A.criticos.length === 0) {
    c2 += "<p>f ′ no se anula en el interior de " + intervaloHTML(a, b) + ", de modo que <b>f es monótona " +
      "en todo el intervalo</b> (" + (A.tramos[0].dir >= 0 ? "creciente" : "decreciente") + ").</p>";
  } else {
    c2 += "<p>Ceros de f ′ en el interior: " + A.criticos.map(c => "<b>" + frTxt(c) + "</b>").join(", ") +
      ". La función <b>no es monótona</b> en " + intervaloHTML(a, b) + "; sus tramos maximales de " +
      "monotonía son:</p><ul>";
    A.tramos.forEach(t => {
      c2 += "<li>en " + intervaloHTML(t.a, t.b) + " f es <b>" + (t.dir >= 0 ? "creciente" : "decreciente") +
        "</b> &nbsp;(f ′ " + (t.dir >= 0 ? "&gt;" : "&lt;") + " 0 allí), con f(" + frTxt(t.a) + ") = " +
        frTxt(f.evalFr(t.a)) + " y f(" + frTxt(t.b) + ") = " + frTxt(f.evalFr(t.b)) + "</li>";
    });
    c2 += "</ul>";
    c2 += '<div class="aviso"><b>Condición sobre n.</b> Para que cada punto crítico sea un nodo de la ' +
      'partición regular hace falta que <span class="mat">n·(c − a)/(b − a)</span> sea entero para todo c. ' +
      'Aquí eso ocurre exactamente cuando <b>n es múltiplo de ' + N0 + '</b>. ' +
      'Trabajar con esa subsucesión de particiones es legítimo porque f es continua y por tanto integrable: ' +
      'el límite a lo largo de <em>cualquier</em> sucesión de particiones con ‖P<sub>n</sub>‖ → 0 da el ' +
      'valor de la integral. Esa justificación hay que escribirla, no darla por supuesta.</div>';
  }
  out.push(paso(2, "Análisis de monotonía", c2, A.criticos.length ? "" : ""));

  /* ---- 3. m_i y M_i ---- */
  let c3 = "<p>Sobre cada subintervalo [x<sub>i−1</sub>, x<sub>i</sub>] contenido en un tramo de monotonía, " +
    "el mínimo y el máximo se alcanzan en los extremos, y se sabe en cuál:</p><ul>";
  A.detalle.forEach((d, k) => {
    const t = d.tramo;
    const i1 = d.rho1.igual(Fr.CERO) ? "1" : ind(d.rho1) + " + 1";
    const i2 = ind(d.rho2);
    c3 += "<li>Para i entre <b>" + i1 + "</b> y <b>" + i2 + "</b> el subintervalo cae dentro de " +
      intervaloHTML(t.a, t.b) + ", donde f " + (t.dir >= 0 ? "crece" : "decrece") + ": " +
      (t.dir >= 0
        ? "m<sub>i</sub> = f(x<sub>i−1</sub>) y M<sub>i</sub> = f(x<sub>i</sub>)"
        : "m<sub>i</sub> = f(x<sub>i</sub>) y M<sub>i</sub> = f(x<sub>i−1</sub>)") + "</li>";
  });
  c3 += "</ul>";
  if (A.criticos.length)
    c3 += '<div class="aviso err"><b>Aquí está el error frecuente.</b> Escribir ' +
      'm<sub>i</sub> = f(x<sub>i−1</sub>) para todo i solo es correcto si f crece en todo el intervalo. ' +
      'Con esta f la identificación cambia de tramo a tramo, y si n no es múltiplo de ' + N0 +
      ' hay además un subintervalo donde el mínimo (o el máximo) se alcanza <em>en el interior</em>, ' +
      'en el punto crítico.</div>';
  out.push(paso(3, "Identificación de m<sub>i</sub> y M<sub>i</sub>", c3));

  /* ---- 4. desarrollo en potencias de i ---- */
  const Fexp = expansionPolI(f, a, H, Fr.UNO);
  let filas = "";
  for (let j = 0; j < Fexp.length; j++) {
    if (Fexp[j].esCero()) continue;
    const Bj = Fexp[j].coef(-j);
    filas += "<tr><td>" + j + "</td><td>" + frTxt(Bj) + "</td><td>" +
      (j === 0 ? frTxt(Bj) : frTxt(Bj) + " · i" + (j > 1 ? "<sup>" + j + "</sup>" : "") + " / n" +
        (j > 1 ? "<sup>" + j + "</sup>" : "")) + "</td></tr>";
  }
  let c4 = "<p>Se sustituye x<sub>i</sub> = a + i(b−a)/n en f y se ordena en potencias de i. " +
    "Con el binomio de Newton,</p>" +
    F1("f(x<sub>i</sub>) = " + sumaHTML("j = 0", String(f.grado), "") +
      " B<sub>j</sub> <span class='fr'><span>i<sup>j</sup></span><span>n<sup>j</sup></span></span>" +
      " ,&nbsp;&nbsp; B<sub>j</sub> = " + sumaHTML("k ≥ j", String(f.grado), "") +
      " c<sub>k</sub> <span class='mat'>C(k,j)</span> a<sup>k−j</sup>(b−a)<sup>j</sup>") +
    '<div class="tabla-scroll" style="max-height:220px"><table><thead><tr><th>j</th><th>B<sub>j</sub></th>' +
    '<th>término</th></tr></thead><tbody>' + filas + '</tbody></table></div>' +
    "<p>Para las sumas con extremos izquierdos no hace falta un desarrollo nuevo: basta correr el índice:</p>" +
    F1(sumaHTML("i = 1", "n", "") + " f(x<sub>i−1</sub>) Δx = " + sumaHTML("i = 0", "n − 1", "") + " f(x<sub>i</sub>) Δx");
  out.push(paso(4, "Desarrollo de f(x<sub>i</sub>) en potencias de i", c4));

  /* ---- 5. sumas notables ---- */
  let c5 = "<p>Las sumas que aparecen son las notables, y en cada tramo se usan entre los índices " +
    "que le corresponden mediante " +
    "<span class='mat'>Σ<sub>i=p+1</sub><sup>q</sup> i<sup>j</sup> = S<sub>j</sub>(q) − S<sub>j</sub>(p)</span>:</p>";
  for (let j = 0; j <= f.grado; j++) {
    c5 += F1("S<sub>" + j + "</sub>(n) = " + sumaHTML("i = 1", "n", "") + " i" +
      (j === 0 ? "<sup>0</sup>" : (j === 1 ? "" : "<sup>" + j + "</sup>")) + " = " +
      lauRacionalHTML(Lau.dePol(faulhaber(j))));
  }
  out.push(paso(5, "Sumas notables", c5));

  /* ---- 6. formas cerradas ---- */
  let c6 = "";
  if (A.detalle.length > 1) {
    c6 += "<p>Cada tramo aporta su bloque de índices; se suman los aportes:</p>";
    A.detalle.forEach((d, k) => {
      c6 += "<p style='margin-top:.8em'><b>Tramo " + (k + 1) + "</b> — " + intervaloHTML(d.tramo.a, d.tramo.b) +
        ", f " + (d.tramo.dir >= 0 ? "creciente" : "decreciente") + ":</p>" +
        F1("aporte a L: " + lauHTML(d.L)) + F1("aporte a U: " + lauHTML(d.U));
    });
  }
  c6 += '<div class="dest exp">L(f, P<sub>n</sub>) = ' + lauHTML(A.L) + '</div>' +
    '<div class="dest exp">U(f, P<sub>n</sub>) = ' + lauHTML(A.U) + '</div>' +
    "<p>En forma de cociente de polinomios:</p>" +
    F1("L(f, P<sub>n</sub>) = " + lauRacionalHTML(A.L)) +
    F1("U(f, P<sub>n</sub>) = " + lauRacionalHTML(A.U)) +
    "<p>Con etiquetas fijas, las sumas de Riemann correspondientes son</p>" +
    F1("t<sub>i</sub> = x<sub>i−1</sub> (izquierdo): &nbsp; " + lauHTML(A.Sizq)) +
    F1("t<sub>i</sub> = x<sub>i</sub> (derecho): &nbsp; " + lauHTML(A.Sder)) +
    F1("t<sub>i</sub> punto medio: &nbsp; " + lauHTML(A.Smed));
  out.push(paso(6, "Formas cerradas en n", c6));

  /* ---- 7. U - L ---- */
  const coef1 = A.UmL.coef(-1);
  let c7 = '<div class="dest exp">U(f,P<sub>n</sub>) − L(f,P<sub>n</sub>) = ' + lauHTML(A.UmL) + '</div>';
  if (A.monotona) {
    const fb = f.evalFr(b), fa = f.evalFr(a);
    c7 += "<p>f es monótona, así que la diferencia telescopa:</p>" +
      F1("U − L = " + sumaHTML("i = 1", "n", "") + " (M<sub>i</sub> − m<sub>i</sub>)Δx = " +
        "Δx · " + sumaHTML("i = 1", "n", "") + " |f(x<sub>i</sub>) − f(x<sub>i−1</sub>)| = " +
        "<span class='fr'><span>(b − a)|f(b) − f(a)|</span><span>n</span></span>") +
      "<p>Con los valores de este problema: (b − a)|f(b) − f(a)| = " + frTxt(H) + " · |" + frTxt(fb) +
      " − " + frTxt(fa) + "| = " + frTxt(coef1) + ", lo que coincide con el coeficiente de 1/n de arriba. " +
      "Es el Ejercicio 17 de la sección 5.3 de Adams.</p>";
  } else {
    c7 += "<p>La fórmula (b−a)(f(b)−f(a))/n <b>no</b> se aplica: f no es monótona. Lo que telescopa es " +
      "cada tramo por separado, y el resultado correcto es</p>" +
      F1("U − L = <span class='fr'><span>(b − a) · V</span><span>n</span></span> ,&nbsp;&nbsp; V = " +
        A.tramos.map(t => "|f(" + frTxt(t.b) + ") − f(" + frTxt(t.a) + ")|").join(" + ") + " = " + frTxt(A.variacion)) +
      "<p>V es la <b>variación total</b> de f en el intervalo. Comprobación: (b−a)·V = " + frTxt(H) + " · " +
      frTxt(A.variacion) + " = " + frTxt(H.mul(A.variacion)) + ", que es el coeficiente de 1/n obtenido. " +
      "Para una f monótona la variación total es |f(b) − f(a)| y se recupera la fórmula de Adams.</p>";
  }
  c7 += "<p>En cualquier caso U − L es del orden de 1/n, luego tiende a cero: por el criterio de " +
    "integrabilidad f es integrable en " + intervaloHTML(a, b) + ".</p>";
  out.push(paso(7, "U − L y el criterio de integrabilidad", c7));

  /* ---- 8. limite ---- */
  const coinciden = A.limL && A.limU && A.limL.igual(A.integral) && A.limU.igual(A.integral);
  let c8 = F1("lim<sub>n→∞</sub> L(f, P<sub>n</sub>) = " + frHTML(A.limL) + " = " + fmt(A.limL.aNumero())) +
    F1("lim<sub>n→∞</sub> U(f, P<sub>n</sub>) = " + frHTML(A.limU) + " = " + fmt(A.limU.aNumero())) +
    "<p>Los dos límites coinciden, de modo que ese número común es la integral:</p>" +
    '<div class="dest exp">∫<sub>' + frTxt(a) + '</sub><sup>' + frTxt(b) + '</sup> ' + polHTML(f) +
    ' dx = ' + frHTML(A.integral) + ' = ' + fmt(A.integral.aNumero()) + '</div>' +
    "<p><b>Comprobación por el camino corto.</b> Una antiderivada es</p>" +
    F1("F(x) = " + polHTML(A.F)) +
    F1("F(" + frTxt(b) + ") − F(" + frTxt(a) + ") = " + frTxt(A.F.evalFr(b)) + " − " + frTxt(A.F.evalFr(a)) +
      " = " + frHTML(A.integral)) +
    (coinciden ? '<div class="aviso ok">Los dos caminos dan el mismo número exacto. ✓</div>'
      : '<div class="aviso err">Discrepancia entre el límite de sumas y F(b)−F(a): revise los datos.</div>');
  out.push(paso(8, "Paso al límite y verificación con el Teorema Fundamental", c8, "remate"));

  /* ---- 9. hipotesis falsa ---- */
  if (!A.monotona) {
    const dif = A.Sizq.resta(A.L);
    let fil = "";
    for (let k = 1; k <= 6; k++) {
      const n = N0 * k;
      const Lv = A.L.evalEnN(n), Sv = A.Sizq.evalEnN(n);
      const encierra = !Sv.mayor(A.integral);
      fil += "<tr><td>" + n + "</td><td>" + frTxt(Lv) + "</td><td>" + frTxt(Sv) + "</td><td>" +
        frTxt(Sv.resta(Lv)) + "</td><td>" + (encierra ? "sí" : "<b>no</b>") + "</td></tr>";
    }
    const c9 =
      "<p>Si se escribe m<sub>i</sub> = f(x<sub>i−1</sub>) sin comprobar la monotonía, lo que se obtiene " +
      "no es la suma inferior sino la suma de Riemann con etiquetas en el extremo izquierdo:</p>" +
      F1("L(f,P<sub>n</sub>) = " + lauHTML(A.L)) +
      F1("S<sub>izq</sub>(n) = " + lauHTML(A.Sizq)) +
      F1("S<sub>izq</sub> − L = " + lauHTML(dif)) +
      '<div class="tabla-scroll" style="max-height:260px"><table><thead><tr><th>n</th>' +
      '<th>L(f,P<sub>n</sub>) correcta</th><th>Σf(x<sub>i−1</sub>)Δx</th><th>diferencia</th>' +
      '<th>¿sigue siendo ≤ ∫f?</th></tr></thead><tbody>' + fil + '</tbody></table></div>' +
      '<div class="aviso err" style="margin-top:10px"><b>Lo que hay que ver.</b> Las dos columnas tienen ' +
      'el mismo límite ' + frTxt(A.integral) + ', porque Σf(x<sub>i−1</sub>)Δx sigue siendo una suma de ' +
      'Riemann legítima. El límite correcto <em>no</em> delata el error. Lo que sí lo delata es la ' +
      'desigualdad L ≤ ∫f ≤ U: la versión falsa deja de encerrar a la integral, y con ella se pierde el ' +
      'criterio U − L &lt; ε, que es justamente lo que se estaba usando para demostrar la ' +
      'integrabilidad.</div>';
    out.push(paso(9, "Contraste con la hipótesis m<sub>i</sub> = f(x<sub>i−1</sub>)", c9, "alerta"));
  }

  /* ---- 10. comprobacion numerica ---- */
  let fil = "";
  const fNum = x => f.evalNum(x);
  for (let k = 1; k <= 8; k++) {
    const n = N0 * k;
    const xs = particion("regular", a.aNumero(), b.aNumero(), n, {});
    const S = sumas(fNum, xs, "med", null, "alta", A.criticos.map(c => c.aNumero()));
    const Le = A.L.evalEnN(n), Ue = A.U.evalEnN(n);
    const casi = Math.abs(Le.aNumero() - S.L) < 1e-7 && Math.abs(Ue.aNumero() - S.U) < 1e-7;
    fil += "<tr" + (casi ? "" : ' class="crit"') + "><td>" + n + "</td><td>" + frTxt(Le) + "</td><td>" +
      fmt(Le.aNumero()) + "</td><td>" + fmt(S.L) + "</td><td>" + frTxt(Ue) + "</td><td>" +
      fmt(Ue.aNumero()) + "</td><td>" + fmt(S.U) + "</td><td>" + frTxt(Ue.resta(Le)) + "</td></tr>";
  }
  out.push(paso(10, "Comprobación: forma cerrada contra el motor numérico",
    '<p>La forma cerrada se evalúa en varios n múltiplos de ' + N0 + ' y se compara con el cálculo ' +
    'numérico independiente (muestreo con refinamiento por sección áurea). Las filas coincidentes ' +
    'no se sombrean.</p><div class="tabla-scroll"><table><thead><tr><th>n</th>' +
    '<th>L exacta</th><th>L decimal</th><th>L numérica</th>' +
    '<th>U exacta</th><th>U decimal</th><th>U numérica</th><th>U − L</th></tr></thead><tbody>' +
    fil + '</tbody></table></div>'));

  sal.innerHTML = out.join("");
}

/* rho*n escrito de forma legible: 1/2 -> n/2 ; 1 -> n ; 0 -> 0 */
function ind(rho) {
  if (rho.esCero()) return "0";
  if (rho.igual(Fr.UNO)) return "n";
  if (rho.n === 1n) return "n/" + rho.d;
  return rho.n + "n/" + rho.d;
}
