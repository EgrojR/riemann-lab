/* Prueba de humo en el navegador: recorre las pestañas, ejerce los botones
   y recoge los errores de consola.  node test/browser.mjs               */
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aqui, "..");
const url = "file://" + resolve(raiz, "index.html");
const shots = process.env.SHOTS || resolve(raiz, "capturas");

const nav = await chromium.launch();
const pag = await nav.newPage({ viewport: { width: 1400, height: 1000 } });
const errores = [];
pag.on("console", m => { if (m.type() === "error") errores.push("consola: " + m.text()); });
pag.on("pageerror", e => errores.push("excepcion: " + e.message));

await pag.goto(url);
await pag.waitForTimeout(600);

async function capt(n) { await pag.screenshot({ path: `${shots}/${n}.png`, fullPage: false }); }

/* 1. explorador con la funcion no monotona por defecto */
await capt("01-explorador-no-monotona");
const tarjetas = await pag.$$eval("#resultados .v .n", e => e.map(x => x.textContent));
console.log("resultados iniciales:", tarjetas.join(" | "));

/* 2. funcion monotona */
await pag.fill("#fx", "x^2");
await pag.fill("#ia", "0");
await pag.fill("#ib", "2");
await pag.fill("#nNum", "8");
await pag.waitForTimeout(400);
await capt("02-explorador-monotona");

/* 3. particion geometrica */
await pag.selectOption("#tipoP", "geo");
await pag.waitForTimeout(400);
await capt("03-geometrica");

/* 4. convergencia */
await pag.click('nav.tabs button[data-p="convergencia"]');
await pag.click("#btnConv");
await pag.waitForTimeout(900);
await capt("04-convergencia");
const filasConv = await pag.$$eval("#tblConv tbody tr", e => e.length);

/* 5. derivacion exacta, caso no monotono */
await pag.click('nav.tabs button[data-p="derivacion"]');
await pag.fill("#dfx", "x^2-2*x");
await pag.fill("#dia", "0");
await pag.fill("#dib", "2");
await pag.click("#btnDeriv");
await pag.waitForTimeout(700);
await capt("05-derivacion-no-monotona");
const pasos = await pag.$$eval("#salidaDeriv .paso h3", e => e.map(x => x.textContent.trim()));
console.log("pasos generados:", pasos.length);

/* 6. derivacion, caso monotono con coeficientes fraccionarios */
await pag.fill("#dfx", "3/2*x^3+x");
await pag.fill("#dia", "-1");
await pag.fill("#dib", "0");
await pag.click("#btnDeriv");
await pag.waitForTimeout(500);
await capt("06-derivacion-monotona");

/* 7. derivacion con raices irracionales: debe detenerse con aviso */
await pag.fill("#dfx", "x^3-3*x^2+2*x");
await pag.fill("#dia", "0");
await pag.fill("#dib", "3");
await pag.click("#btnDeriv");
await pag.waitForTimeout(500);
const avisoIrr = await pag.$$eval("#salidaDeriv .aviso.err", e => e.length);
console.log("aviso de raices irracionales:", avisoIrr > 0 ? "sí" : "NO");

/* 8. banco y tabla maestra */
await pag.click('nav.tabs button[data-p="banco"]');
await pag.click("#btnMaestra");
await pag.waitForTimeout(900);
await capt("07-banco-tabla-maestra");
const filasMaestra = await pag.$$eval("#salidaMaestra tbody tr", e => e.length);
console.log("filas de la tabla maestra:", filasMaestra);

/* 9. cargar un problema del banco en la derivacion */
await pag.click('#salidaBanco button[data-der]');
await pag.waitForTimeout(700);

/* 10. exposicion */
await pag.click("#btnExpo");
await pag.waitForTimeout(500);
await capt("08-lamina-1");
for (let k = 0; k < 11; k++) { await pag.click("#slSig"); await pag.waitForTimeout(260); }
await capt("09-lamina-final");
await pag.click("#slAnt"); await pag.waitForTimeout(200);
await pag.click("#slSalir");

/* 11. tema oscuro */
await pag.click("#btnTema");
await pag.click('nav.tabs button[data-p="explorador"]');
await pag.waitForTimeout(500);
await capt("10-tema-oscuro");

/* 12. guia */
await pag.click('nav.tabs button[data-p="guia"]');
await pag.waitForTimeout(300);
await capt("11-guia");

await nav.close();

console.log("");
console.log("filas de convergencia:", filasConv);
if (errores.length) {
  console.log("ERRORES DETECTADOS (" + errores.length + "):");
  errores.slice(0, 20).forEach(e => console.log("  - " + e));
  process.exit(1);
}
console.log("Sin errores de consola.");
