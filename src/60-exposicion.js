/* ===================================================================== *
 *  MODO EXPOSICION  (12.° Seminario de Ensenanza y Aprendizaje del Calculo)
 * ===================================================================== */

function figura(cfg) {
  return { f: cfg.f, a: cfg.a, b: cfg.b, tipo: cfg.tipo || "regular", n: cfg.n || 8, tag: cfg.tag || "min", r: cfg.r, opciones: cfg };
}

const LAMINAS = [
  {
    t: "Sumas de Riemann: qué distingue <em>n → ∞</em> de <em>‖P‖ → 0</em>",
    sub: "Un taller con applet para el curso de Cálculo II",
    html:
      '<p><b>Jorge A. Rojas Gómez</b> · Escuela de Matemáticas, Universidad Industrial de Santander</p>' +
      '<p>Daniel Steven Morán Pizarro · Semillero MATHINNOVA, Universidad Nacional Abierta y a Distancia</p>' +
      '<p>Michael Alexander Rincón Villamizar · Grupo de Investigación en Matemáticas (GIM), UIS</p>' +
      '<p class="pie">12.° Seminario de Enseñanza y Aprendizaje del Cálculo · 18–20 de noviembre de 2026</p>'
  },
  {
    t: "El problema",
    sub: "El dibujo persuade; la definición exige otra cosa",
    html:
      "<ul>" +
      "<li>El estudiante ve rectángulos que llenan la región y concluye que la construcción funciona " +
      "<em>porque se ve bien</em>.</li>" +
      "<li>De ahí salen dos identificaciones falsas que sobreviven al curso entero:" +
      "<ul><li><b>(i)</b> tomar <span class='mat'>n → ∞</span> por <span class='mat'>‖P‖ → 0</span>;</li>" +
      "<li><b>(ii)</b> tomar <span class='mat'>m<sub>i</sub> = f(x<sub>i−1</sub>)</span> por definición, " +
      "cuando es una consecuencia de la monotonía.</li></ul></li>" +
      "<li>Las dos sobreviven porque <b>el límite sale bien de todos modos</b>: ninguna verificación " +
      "numérica las delata.</li>" +
      "</ul>"
  },
  {
    t: "Lo que dice la definición",
    html:
      '<div class="formula exp">P = {x₀, …, x<sub>n</sub>}, &nbsp; a = x₀ &lt; ⋯ &lt; x<sub>n</sub> = b, ' +
      '&nbsp; Δx<sub>i</sub> = x<sub>i</sub> − x<sub>i−1</sub>, &nbsp; ‖P‖ = máx Δx<sub>i</sub></div>' +
      '<div class="formula exp">L(f,P) = Σ m<sub>i</sub>Δx<sub>i</sub> &nbsp;≤&nbsp; ' +
      'S(f,t,P) = Σ f(t<sub>i</sub>)Δx<sub>i</sub> &nbsp;≤&nbsp; U(f,P) = Σ M<sub>i</sub>Δx<sub>i</sub></div>' +
      "<p>f es integrable si existe I tal que para todo ε &gt; 0 hay δ &gt; 0 con " +
      "<span class='mat'>‖P‖ &lt; δ ⟹ |I − S(f,t,P)| &lt; ε</span> <b>para todo</b> vector de etiquetas.</p>" +
      '<div class="formula exp">Criterio: f es integrable ⟺ para cada ε &gt; 0 existe P con U(f,P) − L(f,P) &lt; ε</div>' +
      "<p>Quien tiende a cero es la <b>norma</b>. El número de subintervalos no aparece en la definición.</p>"
  },
  {
    t: "Caso monótono: todo cuadra",
    sub: "f(x) = x² en [0,2], partición regular, n = 8",
    fig: figura({ f: "x^2", a: "0", b: "2", n: 8, tag: "min", tramos: true }),
    html:
      '<div class="formula exp">U(f,P<sub>n</sub>) − L(f,P<sub>n</sub>) = ' +
      '<span class="fr"><span>(b − a)(f(b) − f(a))</span><span>n</span></span> = ' +
      '<span class="fr"><span>8</span><span>n</span></span></div>' +
      "<p>La diferencia telescopa porque en cada subintervalo el mínimo está a la izquierda y el máximo " +
      "a la derecha. Aquí las dos identificaciones falsas <em>no</em> hacen daño, y por eso pasan " +
      "desapercibidas: los ejemplos de clase suelen ser todos monótonos.</p>"
  },
  {
    t: "Caso no monótono: la fórmula cambia",
    sub: "f(x) = x² − 2x en [0,2], punto crítico interior c = 1",
    fig: figura({ f: "x^2-2*x", a: "0", b: "2", n: 8, tag: "min", tramos: true, critico: true }),
    html:
      '<div class="formula exp">U − L = <span class="fr"><span>(b − a) · V</span><span>n</span></span>' +
      ' ,&nbsp;&nbsp; V = |f(1) − f(0)| + |f(2) − f(1)| = 1 + 1 = 2</div>' +
      "<p>V es la <b>variación total</b>. Para f monótona V = |f(b) − f(a)| y se recupera la fórmula " +
      "anterior; el enunciado general es el que hay que enseñar. Además, si n es impar el punto crítico " +
      "cae <em>dentro</em> de un subintervalo y allí el mínimo no está en ningún extremo.</p>"
  },
  {
    t: "La trampa: m<sub>i</sub> = f(x<sub>i−1</sub>)",
    sub: "x² − 2x en [0,2], con n par para que c = 1 sea nodo",
    html: () => {
      const A = analisisExacto(aPolinomio("x^2-2*x"), Fr.de(0), Fr.de(2));
      return '<div class="dosCol">' +
        '<div><div class="formula exp">L(f,P<sub>n</sub>) = ' + lauHTML(A.L) + '</div>' +
        '<div class="formula exp">Σ f(x<sub>i−1</sub>)Δx = ' + lauHTML(A.Sizq) + '</div>' +
        '<div class="formula exp">diferencia = ' + lauHTML(A.Sizq.resta(A.L)) + '</div></div>' +
        '<div><ul>' +
        "<li>Las dos expresiones tienen <b>el mismo límite</b>, " + frTxt(A.integral) + ".</li>" +
        "<li>La verificación numérica «da bien» y el error no se ve.</li>" +
        "<li>Lo que se pierde es la desigualdad <span class='mat'>L ≤ ∫f ≤ U</span>, " +
        "y con ella el criterio <span class='mat'>U − L &lt; ε</span> que se estaba usando para " +
        "demostrar la integrabilidad.</li>" +
        "</ul></div></div>" +
        "<p>El applet muestra las dos columnas lado a lado y marca en rojo el subintervalo donde el " +
        "mínimo se alcanza en el interior. Todas las fórmulas de esta lámina las calcula el propio " +
        "laboratorio con aritmética exacta al mostrarla.</p>";
    }
  },
  {
    t: "Una partición no regular que <b>no</b> sirve",
    sub: "Anchuras proporcionales a 1, r, r², r³, … con r = 1/2 fija",
    fig: figura({ f: "x^2", a: "0", b: "1", tipo: "geo", n: 12, r: "1/2", tag: "min" }),
    html:
      '<div class="formula exp">‖P<sub>n</sub>‖ = <span class="fr"><span>(b − a)(1 − r)</span>' +
      '<span>1 − r<sup>n</sup></span></span> ⟶ (b − a)(1 − r) ≠ 0</div>' +
      "<p>n → ∞ y sin embargo la partición no se refina: el primer subintervalo conserva la mitad del " +
      "intervalo. U − L se estanca y la definición no se puede aplicar, aunque el dibujo siga " +
      "pareciendo razonable.</p>"
  },
  {
    t: "Una partición no regular que <b>sí</b> sirve",
    sub: "Partición multiplicativa de Adams: x<sub>i</sub> = a(b/a)<sup>i/n</sup>, f(x) = 1/x",
    fig: figura({ f: "1/x", a: "1", b: "4", tipo: "mult", n: 10, tag: "max" }),
    html:
      '<div class="formula exp">q = (b/a)<sup>1/n</sup>, &nbsp; M<sub>i</sub>Δx<sub>i</sub> = q − 1 ' +
      'para todo i &nbsp;⟹&nbsp; U(f,P<sub>n</sub>) = n(q − 1) ⟶ ln(b/a)</div>' +
      '<div class="formula exp">‖P<sub>n</sub>‖ = b(1 − (a/b)<sup>1/n</sup>) ⟶ 0</div>' +
      "<p>También es no regular, también tiene n → ∞, y aquí sí funciona. La propiedad que la distingue " +
      "de la anterior no es la regularidad: es que la norma tiende a cero.</p>"
  },
  {
    t: "El contraste, en una línea",
    html:
      '<div class="formula exp">no regular + n → ∞ &nbsp;<b>no basta</b>&nbsp; · &nbsp; ' +
      'no regular + ‖P‖ → 0 &nbsp;<b>basta</b></div>' +
      "<ul>" +
      "<li>El taller construye las dos particiones y pide <em>demostrar</em>, no observar, qué le pasa " +
      "a U − L en cada una.</li>" +
      "<li>El applet sirve para conjeturar y para detectar errores de cuenta; la rúbrica premia la " +
      "demostración y no la captura de pantalla.</li>" +
      "<li>El estudiante que solo mira la pantalla llega a la respuesta correcta por la razón " +
      "equivocada, y eso es exactamente lo que se quiere hacer visible.</li>" +
      "</ul>"
  },
  {
    t: "Diseño de la actividad",
    html:
      "<ul>" +
      "<li><b>Individualización.</b> Función, intervalo, n, razón r y límite se derivan del código " +
      "estudiantil por una fórmula aritmética, implementada dos veces (LaTeX y JavaScript) para que la " +
      "tabla impresa y el applet no puedan discrepar.</li>" +
      "<li><b>Entrega en video</b> de 10 minutos: el estudiante explica su propio proceso; se evalúa el " +
      "razonamiento y no el resultado.</li>" +
      "<li><b>Uso declarado de IA.</b> Se admite para aclarar teoría y se exige declararlo; la rúbrica " +
      "distingue entender de recitar.</li>" +
      "<li><b>Applet autocontenido</b>, sin librerías ni conexión, con aritmética exacta: la forma " +
      "cerrada en n se calcula con racionales, no con decimales.</li>" +
      "</ul>"
  },
  {
    t: "Qué esperamos observar",
    html:
      "<ul>" +
      "<li>Si el estudiante distingue, <em>con palabras propias</em>, el papel de n del papel de ‖P‖.</li>" +
      "<li>Si justifica la identificación de m<sub>i</sub> y M<sub>i</sub> en vez de darla por hecha.</li>" +
      "<li>Si usa el applet como instrumento de contraste y no como fuente de la respuesta.</li>" +
      "<li>Marco de referencia: Gethner (2014) sobre lo que hace falta saber de verdad; Truc (2019) " +
      "sobre sumas de Riemann en contextos generalizados; y la discusión actual sobre el lugar de la " +
      "demostración cuando hay asistentes automáticos disponibles.</li>" +
      "</ul>"
  },
  {
    t: "Gracias",
    sub: "Preguntas y comentarios",
    html:
      "<p>Jorge A. Rojas Gómez — jarojasg@uis.edu.co</p>" +
      "<p>Escuela de Matemáticas, Universidad Industrial de Santander</p>" +
      '<p class="pie">El applet del taller y este laboratorio son páginas autocontenidas: funcionan sin ' +
      'conexión y su código fuente se publica junto con ellas.</p>'
  }
];

