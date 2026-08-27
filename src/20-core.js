/* ===================================================================== *
 *  NUCLEO ARITMETICO EXACTO                                             *
 *  Fracciones sobre BigInt, polinomios racionales, sumas de Faulhaber,  *
 *  polinomios de Laurent en n y el motor de sumas exactas.              *
 *  Todo lo que hay entre los marcadores NUCLEO-INICIO / NUCLEO-FIN se   *
 *  extrae tal cual en test/core.test.mjs.                               *
 * ===================================================================== */
/*==NUCLEO-INICIO==*/
"use strict";

/* ---------------------------------------------------------------- *
 *  0. Utilidades sobre BigInt
 * ---------------------------------------------------------------- */
const B0 = 0n, B1 = 1n;
function bAbs(a) { return a < B0 ? -a : a; }
function bGcd(a, b) { a = bAbs(a); b = bAbs(b); while (b) { const t = a % b; a = b; b = t; } return a; }
function bLcm(a, b) { if (a === B0 || b === B0) return B0; return bAbs(a * b) / bGcd(a, b); }

/* ---------------------------------------------------------------- *
 *  1. Fr : numero racional exacto
 * ---------------------------------------------------------------- */
class Fr {
  constructor(n, d = B1) {
    n = BigInt(n); d = BigInt(d);
    if (d === B0) throw new Error("division por cero");
    if (d < B0) { n = -n; d = -d; }
    const g = bGcd(n, d) || B1;
    this.n = n / g; this.d = d / g;
  }
  static de(v) {
    if (v instanceof Fr) return v;
    if (typeof v === "bigint") return new Fr(v, B1);
    if (typeof v === "number") {
      if (Number.isInteger(v)) return new Fr(BigInt(v), B1);
      return Fr.deTexto(String(v));
    }
    return Fr.deTexto(String(v));
  }
  /* admite  "3"  "-7"  "2.75"  "-1/2"  "3/4" */
  static deTexto(s) {
    s = String(s).trim().replace(/\s+/g, "");
    if (/^[+-]?\d+$/.test(s)) return new Fr(BigInt(s), B1);
    let m = /^([+-]?)(\d*)\.(\d+)$/.exec(s);
    if (m) {
      const sig = m[1] === "-" ? -B1 : B1;
      const ent = m[2] === "" ? B0 : BigInt(m[2]);
      const pot = 10n ** BigInt(m[3].length);
      return new Fr(sig * (ent * pot + BigInt(m[3])), pot);
    }
    m = /^([+-]?\d+)\/([+-]?\d+)$/.exec(s);
    if (m) return new Fr(BigInt(m[1]), BigInt(m[2]));
    throw new Error("no es un numero racional: " + s);
  }
  esCero() { return this.n === B0; }
  esEntero() { return this.d === B1; }
  signo() { return this.n === B0 ? 0 : (this.n < B0 ? -1 : 1); }
  suma(o) { o = Fr.de(o); return new Fr(this.n * o.d + o.n * this.d, this.d * o.d); }
  resta(o) { o = Fr.de(o); return new Fr(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = Fr.de(o); return new Fr(this.n * o.n, this.d * o.d); }
  div(o) { o = Fr.de(o); if (o.n === B0) throw new Error("division por cero"); return new Fr(this.n * o.d, this.d * o.n); }
  neg() { return new Fr(-this.n, this.d); }
  inv() { return new Fr(this.d, this.n); }
  abs() { return new Fr(bAbs(this.n), this.d); }
  pot(k) {
    k = Number(k);
    if (k < 0) return this.inv().pot(-k);
    return new Fr(this.n ** BigInt(k), this.d ** BigInt(k));
  }
  cmp(o) { o = Fr.de(o); const l = this.n * o.d, r = o.n * this.d; return l < r ? -1 : (l > r ? 1 : 0); }
  igual(o) { return this.cmp(o) === 0; }
  menor(o) { return this.cmp(o) < 0; }
  mayor(o) { return this.cmp(o) > 0; }
  aNumero() { return Number(this.n) / Number(this.d); }
  texto() { return this.d === B1 ? String(this.n) : String(this.n) + "/" + String(this.d); }
  toString() { return this.texto(); }
}
Fr.CERO = new Fr(B0);
Fr.UNO = new Fr(B1);
Fr.MEDIO = new Fr(B1, 2n);

function frMin(a, b) { return a.menor(b) ? a : b; }
function frMax(a, b) { return a.mayor(b) ? a : b; }

/* ---------------------------------------------------------------- *
 *  2. Pol : polinomio de coeficientes racionales en una variable
 *      c[k] = coeficiente de X^k ; el arreglo va sin ceros al final
 * ---------------------------------------------------------------- */
class Pol {
  constructor(c) {
    const a = (c || []).map(Fr.de);
    while (a.length && a[a.length - 1].esCero()) a.pop();
    this.c = a;
  }
  static cero() { return new Pol([]); }
  static cte(v) { return new Pol([Fr.de(v)]); }
  static X() { return new Pol([Fr.CERO, Fr.UNO]); }
  /* alpha*X + beta */
  static lineal(alpha, beta) { return new Pol([Fr.de(beta), Fr.de(alpha)]); }
  get grado() { return this.c.length - 1; }          /* -1 para el polinomio nulo */
  esCero() { return this.c.length === 0; }
  coef(k) { return (k >= 0 && k < this.c.length) ? this.c[k] : Fr.CERO; }
  suma(o) {
    const m = Math.max(this.c.length, o.c.length), r = [];
    for (let k = 0; k < m; k++) r.push(this.coef(k).suma(o.coef(k)));
    return new Pol(r);
  }
  resta(o) {
    const m = Math.max(this.c.length, o.c.length), r = [];
    for (let k = 0; k < m; k++) r.push(this.coef(k).resta(o.coef(k)));
    return new Pol(r);
  }
  mul(o) {
    if (this.esCero() || o.esCero()) return Pol.cero();
    const r = new Array(this.c.length + o.c.length - 1).fill(Fr.CERO);
    for (let i = 0; i < this.c.length; i++)
      for (let j = 0; j < o.c.length; j++)
        r[i + j] = r[i + j].suma(this.c[i].mul(o.c[j]));
    return new Pol(r);
  }
  escala(fr) { fr = Fr.de(fr); return new Pol(this.c.map(x => x.mul(fr))); }
  neg() { return this.escala(new Fr(-B1)); }
  evalFr(x) {                                        /* Horner */
    x = Fr.de(x);
    let r = Fr.CERO;
    for (let k = this.c.length - 1; k >= 0; k--) r = r.mul(x).suma(this.c[k]);
    return r;
  }
  evalNum(x) {
    let r = 0;
    for (let k = this.c.length - 1; k >= 0; k--) r = r * x + this.c[k].aNumero();
    return r;
  }
  derivada() {
    const r = [];
    for (let k = 1; k < this.c.length; k++) r.push(this.c[k].mul(new Fr(BigInt(k))));
    return new Pol(r);
  }
  integral() {                                       /* constante de integracion 0 */
    const r = [Fr.CERO];
    for (let k = 0; k < this.c.length; k++) r.push(this.c[k].div(new Fr(BigInt(k + 1))));
    return new Pol(r);
  }
  /* p(alpha*X + beta) , de nuevo un polinomio en X */
  componerLineal(alpha, beta) {
    const L = Pol.lineal(alpha, beta);
    let r = Pol.cero();
    for (let k = this.c.length - 1; k >= 0; k--) r = r.mul(L).suma(Pol.cte(this.c[k]));
    return r;
  }
  /* denominador comun de los coeficientes */
  denComun() {
    let D = B1;
    for (const f of this.c) D = bLcm(D, f.d) || B1;
    return D === B0 ? B1 : D;
  }
}

/* ---------------------------------------------------------------- *
 *  3. Faulhaber :  S_j(X) = suma_{i=1..X} i^j   (polinomio en X)
 *     (j+1) S_j = (X+1)^{j+1} - 1 - sum_{m<j} C(j+1,m) S_m
 * ---------------------------------------------------------------- */
const _faul = [];
function binomio(n, k) {
  let r = B1;
  for (let i = 0; i < k; i++) r = r * BigInt(n - i) / BigInt(i + 1);
  return r;
}
function faulhaber(j) {
  if (_faul[j]) return _faul[j];
  const Xm1 = Pol.lineal(Fr.UNO, Fr.UNO);            /* X+1 */
  let pot = Pol.cte(Fr.UNO);
  for (let k = 0; k < j + 1; k++) pot = pot.mul(Xm1); /* (X+1)^{j+1} */
  let acc = pot.resta(Pol.cte(Fr.UNO));
  for (let m = 0; m < j; m++)
    acc = acc.resta(faulhaber(m).escala(new Fr(binomio(j + 1, m))));
  const S = acc.escala(new Fr(B1, BigInt(j + 1)));
  _faul[j] = S;
  return S;
}

/* ---------------------------------------------------------------- *
 *  4. Lau : polinomio de Laurent en n  (exponentes enteros, + y -)
 * ---------------------------------------------------------------- */
class Lau {
  constructor(map) { this.m = map || new Map(); this._limpiar(); }
  _limpiar() { for (const [e, v] of [...this.m]) if (v.esCero()) this.m.delete(e); }
  static cero() { return new Lau(); }
  static mono(e, fr) { const m = new Map(); m.set(e, Fr.de(fr)); return new Lau(m); }
  static dePol(p) {                                  /* polinomio en n -> Laurent */
    const m = new Map();
    for (let k = 0; k < p.c.length; k++) m.set(k, p.c[k]);
    return new Lau(m);
  }
  esCero() { return this.m.size === 0; }
  coef(e) { return this.m.get(e) || Fr.CERO; }
  exps() { return [...this.m.keys()].sort((a, b) => a - b); }
  expMin() { const e = this.exps(); return e.length ? e[0] : 0; }
  expMax() { const e = this.exps(); return e.length ? e[e.length - 1] : 0; }
  suma(o) {
    const m = new Map(this.m);
    for (const [e, v] of o.m) m.set(e, (m.get(e) || Fr.CERO).suma(v));
    return new Lau(m);
  }
  resta(o) { return this.suma(o.escala(new Fr(-B1))); }
  escala(fr) { fr = Fr.de(fr); const m = new Map(); for (const [e, v] of this.m) m.set(e, v.mul(fr)); return new Lau(m); }
  mul(o) {
    const m = new Map();
    for (const [e1, v1] of this.m)
      for (const [e2, v2] of o.m) {
        const e = e1 + e2;
        m.set(e, (m.get(e) || Fr.CERO).suma(v1.mul(v2)));
      }
    return new Lau(m);
  }
  porMono(e, fr) { return this.mul(Lau.mono(e, fr)); }
  /* true si solo hay potencias de 1/n (exponentes <= 0): entonces hay limite */
  acotadoEnInfinito() { return this.exps().every(e => e <= 0); }
  limite() {
    if (!this.acotadoEnInfinito()) return null;
    return this.coef(0);
  }
  evalEnN(nEntero) {                                 /* valor exacto para un n dado */
    const n = Fr.de(BigInt(nEntero));
    let r = Fr.CERO;
    for (const [e, v] of this.m) r = r.suma(v.mul(n.pot(e)));
    return r;
  }
  evalNum(n) {
    let r = 0;
    for (const [e, v] of this.m) r += v.aNumero() * Math.pow(n, e);
    return r;
  }
  /* forma (numerador polinomio en n) / (D * n^m) con coeficientes enteros */
  formaRacional() {
    const mn = Math.min(0, this.expMin());
    const desp = -mn;                                /* multiplicamos por n^desp */
    const arr = [];
    for (const [e, v] of this.m) {
      const k = e + desp;
      while (arr.length <= k) arr.push(Fr.CERO);
      arr[k] = arr[k].suma(v);
    }
    const P = new Pol(arr);
    const D = P.denComun();
    const ent = P.c.map(f => f.n * (D / f.d));
    /* simplificar el factor comun entre numerador y denominador */
    let g = B0;
    for (const v of ent) g = bGcd(g, v);
    g = bGcd(g, D) || B1;
    return { num: ent.map(v => v / g), den: D / g, desp: desp };
  }
}

/* ---------------------------------------------------------------- *
 *  5. PolI : polinomio en i cuyos coeficientes son Laurent en n
 * ---------------------------------------------------------------- */
function polIporLineal(F, A0, A1) {                  /* F(i) * (A0 + A1 i) */
  const r = new Array(F.length + 1).fill(null).map(() => Lau.cero());
  for (let k = 0; k < F.length; k++) {
    r[k] = r[k].suma(F[k].mul(A0));
    r[k + 1] = r[k + 1].suma(F[k].mul(A1));
  }
  return r;
}

/* ---------------------------------------------------------------- *
 *  6. Motor de sumas exactas
 *
 *  sumaExacta(f, a, H, theta, rho1, rho2)
 *      f      polinomio en x
 *      a      extremo izquierdo del intervalo global,  H = b - a
 *      theta  posicion de la etiqueta dentro del subintervalo:
 *             t_i = a + (i - 1 + theta) H/n   (0 izq, 1 der, 1/2 medio)
 *      rho1, rho2   el bloque de subintervalos i = rho1*n + 1, ..., rho2*n
 *
 *  devuelve  sum_i f(t_i) (H/n)  como polinomio de Laurent en n.
 * ---------------------------------------------------------------- */
/* desarrollo de f(t_i) en potencias de i : devuelve F con F[j] Laurent en n */
function expansionPolI(f, a, H, theta) {
  a = Fr.de(a); H = Fr.de(H); theta = Fr.de(theta);
  /* t_i = A0 + A1 i , con A0 = a + (theta-1)H/n  y  A1 = H/n */
  const A0 = Lau.mono(0, a).suma(Lau.mono(-1, theta.resta(Fr.UNO).mul(H)));
  const A1 = Lau.mono(-1, H);
  let F = [Lau.cero()];                              /* Horner sobre PolI */
  for (let k = f.c.length - 1; k >= 0; k--) {
    F = polIporLineal(F, A0, A1);
    F[0] = F[0].suma(Lau.mono(0, f.c[k]));
  }
  return F;
}

function sumaExacta(f, a, H, theta, rho1, rho2) {
  a = Fr.de(a); H = Fr.de(H); theta = Fr.de(theta);
  rho1 = Fr.de(rho1); rho2 = Fr.de(rho2);
  if (f.esCero()) return Lau.cero();

  const F = expansionPolI(f, a, H, theta);

  let total = Lau.cero();
  for (let j = 0; j < F.length; j++) {
    if (F[j].esCero()) continue;
    const S = faulhaber(j);                          /* S_j(X) */
    const sup = S.componerLineal(rho2, Fr.CERO);     /* S_j(rho2 n) */
    const inf = S.componerLineal(rho1, Fr.CERO);     /* S_j(rho1 n) */
    total = total.suma(F[j].mul(Lau.dePol(sup.resta(inf))));
  }
  return total.porMono(-1, H);                       /* factor Delta x = H/n */
}

/* ---------------------------------------------------------------- *
 *  7. Raices racionales de un polinomio (teorema de la raiz racional)
 * ---------------------------------------------------------------- */
function divisores(N) {
  N = bAbs(N);
  const r = [];
  if (N === B0) return r;
  for (let k = B1; k * k <= N; k++) {
    if (N % k === B0) { r.push(k); if (k * k !== N) r.push(N / k); }
  }
  return r.sort((x, y) => (x < y ? -1 : 1));
}
/* devuelve {raices:[Fr], completo:bool}  ---  completo=false si hubo que
   renunciar por coeficientes demasiado grandes */
function raicesRacionales(p) {
  if (p.esCero()) return { raices: [], completo: false, nulo: true };
  /* limpiar denominadores */
  const D = p.denComun();
  let ent = p.c.map(f => f.n * (D / f.d));
  /* factorizar potencias de x */
  let mult0 = 0;
  while (ent.length && ent[0] === B0) { ent.shift(); mult0++; }
  const raices = [];
  if (mult0 > 0) raices.push(Fr.CERO);
  if (ent.length <= 1) return { raices: raices, completo: true };
  const a0 = ent[0], an = ent[ent.length - 1];
  const LIM = 4000000n;
  if (bAbs(a0) > LIM || bAbs(an) > LIM) return { raices: raices, completo: false };
  const P = divisores(a0), Q = divisores(an);
  const vistos = new Set();
  const q = new Pol(ent.map(v => new Fr(v)));
  for (const pp of P) for (const qq of Q) for (const s of [B1, -B1]) {
    const r = new Fr(s * pp, qq);
    const cl = r.texto();
    if (vistos.has(cl)) continue;
    vistos.add(cl);
    if (q.evalFr(r).esCero()) raices.push(r);
  }
  raices.sort((x, y) => x.cmp(y));
  return { raices: raices, completo: true };
}

/* ---------------------------------------------------------------- *
 *  7bis. Division de polinomios, maximo comun divisor y cadenas de
 *        Sturm: permiten contar EXACTAMENTE cuantas raices reales
 *        distintas tiene f' en (a,b) y decidir asi, sin heuristicas,
 *        si las raices racionales halladas son todas.
 * ---------------------------------------------------------------- */
function polDivMod(A, B) {
  if (B.esCero()) throw new Error("division entre el polinomio nulo");
  let R = new Pol(A.c.slice());
  const q = new Array(Math.max(0, A.grado - B.grado + 1)).fill(Fr.CERO);
  const bl = B.c[B.c.length - 1];
  let guarda = 0;
  while (!R.esCero() && R.grado >= B.grado && guarda++ < 500) {
    const d = R.grado - B.grado;
    const co = R.c[R.c.length - 1].div(bl);
    q[d] = q[d].suma(co);
    R = R.resta(new Pol(new Array(d).fill(Fr.CERO).concat(B.c.map(x => x.mul(co)))));
  }
  return { q: new Pol(q), r: R };
}
function polGcd(A, B) {
  let x = A, y = B;
  let guarda = 0;
  while (!y.esCero() && guarda++ < 200) { const r = polDivMod(x, y).r; x = y; y = r; }
  if (x.esCero()) return x;
  return x.escala(x.c[x.c.length - 1].inv());
}
function cadenaSturm(p) {
  const dp = p.derivada();
  if (dp.esCero()) return [p];
  const g = polGcd(p, dp);
  const p0 = (g.esCero() || g.grado < 1) ? p : polDivMod(p, g).q;
  if (p0.grado < 1) return [p0];
  const cad = [p0, p0.derivada()];
  let guarda = 0;
  while (guarda++ < 200) {
    const k = cad.length;
    const r = polDivMod(cad[k - 2], cad[k - 1]).r;
    if (r.esCero()) break;
    cad.push(r.neg());
  }
  return cad;
}
function variacionesSturm(cad, x) {
  let v = 0, prev = 0;
  for (const p of cad) {
    const s = p.evalFr(x).signo();
    if (s === 0) continue;
    if (prev !== 0 && s !== prev) v++;
    prev = s;
  }
  return v;
}
/* numero de raices reales DISTINTAS de p en el intervalo abierto (a,b) */
function raicesRealesEn(p, a, b) {
  if (p.esCero()) return Infinity;
  const cad = cadenaSturm(p);
  if (cad.length < 2) return 0;
  const enB = p.evalFr(b).esCero() ? 1 : 0;
  return variacionesSturm(cad, a) - variacionesSturm(cad, b) - enB;
}

/* ---------------------------------------------------------------- *
 *  8. Analisis exacto completo sobre [a,b] con particion regular
 * ---------------------------------------------------------------- */
/* Tramos maximales de monotonia de f en [a,b], usando los ceros
   racionales de f'. Devuelve null si f' tiene ceros irracionales. */
function tramosMonotonia(f, a, b) {
  const df = f.derivada();
  let cortes = [];
  let exacto = true;
  if (!df.esCero()) {
    const R = raicesRacionales(df);
    exacto = R.completo;
    cortes = R.raices.filter(r => r.mayor(a) && r.menor(b));
    /* ¿son esas todas las raices reales de f' en (a,b)?  Sturm lo decide */
    if (exacto) {
      const total = raicesRealesEn(df, a, b);
      if (total !== cortes.length) exacto = false;
    }
  }
  cortes.sort((x, y) => x.cmp(y));
  const nodos = [a].concat(cortes, [b]);
  /* direccion en cada tramo: signo de f' en el punto medio */
  let tramos = [];
  for (let k = 0; k + 1 < nodos.length; k++) {
    const al = nodos[k], be = nodos[k + 1];
    const med = al.suma(be).div(Fr.de(2));
    let s = df.esCero() ? 0 : df.evalFr(med).signo();
    if (s === 0) {
      /* punto medio critico: se mira el valor en los extremos */
      s = f.evalFr(be).cmp(f.evalFr(al));
    }
    tramos.push({ a: al, b: be, dir: s >= 0 ? 1 : -1 });
  }
  /* fusionar tramos consecutivos con la misma direccion */
  const fus = [];
  for (const t of tramos) {
    const u = fus[fus.length - 1];
    if (u && u.dir === t.dir) u.b = t.b; else fus.push({ a: t.a, b: t.b, dir: t.dir });
  }
  return { tramos: fus, criticos: cortes, exacto: exacto };
}

/* cambios de signo de g en (a,b); los ceros exactos no interrumpen la
   deteccion: se recuerda el ultimo signo no nulo */
function cambiosDeSignoNum(g, a, b, N) {
  N = N || 4000;
  const r = [];
  let xUlt = a, sUlt = 0;
  const y0 = g(a);
  if (isFinite(y0) && y0 !== 0) sUlt = y0 < 0 ? -1 : 1;
  for (let k = 1; k <= N; k++) {
    const x = a + (b - a) * k / N, y = g(x);
    if (!isFinite(y) || y === 0) continue;
    const s = y < 0 ? -1 : 1;
    if (sUlt !== 0 && s !== sUlt) {
      let lo = xUlt, hi = x, slo = sUlt;
      for (let t = 0; t < 80; t++) {
        const m = (lo + hi) / 2, ym = g(m);
        const sm = ym === 0 ? 0 : (ym < 0 ? -1 : 1);
        if (sm === 0) { lo = hi = m; break; }
        if (sm !== slo) hi = m; else { lo = m; slo = sm; }
      }
      r.push((lo + hi) / 2);
    }
    sUlt = s; xUlt = x;
  }
  return r;
}

/* denominador de rho = (c-a)/(b-a) : n debe ser multiplo de el
   para que c sea un nodo de la particion regular */
function nAdmisible(criticos, a, b) {
  const H = b.resta(a);
  let L = B1;
  for (const c of criticos) {
    const rho = c.resta(a).div(H);
    L = bLcm(L, rho.d);
  }
  return L === B0 ? B1 : L;
}

/* Analisis completo: devuelve las formas cerradas exactas */
function analisisExacto(f, a, b) {
  a = Fr.de(a); b = Fr.de(b);
  const H = b.resta(a);
  const mon = tramosMonotonia(f, a, b);
  const N0 = nAdmisible(mon.criticos, a, b);

  let L = Lau.cero(), U = Lau.cero();
  const detalle = [];
  for (const t of mon.tramos) {
    const rho1 = t.a.resta(a).div(H), rho2 = t.b.resta(a).div(H);
    /* creciente: minimo en el extremo izquierdo (theta=0), maximo en el derecho */
    const thL = t.dir >= 0 ? Fr.CERO : Fr.UNO;
    const thU = t.dir >= 0 ? Fr.UNO : Fr.CERO;
    const sL = sumaExacta(f, a, H, thL, rho1, rho2);
    const sU = sumaExacta(f, a, H, thU, rho1, rho2);
    L = L.suma(sL); U = U.suma(sU);
    detalle.push({ tramo: t, rho1: rho1, rho2: rho2, L: sL, U: sU, thL: thL, thU: thU });
  }

  /* sumas de Riemann con etiquetas fijas sobre todo [a,b] */
  const Sizq = sumaExacta(f, a, H, Fr.CERO, Fr.CERO, Fr.UNO);
  const Sder = sumaExacta(f, a, H, Fr.UNO, Fr.CERO, Fr.UNO);
  const Smed = sumaExacta(f, a, H, Fr.MEDIO, Fr.CERO, Fr.UNO);

  const F = f.integral();
  const I = F.evalFr(b).resta(F.evalFr(a));

  /* variacion total: suma de |f(beta)-f(alpha)| sobre los tramos */
  let V = Fr.CERO;
  for (const t of mon.tramos) V = V.suma(f.evalFr(t.b).resta(f.evalFr(t.a)).abs());

  return {
    f: f, a: a, b: b, H: H,
    tramos: mon.tramos, criticos: mon.criticos, exacto: mon.exacto,
    monotona: mon.tramos.length === 1,
    N0: N0, detalle: detalle,
    L: L, U: U, UmL: U.resta(L),
    Sizq: Sizq, Sder: Sder, Smed: Smed,
    integral: I, F: F, variacion: V,
    limL: L.limite(), limU: U.limite()
  };
}

/* ---------------------------------------------------------------- *
 *  9. Sumas exactas por enumeracion (valen para cualquier particion
 *     de nodos racionales, alineada o no con los puntos criticos)
 * ---------------------------------------------------------------- */
function sumasEnumeradas(f, nodos, criticos, theta) {
  const n = nodos.length - 1;
  let L = Fr.CERO, U = Fr.CERO, R = Fr.CERO, norma = Fr.CERO;
  const filas = [];
  const th = theta === undefined ? null : Fr.de(theta);
  for (let i = 1; i <= n; i++) {
    const u = nodos[i - 1], v = nodos[i], dx = v.resta(u);
    if (dx.mayor(norma)) norma = dx;
    let mi = frMin(f.evalFr(u), f.evalFr(v));
    let Mi = frMax(f.evalFr(u), f.evalFr(v));
    let xmin = f.evalFr(u).menor(f.evalFr(v)) ? u : v;
    let xmax = f.evalFr(u).mayor(f.evalFr(v)) ? u : v;
    for (const c of criticos) {
      if (c.mayor(u) && c.menor(v)) {
        const fc = f.evalFr(c);
        if (fc.menor(mi)) { mi = fc; xmin = c; }
        if (fc.mayor(Mi)) { Mi = fc; xmax = c; }
      }
    }
    L = L.suma(mi.mul(dx)); U = U.suma(Mi.mul(dx));
    let t = null, ft = null;
    if (th) { t = u.suma(dx.mul(th)); ft = f.evalFr(t); R = R.suma(ft.mul(dx)); }
    filas.push({ i: i, u: u, v: v, dx: dx, m: mi, M: Mi, xmin: xmin, xmax: xmax, t: t, ft: ft });
  }
  return { L: L, U: U, R: R, norma: norma, n: n, filas: filas };
}

/* nodos exactos de las familias con aritmetica racional */
function nodosRacionales(tipo, a, b, n, op) {
  a = Fr.de(a); b = Fr.de(b);
  const H = b.resta(a);
  if (tipo === "regular") {
    const xs = [];
    for (let i = 0; i <= n; i++) xs.push(a.suma(H.mul(new Fr(BigInt(i), BigInt(n)))));
    return xs;
  }
  if (tipo === "geo") {
    let r;
    try { r = Fr.de(op.rTexto !== undefined ? op.rTexto : op.r); } catch (e) { return null; }
    if (r.igual(Fr.UNO)) return nodosRacionales("regular", a, b, n, op);
    const S = Fr.UNO.resta(r.pot(n)).div(Fr.UNO.resta(r));   /* 1+r+...+r^{n-1} */
    let anchos = [];
    for (let i = 0; i < n; i++) anchos.push(H.mul(r.pot(i)).div(S));
    if (op.orient === "b") anchos.reverse();
    const xs = [a]; let acc = a;
    for (let i = 0; i < n; i++) { acc = acc.suma(anchos[i]); xs.push(acc); }
    xs[n] = b;
    return xs;
  }
  if (tipo === "pot") {
    const p = op.pEntero;
    if (!Number.isInteger(p) || p < 1) return null;
    const xs = [];
    for (let i = 0; i <= n; i++) xs.push(a.suma(H.mul(new Fr(BigInt(i), BigInt(n)).pot(p))));
    if (op.orient === "b") {
      const y = xs.map(v => a.suma(b).resta(v)).reverse();
      y[0] = a; y[n] = b; return y;
    }
    return xs;
  }
  if (tipo === "manual") {
    try {
      const pts = op.puntosTexto.map(Fr.deTexto).filter(v => v.mayor(a) && v.menor(b));
      pts.sort((x, y) => x.cmp(y));
      const lim = [];
      pts.forEach(v => { if (!lim.length || v.mayor(lim[lim.length - 1])) lim.push(v); });
      return [a].concat(lim, [b]);
    } catch (e) { return null; }
  }
  return null;                                        /* multiplicativa: irracional */
}
/*==NUCLEO-FIN==*/
