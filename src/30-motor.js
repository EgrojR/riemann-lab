/* ===================================================================== *
 *  MOTOR NUMERICO Y LECTURA DE EXPRESIONES
 * ===================================================================== */

/* ---------------------------------------------------------------- *
 *  10. Analizador de expresiones -> funcion de JavaScript
 * ---------------------------------------------------------------- */
const FUNCS = {
  sin: Math.sin, sen: Math.sin, cos: Math.cos, tan: Math.tan, tg: Math.tan,
  cot: x => 1 / Math.tan(x), sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x),
  asin: Math.asin, arcsen: Math.asin, acos: Math.acos, arccos: Math.acos,
  atan: Math.atan, arctan: Math.atan,
  sinh: Math.sinh, senh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
  exp: Math.exp, ln: Math.log, log: Math.log, log10: Math.log10, log2: Math.log2,
  sqrt: Math.sqrt, abs: Math.abs, sign: Math.sign,
  floor: Math.floor, ceil: Math.ceil, round: Math.round
};
const CONSTS = { pi: Math.PI, PI: Math.PI, e: Math.E, E: Math.E };

function tokenizar(s) {
  const t = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) {
      let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++;
      t.push({ t: "num", v: s.slice(i, j), x: parseFloat(s.slice(i, j)) }); i = j; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i; while (j < s.length && /[A-Za-z0-9_]/.test(s[j])) j++;
      t.push({ t: "id", v: s.slice(i, j) }); i = j; continue;
    }
    if ("+-*/^(),".includes(c)) { t.push({ t: c }); i++; continue; }
    throw new Error("caracter no reconocido: «" + c + "»");
  }
  const out = [];
  for (let k = 0; k < t.length; k++) {
    out.push(t[k]);
    const a = t[k], b = t[k + 1];
    if (!b) break;
    const finVal = a.t === "num" || a.t === ")" || (a.t === "id" && !FUNCS[a.v]);
    const iniVal = b.t === "num" || b.t === "(" || b.t === "id";
    if (finVal && iniVal) out.push({ t: "*" });
  }
  return out;
}

function compilar(expr) {
  const tk = tokenizar(expr); let p = 0;
  const ver = () => tk[p], com = t => { if (tk[p] && tk[p].t === t) { p++; return true; } return false; };
  function suma() {
    let n = producto();
    for (; ;) {
      if (com("+")) { const d = producto(), a = n; n = x => a(x) + d(x); }
      else if (com("-")) { const d = producto(), a = n; n = x => a(x) - d(x); }
      else return n;
    }
  }
  function producto() {
    let n = unario();
    for (; ;) {
      if (com("*")) { const d = unario(), a = n; n = x => a(x) * d(x); }
      else if (com("/")) { const d = unario(), a = n; n = x => a(x) / d(x); }
      else return n;
    }
  }
  function unario() {
    if (com("-")) { const a = unario(); return x => -a(x); }
    if (com("+")) return unario();
    return potencia();
  }
  function potencia() {
    const base = primario();
    if (com("^")) { const ex = unario(); return x => Math.pow(base(x), ex(x)); }
    return base;
  }
  function primario() {
    const t = ver();
    if (!t) throw new Error("expresion incompleta");
    if (t.t === "num") { p++; const v = t.x; return () => v; }
    if (t.t === "(") { p++; const n = suma(); if (!com(")")) throw new Error("falta «)»"); return n; }
    if (t.t === "id") {
      p++;
      if (FUNCS[t.v]) {
        if (!com("(")) throw new Error("falta «(» tras " + t.v);
        const arg = suma();
        if (!com(")")) throw new Error("falta «)» tras " + t.v);
        const f = FUNCS[t.v]; return x => f(arg(x));
      }
      if (t.v in CONSTS) { const v = CONSTS[t.v]; return () => v; }
      if (t.v === "x" || t.v === "X") return x => x;
      throw new Error("simbolo desconocido: «" + t.v + "»");
    }
    throw new Error("no esperaba «" + t.t + "»");
  }
  const f = suma();
  if (p < tk.length) throw new Error("sobra texto al final de la expresion");
  if (typeof f(0.7321) !== "number") throw new Error("la expresion no produce un numero");
  return f;
}