let lamActual = 0;

function pintarLamina() {
  const L = LAMINAS[lamActual];
  const cuerpo = $("lamCuerpo");
  cuerpo.innerHTML =
    "<h2>" + L.t + "</h2>" +
    (L.sub ? "<h3>" + L.sub + "</h3>" : "") +
    (L.fig ? '<div class="lienzo-wrap" style="margin-bottom:1em"><canvas id="lienzoLam" height="330"></canvas></div>' : "") +
    (typeof L.html === "function" ? L.html() : L.html);
  $("slPos").textContent = (lamActual + 1) + " / " + LAMINAS.length;
  $("slBarra").style.width = ((lamActual + 1) / LAMINAS.length * 100) + "%";
  if (L.fig) requestAnimationFrame(() => pintarFiguraLamina(L.fig));
}

function pintarFiguraLamina(cfg) {
  const cv = $("lienzoLam");
  if (!cv) return;
  try {
    const f = compilar(cfg.f);
    const a = evalNum(cfg.a), b = evalNum(cfg.b);
    const op = { r: cfg.r ? Fr.deTexto(cfg.r).aNumero() : 0.5, p: 2, orient: "a", rnd: rndPts, pts: [] };
    const xs = particion(cfg.tipo, a, b, cfg.n, op);
    let criticos = [], tramos = [];
    let pol = null; try { pol = aPolinomio(cfg.f); } catch (e) { }
    if (pol) {
      const T = tramosMonotonia(pol, Fr.deTexto(cfg.a), Fr.deTexto(cfg.b));
      criticos = T.criticos.map(c => c.aNumero());
      tramos = T.tramos.map(t => ({ a: t.a.aNumero(), b: t.b.aNumero(), dir: t.dir }));
    } else {
      const T = tramosNumericos(f, a, b); criticos = T.criticos; tramos = T.tramos;
    }
    pintar(cv, {
      f: f, a: a, b: b, xs: xs, tag: cfg.tag, rndTags: rndTags,
      criticos: criticos, tramos: tramos,
      verU: true, verL: true, verR: false, verPts: false, verRej: false,
      verTramos: !!cfg.opciones.tramos, verCritico: !!cfg.opciones.critico,
      titulo: "y = " + cfg.f, alto: 330, compacto: true
    });
  } catch (e) { /* la lamina se muestra sin figura */ }
}

function abrirExposicion() {
  $("slides").hidden = false;
  document.body.style.overflow = "hidden";
  lamActual = 0;
  pintarLamina();
}
function cerrarExposicion() {
  $("slides").hidden = true;
  document.body.style.overflow = "";
  if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
}
function moverLamina(d) {
  lamActual = Math.max(0, Math.min(LAMINAS.length - 1, lamActual + d));
  pintarLamina();
}
