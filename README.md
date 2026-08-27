# Laboratorio de sumas de Riemann e integral definida

Página autocontenida de uso personal para estudiar la integral definida **por
definición**: particiones, normas, sumas inferior y superior, criterio de
integrabilidad y paso al límite. Es la contraparte interna del applet que se
entrega a los estudiantes con el Taller 1 de Cálculo II: mismos conceptos y
mismas familias de particiones, pero con un **motor aritmético exacto**, la
**derivación paso a paso** que se escribiría en el tablero y un **modo
exposición** preparado para el 12.° Seminario de Enseñanza y Aprendizaje del
Cálculo (noviembre de 2026).

Abrir `index.html` en cualquier navegador. No hay instalación, ni servidor, ni
conexión a la red: todo el cálculo ocurre en la página.

---

## Los dos escenarios que este laboratorio separa

| | f monótona en [a,b] | f con puntos críticos interiores |
|---|---|---|
| m<sub>i</sub>, M<sub>i</sub> | siempre en los extremos del subintervalo | en el interior, en el subintervalo que contiene a c |
| U − L | (b−a)·\|f(b) − f(a)\| / n | (b−a)·V / n, con V la variación total |
| Forma cerrada con partición regular | válida para todo n | válida solo si n hace de cada c un nodo |
| Hipótesis m<sub>i</sub> = f(x<sub>i−1</sub>) | inofensiva | falsa, y con el límite correcto |

La última fila es el punto del taller y de la ponencia: escribir
m<sub>i</sub> = f(x<sub>i−1</sub>) sin comprobar la monotonía produce una suma
de Riemann legítima, con el **mismo límite**, de modo que ninguna verificación
numérica delata el error. Lo que se pierde es la desigualdad
L ≤ ∫f ≤ U y, con ella, el criterio U − L < ε que se estaba usando para
demostrar la integrabilidad.

---

## Pestañas

**Explorador.** f(x), intervalo, familia de particiones, n y etiqueta
t<sub>i</sub>. Dibuja las sumas, sombrea los tramos monótonos, marca en rojo los
subintervalos que contienen un punto crítico y muestra L, U, R, U−L, ‖P‖ y la
integral, con **valores exactos en fracciones** cuando f es polinómica. La caja
inferior contrasta lado a lado el valor correcto con el que resultaría de
suponer m<sub>i</sub> = f(x<sub>i−1</sub>).

**Derivación exacta.** Para polinomios de coeficientes racionales y extremos
racionales, genera diez pasos: partición y norma; análisis de monotonía con los
ceros de f′; identificación justificada de m<sub>i</sub> y M<sub>i</sub> tramo
por tramo; desarrollo de f(x<sub>i</sub>) en potencias de i; sumas notables;
formas cerradas L(f,P<sub>n</sub>) y U(f,P<sub>n</sub>); U−L y la variación
total; paso al límite con verificación contra F(b) − F(a); contraste con la
hipótesis falsa; y una tabla final que compara la forma cerrada con el motor
numérico independiente.

**Convergencia.** Repite el cálculo para n = 1, 2, 4, … con la configuración del
explorador y grafica L, U y R. Es donde se ve que con la familia geométrica de
razón fija U−L se estanca porque la norma no decrece.

**Banco de problemas.** Los cuatro bancos del Taller 1 sin pasar por el código
estudiantil, más problemas adicionales del laboratorio (monótonos, no
monótonos, y tres casos que deliberadamente no admiten tratamiento exacto).
Botón *Tabla maestra*: todas las soluciones exactas del Banco A en una sola
tabla. El progreso se guarda en memoria y se exporta a JSON.

**Guía teórica.** Definiciones, criterio, el papel de la monotonía, U−L en
general y las cinco familias de particiones.

**Exposición** (botón de la cabecera). Doce láminas a pantalla completa con
figuras vivas; las fórmulas de la lámina de la hipótesis falsa las calcula el
propio laboratorio al mostrarla. Navegación con ← →, Inicio/Fin, `F` para
pantalla completa y `Esc` para salir.

---

## Los dos motores

**Exacto.** Se activa cuando f es un polinomio de coeficientes racionales y a, b
son racionales. Aritmética de fracciones sobre `BigInt`; desarrollo de
f(x<sub>i</sub>) en potencias de i; sumas de Faulhaber
S<sub>j</sub>(n) = Σ i<sup>j</sup> calculadas por recurrencia; el resultado es
un polinomio de Laurent en n, cuyo término constante es el límite. Los puntos
críticos salen del teorema de la raíz racional, y una **cadena de Sturm** decide
si esas raíces racionales son todas las reales en (a,b): si f′ tiene ceros
irracionales, el laboratorio lo dice y se detiene en lugar de aproximar. Ningún
número de este motor proviene de un cálculo en punto flotante.

**Numérico.** Vale para cualquier f. Estima m<sub>i</sub> y M<sub>i</sub>
muestreando cada subintervalo con refinamiento por sección áurea, e integra por
cuadratura adaptativa de Simpson. Sirve para comparar y para detectar errores de
cuenta; **no es una demostración**.

---

## Estructura del repositorio

```
index.html            página completa, generada — no editar a mano
build.sh              la genera concatenando src/
src/10-cabecera.html  marcado y estilos
src/20-core.js        núcleo exacto (Fr, Pol, Lau, Faulhaber, Sturm)
src/30-motor.js       lectura de expresiones y motor numérico
src/40-render.js      matemáticas en HTML y dibujo en el lienzo
src/50-paneles.js     explorador, convergencia y derivación
src/55-banco.js       banco de problemas
src/60-exposicion.js  láminas
src/70-controles.js   guía teórica y enlace de controles
test/core.test.mjs    pruebas del núcleo exacto (sin dependencias)
test/browser.mjs      prueba de humo en el navegador (requiere playwright)
```

Para modificar algo se edita la pieza correspondiente de `src/` y se ejecuta
`./build.sh`.

## Pruebas

```sh
node test/core.test.mjs        # 558 comprobaciones, sin dependencias
npm i -D playwright && node test/browser.mjs   # recorrido completo de la interfaz
```

`core.test.mjs` extrae literalmente el bloque marcado
`NUCLEO-INICIO … NUCLEO-FIN` de `index.html` y contrasta las formas cerradas
contra la enumeración exacta subintervalo por subintervalo, para catorce
funciones (monótonas, no monótonas y con raíces irracionales), verificando
además que lím L = lím U = F(b) − F(a), que U − L = (b−a)V/n y que
L ≤ ∫f ≤ U en cada n.

## Publicación

El repositorio está pensado como privado. Si en algún momento se activa GitHub
Pages, `index.html` funciona tal cual desde la raíz. La página no envía ningún
dato a ninguna parte.

## Procedencia

Deriva del applet público del Taller 1 de Cálculo II (grupo C1, 2026-2),
Escuela de Matemáticas, Universidad Industrial de Santander. Teoría según el
capítulo 1 de las notas del curso y R. A. Adams, *Cálculo*, 6.ª ed., §§5.2–5.4.
Construido con asistencia de IA (Claude, Anthropic); la responsabilidad
matemática y pedagógica del material es del autor.