function evalNum(s) {
  const f = compilar(String(s)); const v = f(0);
  if (!isFinite(v)) throw new Error("valor no finito");
  return v;
}

/* ---------------------------------------------------------------- *
 *  11. Lectura exacta: expresion -> Pol de coeficientes racionales
 *      (solo + - * / ^ con exponente entero >= 0, numeros y x)
 * ---------------------------------------------------------------- */
function aPolinomio(expr) {
  const tk = tokenizar(expr); let p = 0;
  const ver = () => tk[p], com = t => { if (tk[p] && tk[p].t === t) { p++; return true; } return false; };
  function suma() {
    let n = producto();
    for (; ;) {
      if (com("+")) n = n.suma(producto());
      else if (com("-")) n = n.resta(producto());
      else return n;
    }
  }
  function producto() {
    let n = unario();
    for (; ;) {
      if (com("*")) n = n.mul(unario());
      else if (com("/")) {
        const d = unario();
        if (d.grado > 0) throw new Error("solo se admite dividir entre constantes");
        if (d.esCero()) throw new Error("division entre cero");
        n = n.escala(d.coef(0).inv());
      }
      else return n;
    }
  }
  function unario() {
    if (com("-")) return unario().neg();
    if (com("+")) return unario();
    return potencia();
  }
  function potencia() {
    const base = primario();
    if (com("^")) {
      const ex = unario();
      if (ex.grado > 0) throw new Error("el exponente debe ser constante");
      const v = ex.coef(0);
      if (!v.esEntero() || v.signo() < 0) throw new Error("el exponente debe ser un entero no negativo");
      let r = Pol.cte(Fr.UNO);
      const k = Number(v.n);
      if (k > 40) throw new Error("exponente demasiado grande");
      for (let j = 0; j < k; j++) r = r.mul(base);
      return r;
    }
    return base;
  }
  function primario() {
    const t = ver();
    if (!t) throw new Error("expresion incompleta");
    if (t.t === "num") { p++; return Pol.cte(Fr.deTexto(t.v)); }
    if (t.t === "(") { p++; const n = suma(); if (!com(")")) throw new Error("falta «)»"); return n; }
    if (t.t === "id") {
      p++;
      if (t.v === "x" || t.v === "X") return Pol.X();
      throw new Error("«" + t.v + "» no es admisible en el modo exacto");
    }
    throw new Error("no esperaba «" + t.t + "»");
  }
  const P = suma();
  if (p < tk.length) throw new Error("sobra texto al final de la expresion");
  return P;
}

/* extremo del intervalo como racional exacto ("pi" y compania no valen) */
function evalFr(s) {
  const P = aPolinomio(String(s));
  if (P.grado > 0) throw new Error("el extremo del intervalo debe ser una constante");
  return P.coef(0);
}

/* ---------------------------------------------------------------- *
 *  12. Familias de particiones (version numerica)
 * ---------------------------------------------------------------- */
