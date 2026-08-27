/* ===================================================================== *
 *  Pruebas del nucleo aritmetico exacto.
 *
 *    node test/core.test.mjs            (prueba el index.html publicado)
 *    node test/core.test.mjs src/20-core.js
 *
 *  Estrategia: se extrae literalmente el bloque delimitado por
 *  NUCLEO-INICIO / NUCLEO-FIN y se contrastan las formas cerradas
 *  L(f,P_n), U(f,P_n) contra la enumeracion exacta subintervalo por
 *  subintervalo, y sus limites contra F(b) - F(a).
 * ===================================================================== */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const aqui = dirname(fileURLToPath(import.meta.url));
const ruta = resolve(aqui, "..", process.argv[2] || "index.html");
const texto = readFileSync(ruta, "utf8");
const m = /\/\*==NUCLEO-INICIO==\*\/([\s\S]*?)\/\*==NUCLEO-FIN==\*\//.exec(texto);
if (!m) { console.error("No se encontraron los marcadores del nucleo en " + ruta); process.exit(1); }

const C = new Function(m[1] + `
  return { Fr, Pol, Lau, faulhaber, sumaExacta, analisisExacto,
           sumasEnumeradas, nodosRacionales, raicesRacionales,
           tramosMonotonia, nAdmisible, raicesRealesEn, polDivMod, polGcd };`)();
const { Fr, Pol, faulhaber, sumaExacta, analisisExacto, sumasEnumeradas,
  nodosRacionales, raicesRealesEn, polDivMod } = C;

let ok = 0, mal = 0;
const fallos = [];
function comprobar(nombre, cond, extra) {
  if (cond) { ok++; }
  else { mal++; fallos.push(nombre + (extra ? "  ->  " + extra : "")); }
}
function igualFr(nombre, x, y) {
  comprobar(nombre, x.igual(y), x.texto() + " != " + y.texto());
}

/* ---------------------------------------------------------------- 1 */
console.log("1. Aritmetica racional");
igualFr("1/3 + 1/6 = 1/2", Fr.deTexto("1/3").suma(Fr.deTexto("1/6")), Fr.deTexto("1/2"));
igualFr("2.75 = 11/4", Fr.deTexto("2.75"), Fr.deTexto("11/4"));
igualFr("-0.5 = -1/2", Fr.deTexto("-0.5"), Fr.deTexto("-1/2"));
igualFr("(2/3)^3 = 8/27", Fr.deTexto("2/3").pot(3), Fr.deTexto("8/27"));
igualFr("(3/4)^-2 = 16/9", Fr.deTexto("3/4").pot(-2), Fr.deTexto("16/9"));
comprobar("orden 1/3 < 2/5", Fr.deTexto("1/3").menor(Fr.deTexto("2/5")));

/* ---------------------------------------------------------------- 2 */
console.log("2. Sumas notables (Faulhaber)");
for (let j = 0; j <= 6; j++) {
  const S = faulhaber(j);
  for (let n = 1; n <= 14; n++) {
    let bruto = Fr.de(0);
    for (let i = 1; i <= n; i++) bruto = bruto.suma(Fr.de(BigInt(i)).pot(j));
    igualFr(`S_${j}(${n})`, S.evalFr(Fr.de(BigInt(n))), bruto);
  }
}

/* ---------------------------------------------------------------- 3 */
console.log("3. sumaExacta con x^2 en [0,2]");
{
  const f = new Pol([0, 0, 1]);
  const der = sumaExacta(f, Fr.de(0), Fr.de(2), Fr.de(1), Fr.de(0), Fr.de(1));
  const izq = sumaExacta(f, Fr.de(0), Fr.de(2), Fr.de(0), Fr.de(0), Fr.de(1));
  /* U = 8/3 + 4/n + 4/(3n^2) ,  L = 8/3 - 4/n + 4/(3n^2) */
  igualFr("U(1)", der.evalEnN(1), Fr.de(8));
  igualFr("U(2)", der.evalEnN(2), Fr.deTexto("5"));
  igualFr("L(2)", izq.evalEnN(2), Fr.deTexto("1"));
  igualFr("lim U = 8/3", der.limite(), Fr.deTexto("8/3"));
  igualFr("lim L = 8/3", izq.limite(), Fr.deTexto("8/3"));
  igualFr("coef 1/n de U", der.coef(-1), Fr.de(4));
  igualFr("coef 1/n^2 de U", der.coef(-2), Fr.deTexto("4/3"));
}