function particion(tipo, a, b, n, op) {
  const W = b - a; let xs;
  switch (tipo) {
    case "regular":
      xs = []; for (let i = 0; i <= n; i++) xs.push(a + W * i / n);
      break;
    case "geo": {
      const r = op.r; const w = [];
      if (Math.abs(r - 1) < 1e-12) { for (let i = 0; i < n; i++) w.push(W / n); }
      else {
        const S = (1 - Math.pow(r, n)) / (1 - r);
        for (let i = 0; i < n; i++) w.push(W * Math.pow(r, i) / S);
      }
      if (op.orient === "b") w.reverse();
      xs = [a]; let acc = a;
      for (let i = 0; i < n; i++) { acc += w[i]; xs.push(acc); }
      xs[n] = b;
      break;
    }
    case "mult": {
      const q = Math.pow(b / a, 1 / n);
      xs = []; for (let i = 0; i <= n; i++) xs.push(a * Math.pow(q, i));
      xs[0] = a; xs[n] = b;
      break;
    }
    case "pot": {
      const p = op.p;
      xs = []; for (let i = 0; i <= n; i++) xs.push(a + W * Math.pow(i / n, p));
      if (op.orient === "b") xs = xs.map(v => a + b - v).reverse();
      xs[0] = a; xs[n] = b;
      break;
    }
    case "rand": {
      const in_ = [];
      for (let i = 0; i < n - 1; i++) in_.push(a + W * op.rnd[i]);
      in_.sort((u, v) => u - v);
      xs = [a].concat(in_, [b]);
      break;
    }
    case "manual":
      xs = [a].concat(op.pts, [b]);
      break;
  }
  for (let i = 1; i < xs.length; i++) if (!(xs[i] > xs[i - 1])) xs[i] = xs[i - 1] + 1e-12;
  xs[xs.length - 1] = b;
  return xs;
}

/* ---------------------------------------------------------------- *
 *  13. Minimo y maximo de f en un subintervalo (numerico)
 * ---------------------------------------------------------------- */
const PHI = (Math.sqrt(5) - 1) / 2;
function extremoAurea(f, u, v, signo, iter) {
  let c = v - PHI * (v - u), d = u + PHI * (v - u);
  let fc = signo * f(c), fd = signo * f(d);
  let xc = c, xd = d;
  for (let k = 0; k < iter; k++) {
    if (fc < fd) { v = d; d = c; fd = fc; xd = xc; c = v - PHI * (v - u); fc = signo * f(c); xc = c; }
    else { u = c; c = d; fc = fd; xc = xd; d = u + PHI * (v - u); fd = signo * f(d); xd = d; }
  }
  return fc < fd ? { y: signo * fc, x: xc } : { y: signo * fd, x: xd };
}
function minMax(f, u, v, muestras, refinar, criticos) {
  let xmin = u, xmax = u, vmin = Infinity, vmax = -Infinity, jmin = 0, jmax = 0;
  const m = muestras;
  for (let j = 0; j <= m; j++) {
    const x = u + (v - u) * j / m, y = f(x);
    if (!isFinite(y)) continue;
    if (y < vmin) { vmin = y; xmin = x; jmin = j; }
    if (y > vmax) { vmax = y; xmax = x; jmax = j; }
  }
  /* los puntos criticos conocidos entran directamente en la comparacion */
  if (criticos) for (const c of criticos) {
    if (c > u && c < v) {
      const y = f(c);
      if (isFinite(y)) {
        if (y < vmin) { vmin = y; xmin = c; jmin = -1; }
        if (y > vmax) { vmax = y; xmax = c; jmax = -1; }
      }
    }
  }
  if (!isFinite(vmin)) return { min: NaN, max: NaN, xmin: u, xmax: u };
  if (refinar) {
    const h = (v - u) / m;
    if (jmin > 0 && jmin < m) {
      const w = extremoAurea(f, Math.max(u, xmin - h), Math.min(v, xmin + h), 1, 40);
      if (w.y < vmin) { vmin = w.y; xmin = w.x; }
    }
    if (jmax > 0 && jmax < m) {
      const w = extremoAurea(f, Math.max(u, xmax - h), Math.min(v, xmax + h), -1, 40);
      if (w.y > vmax) { vmax = w.y; xmax = w.x; }
    }
  }
  return { min: vmin, max: vmax, xmin: xmin, xmax: xmax };
}

function etiquetaDe(tag, u, v, mm, azar) {
  switch (tag) {
    case "izq": return u;
    case "der": return v;
    case "med": return (u + v) / 2;
    case "min": return mm.xmin;
    case "max": return mm.xmax;
    default: return u + (v - u) * (azar === undefined ? 0.5 : azar);
  }
}

function sumas(f, xs, tag, rndTags, calidad, criticos) {
  const n = xs.length - 1;
  const muestras = calidad === "alta" ? 65 : 17;
  const refinar = calidad === "alta" && n <= 400;
  let L = 0, U = 0, R = 0, Sizq = 0, Sder = 0, norma = 0;
  const filas = [];
  for (let i = 1; i <= n; i++) {
    const u = xs[i - 1], v = xs[i], dx = v - u;
    if (dx > norma) norma = dx;
    const mm = minMax(f, u, v, muestras, refinar, criticos);
    L += mm.min * dx; U += mm.max * dx;
    const fu = f(u), fv = f(v);
    if (isFinite(fu)) Sizq += fu * dx;
    if (isFinite(fv)) Sder += fv * dx;
    const t = etiquetaDe(tag, u, v, mm, rndTags ? rndTags[i - 1] : 0.5);
    let ft = f(t); if (!isFinite(ft)) ft = 0;
    R += ft * dx;
    const tieneCritico = criticos ? criticos.some(c => c > u && c < v) : false;
    if (filas.length < 200)
      filas.push({ i: i, u: u, v: v, dx: dx, m: mm.min, M: mm.max, xmin: mm.xmin, xmax: mm.xmax, t: t, ft: ft, critico: tieneCritico });
  }
  return { L: L, U: U, R: R, Sizq: Sizq, Sder: Sder, norma: norma, n: n, filas: filas };
}

/* ---------------------------------------------------------------- *
 *  14. Integral de referencia: Simpson adaptativo
 * ---------------------------------------------------------------- */
function simpsonAdapt(f, a, b, tol) {
  function seg(u, v) {
    const c = (u + v) / 2, fu = f(u), fc = f(c), fv = f(v);
    return { u: u, v: v, c: c, fu: fu, fc: fc, fv: fv, S: (v - u) / 6 * (fu + 4 * fc + fv) };
  }
  function rec(s, tol, prof) {
    const iz = seg(s.u, s.c), de = seg(s.c, s.v);
    const S2 = iz.S + de.S;
    if (prof > 50 || Math.abs(S2 - s.S) <= 15 * tol) return S2 + (S2 - s.S) / 15;
    return rec(iz, tol / 2, prof + 1) + rec(de, tol / 2, prof + 1);
  }
  const eps = (b - a) * 1e-10;
  let A = a, B = b;
  if (!isFinite(f(a))) A = a + eps;
  if (!isFinite(f(b))) B = b - eps;
  const v = rec(seg(A, B), tol, 0);
  return isFinite(v) ? v : NaN;
}

/* ---------------------------------------------------------------- *
 *  15. Monotonia numerica (para funciones no polinomicas)
 * ---------------------------------------------------------------- */
function derivadaNum(f, x, h) {
  h = h || 1e-6;
  return (f(x + h) - f(x - h)) / (2 * h);
}
function tramosNumericos(f, a, b) {
  const h = Math.max((b - a) * 1e-7, 1e-9);
  const g = x => derivadaNum(f, Math.min(Math.max(x, a + h), b - h), h);
  const cortes = cambiosDeSignoNum(g, a + 4 * h, b - 4 * h, 2000);
  const nodos = [a].concat(cortes, [b]);
  const tramos = [];
  for (let k = 0; k + 1 < nodos.length; k++) {
    const al = nodos[k], be = nodos[k + 1];
    const y1 = f(al + (be - al) * 0.02), y2 = f(be - (be - al) * 0.02);
    tramos.push({ a: al, b: be, dir: y2 >= y1 ? 1 : -1 });
  }
  const fus = [];
  for (const t of tramos) {
    const u = fus[fus.length - 1];
    if (u && u.dir === t.dir) u.b = t.b; else fus.push({ a: t.a, b: t.b, dir: t.dir });
  }
  return { tramos: fus, criticos: cortes };
}