/* ---------------------------------------------------------------- 4 */
console.log("4. Formas cerradas contra enumeracion exacta");
const casos = [
  { et: "3x en [0,1]", c: [0, 3], a: "0", b: "1", ex: true, tr: 1, N0: 1 },
  { et: "2x+1 en [0,3]", c: [1, 2], a: "0", b: "3", ex: true, tr: 1, N0: 1 },
  { et: "x^2 en [1,3]", c: [0, 0, 1], a: "1", b: "3", ex: true, tr: 1, N0: 1 },
  { et: "x^2+1 en [0,2]", c: [1, 0, 1], a: "0", b: "2", ex: true, tr: 1, N0: 1 },
  { et: "1-x en [0,2]", c: [1, -1], a: "0", b: "2", ex: true, tr: 1, N0: 1 },
  { et: "x^3 en [0,1]", c: [0, 0, 0, 1], a: "0", b: "1", ex: true, tr: 1, N0: 1 },
  { et: "x^2+2x+3 en [-1,2]", c: [3, 2, 1], a: "-1", b: "2", ex: true, tr: 1, N0: 1 },
  { et: "(3/2)x^3+x en [-1,0]", c: [0, 1, 0, "3/2"], a: "-1", b: "0", ex: true, tr: 1, N0: 1 },
  /* --- no monotonas --- */
  { et: "x^2-2x en [0,2]  (c=1)", c: [0, -2, 1], a: "0", b: "2", ex: true, tr: 2, N0: 2 },
  { et: "4x-x^2 en [0,3]  (c=2)", c: [0, 4, -1], a: "0", b: "3", ex: true, tr: 2, N0: 3 },
  { et: "x^3-3x en [0,2]  (c=1)", c: [0, -3, 0, 1], a: "0", b: "2", ex: true, tr: 2, N0: 2 },
  { et: "x^3-3x en [-2,2]  (c=-1,1)", c: [0, -3, 0, 1], a: "-2", b: "2", ex: true, tr: 3, N0: 4 },
  { et: "x^4-2x^2 en [-2,2]", c: [0, 0, -2, 0, 1], a: "-2", b: "2", ex: true, tr: 4, N0: 4 },
  { et: "(x-1/2)^2 en [0,2]  (c=1/2)", c: ["1/4", -1, 1], a: "0", b: "2", ex: true, tr: 2, N0: 4 },
  { et: "x^3-x en [-3/2,3/2] (c irracional)", c: [0, -1, 0, 1], a: "-3/2", b: "3/2", ex: false },
  { et: "x^3-3x^2+2x en [0,3] (c irracional)", c: [0, 2, -3, 1], a: "0", b: "3", ex: false }
];

for (const caso of casos) {
  const f = new Pol(caso.c.map(v => Fr.de(v)));
  const a = Fr.deTexto(caso.a), b = Fr.deTexto(caso.b);
  const A = analisisExacto(f, a, b);

  /* la clasificacion exacto / no exacto es la esperada */
  comprobar(caso.et + " : exacto = " + caso.ex, A.exacto === caso.ex, "resulto " + A.exacto);
  if (caso.ex) {
    comprobar(caso.et + " : numero de tramos", A.tramos.length === caso.tr, "tramos=" + A.tramos.length);
    comprobar(caso.et + " : n multiplo de " + caso.N0, Number(A.N0) === caso.N0, "N0=" + A.N0);
  }

  /* el limite de L y de U debe ser exactamente la integral */
  if (A.exacto) {
    igualFr(caso.et + " : lim L = integral", A.limL, A.integral);
    igualFr(caso.et + " : lim U = integral", A.limU, A.integral);
    igualFr(caso.et + " : lim Riemann medio = integral", A.Smed.limite(), A.integral);
    igualFr(caso.et + " : lim suma izquierda = integral", A.Sizq.limite(), A.integral);
  }

  /* U - L debe valer (b-a) V / n */
  if (A.exacto) {
    const esperado = A.H.mul(A.variacion);
    igualFr(caso.et + " : coef de 1/n en U-L", A.UmL.coef(-1), esperado);
    comprobar(caso.et + " : U-L solo tiene el termino 1/n",
      A.UmL.exps().every(e => e === -1 || A.UmL.coef(e).esCero()),
      A.UmL.exps().join(","));
  }

  /* contraste con la enumeracion exacta para varios n admisibles */
  if (A.exacto) {
    const N0 = Number(A.N0);
    for (const k of [1, 2, 3, 5, 8]) {
      const n = N0 * k;
      const nodos = nodosRacionales("regular", a, b, n, {});
      const E = sumasEnumeradas(f, nodos, A.criticos, "1/2");
      igualFr(`${caso.et} : L cerrada = L enumerada (n=${n})`, A.L.evalEnN(n), E.L);
      igualFr(`${caso.et} : U cerrada = U enumerada (n=${n})`, A.U.evalEnN(n), E.U);
      igualFr(`${caso.et} : R medio cerrada = enumerada (n=${n})`, A.Smed.evalEnN(n), E.R);
      comprobar(`${caso.et} : L <= I <= U (n=${n})`,
        !E.L.mayor(A.integral) && !E.U.menor(A.integral),
        `${E.L.texto()} , ${A.integral.texto()} , ${E.U.texto()}`);
    }
  } else {
    comprobar(caso.et + " : se marca como no exacto (raices irracionales)", true);
  }
}

/* ---------------------------------------------------------------- 4b */
console.log("4b. Division de polinomios y cadenas de Sturm");
{
  const A = new Pol([Fr.de(-6), Fr.de(11), Fr.de(-6), Fr.de(1)]);   /* (x-1)(x-2)(x-3) */
  const B = new Pol([Fr.de(-1), Fr.de(1)]);                          /* x-1 */
  const D = polDivMod(A, B);
  comprobar("division exacta: resto nulo", D.r.esCero());
  igualFr("cociente en x=0 vale 6", D.q.evalFr(Fr.de(0)), Fr.de(6));
  comprobar("(x-1)(x-2)(x-3) tiene 3 raices en (0,4)", raicesRealesEn(A, Fr.de(0), Fr.de(4)) === 3);
  comprobar("… y 1 en (0,3/2)", raicesRealesEn(A, Fr.de(0), Fr.deTexto("3/2")) === 1);
  comprobar("… y 2 en (1,3] contando el abierto",
    raicesRealesEn(A, Fr.de(1), Fr.de(3)) === 1, String(raicesRealesEn(A, Fr.de(1), Fr.de(3))));
  const Q = new Pol([Fr.de(-2), Fr.de(0), Fr.de(1)]);                /* x^2-2 */
  comprobar("x^2-2 tiene 1 raiz en (0,2)", raicesRealesEn(Q, Fr.de(0), Fr.de(2)) === 1);
  const T = new Pol([Fr.de(1), Fr.de(0), Fr.de(1)]);                 /* x^2+1 */
  comprobar("x^2+1 no tiene raices reales", raicesRealesEn(T, Fr.de(-9), Fr.de(9)) === 0);
  const Db = new Pol([Fr.de(1), Fr.de(-2), Fr.de(1)]);               /* (x-1)^2 */
  comprobar("(x-1)^2 tiene 1 raiz distinta en (0,2)", raicesRealesEn(Db, Fr.de(0), Fr.de(2)) === 1);
}

/* ---------------------------------------------------------------- 5 */
console.log("5. Hipotesis falsa m_i = f(x_{i-1})");
{
  const f = new Pol([0, -2, 1]);                 /* x^2 - 2x en [0,2], c = 1 */
  const A = analisisExacto(f, Fr.de(0), Fr.de(2));
  comprobar("x^2-2x no es monotona en [0,2]", !A.monotona, "tramos=" + A.tramos.length);
  comprobar("n admisible: multiplo de 2", Number(A.N0) === 2, "N0=" + A.N0);
  /* la suma con extremos izquierdos NO coincide con L, pero tiene el mismo limite */
  comprobar("S_izq != L", !A.Sizq.resta(A.L).esCero());
  igualFr("lim S_izq = integral", A.Sizq.limite(), A.integral);
  igualFr("integral de x^2-2x en [0,2] = -4/3", A.integral, Fr.deTexto("-4/3"));
  /* con n=2 :  L = -1*1 + (-1)*1 = -2 ; S_izq = f(0)*1 + f(1)*1 = -1 */
  igualFr("L(2) enumerada", A.L.evalEnN(2), Fr.de(-2));
  igualFr("S_izq(2)", A.Sizq.evalEnN(2), Fr.de(-1));
}

/* ---------------------------------------------------------------- 6 */
console.log("6. Particiones no regulares con nodos racionales");
{
  const f = new Pol([0, 0, 1]);                  /* x^2 en [0,1] */
  const a = Fr.de(0), b = Fr.de(1);
  for (const n of [1, 2, 5, 9]) {
    const xs = nodosRacionales("geo", a, b, n, { rTexto: "1/2", orient: "a" });
    comprobar(`geo r=1/2 n=${n}: x_0=a`, xs[0].igual(a));
    comprobar(`geo r=1/2 n=${n}: x_n=b`, xs[n].igual(b));
    let creciente = true;
    for (let i = 1; i <= n; i++) if (!xs[i].mayor(xs[i - 1])) creciente = false;
    comprobar(`geo r=1/2 n=${n}: estrictamente creciente`, creciente);
    const E = sumasEnumeradas(f, xs, [], "1/2");
    comprobar(`geo r=1/2 n=${n}: L <= 1/3 <= U`,
      !E.L.mayor(Fr.deTexto("1/3")) && !E.U.menor(Fr.deTexto("1/3")));
    /* la norma es el primer subintervalo y no baja de (1-r)=1/2 */
    comprobar(`geo r=1/2 n=${n}: norma >= 1/2`, !E.norma.menor(Fr.deTexto("1/2")),
      E.norma.texto());
  }
  /* familia potencia con p entero */
  const xs = nodosRacionales("pot", a, b, 4, { pEntero: 2, orient: "a" });
  igualFr("pot p=2 n=4: x_1 = 1/16", xs[1], Fr.deTexto("1/16"));
  igualFr("pot p=2 n=4: x_2 = 1/4", xs[2], Fr.deTexto("1/4"));
}

/* ---------------------------------------------------------------- */
console.log("");
console.log(`Pruebas superadas: ${ok}   fallidas: ${mal}`);
if (mal) { console.log("\nFallos:"); fallos.slice(0, 40).forEach(f => console.log("  - " + f)); process.exit(1); }
