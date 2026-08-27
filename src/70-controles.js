/* ===================================================================== *
 *  GUIA TEORICA
 * ===================================================================== */
const GUIA = `
<h2>1. Partición, norma y sumas</h2>
<p>Sea <span class="mat">f : [a,b] → ℝ</span> acotada. Una <b>partición</b> de
<span class="mat">[a,b]</span> es un conjunto finito <span class="mat">P = {x₀, …, xₙ}</span>
con <span class="mat">a = x₀ &lt; x₁ &lt; ⋯ &lt; xₙ = b</span>, y
<span class="mat">Δxᵢ = xᵢ − xᵢ₋₁</span>.</p>
<div class="formula exp">‖P‖ = máx { Δx₁, …, Δxₙ } &nbsp;&nbsp;(norma de la partición)</div>
<div class="formula exp">L(f,P) = Σ mᵢΔxᵢ &nbsp;≤&nbsp; S(f,t,P) = Σ f(tᵢ)Δxᵢ &nbsp;≤&nbsp; U(f,P) = Σ MᵢΔxᵢ</div>
<p>con <span class="mat">mᵢ = ínf f</span> y <span class="mat">Mᵢ = sup f</span> en
<span class="mat">[xᵢ₋₁, xᵢ]</span>, y etiquetas <span class="mat">tᵢ ∈ [xᵢ₋₁, xᵢ]</span>.</p>

<h2>2. La integral definida</h2>
<p><span class="badge">Definición</span> f es <b>Riemann-integrable</b> en [a,b] si existe
I ∈ ℝ tal que para todo ε &gt; 0 existe δ &gt; 0 con: si ‖P‖ &lt; δ entonces
|I − S(f,t,P)| &lt; ε <em>para todo</em> vector de etiquetas t.</p>
<p><span class="badge">Criterio</span> f acotada es integrable ⟺ para cada ε &gt; 0 existe P con
U(f,P) − L(f,P) &lt; ε. Además L(f,P) ≤ ∫ₐᵇ f ≤ U(f,P) para <em>toda</em> partición P.</p>
<p>Quien tiende a cero es la norma, no el número de subintervalos. Se puede tener n → ∞ con
‖P‖ constante: es exactamente lo que hace la familia geométrica de razón fija.</p>

<h2>3. m<sub>i</sub>, M<sub>i</sub> y la monotonía</h2>
<p>La igualdad <span class="mat">mᵢ = f(xᵢ₋₁)</span> <b>no es una definición</b>: es lo que ocurre
cuando f es creciente en ese subintervalo. Las tres situaciones posibles son:</p>
<ul>
<li>f creciente en <span class="mat">[xᵢ₋₁, xᵢ]</span>: <span class="mat">mᵢ = f(xᵢ₋₁)</span>,
  <span class="mat">Mᵢ = f(xᵢ)</span>.</li>
<li>f decreciente: al revés.</li>
<li>el subintervalo contiene un punto crítico c: uno de los dos extremos de f se alcanza en el
  <b>interior</b>, y hay que evaluar f(c).</li>
</ul>
<p>Si f tiene puntos críticos interiores y se quiere una fórmula cerrada en n con partición
regular, hay que restringirse a los n para los cuales cada c es un nodo, es decir, aquellos n
tales que <span class="mat">n(c − a)/(b − a) ∈ ℤ</span>. Trabajar con esa subsucesión es legítimo
porque f continua ya es integrable: el límite a lo largo de cualquier sucesión de particiones con
‖Pₙ‖ → 0 da el mismo número. Esa justificación hay que escribirla.</p>

<h2>4. U − L en general</h2>
<div class="formula exp">U(f,Pₙ) − L(f,Pₙ) = <span class="fr"><span>(b − a) · V</span><span>n</span></span>
&nbsp;&nbsp; con V = variación total de f en [a,b]</div>
<p>Para f monótona, V = |f(b) − f(a)| y se recupera la fórmula
<span class="mat">(b−a)(f(b)−f(a))/n</span> del Ejercicio 17 de la sección 5.3 de Adams. Para f
con puntos críticos, V es la suma de los saltos |f(β) − f(α)| sobre los tramos monótonos: dos
sumandos para x² − 2x en [0,2], cuatro para x⁴ − 2x² en [−2,2].</p>

<h2>5. Las familias de particiones</h2>
<ul>
<li><b>Regular.</b> <span class="mat">xᵢ = a + i(b−a)/n</span>, <span class="mat">‖P‖ = (b−a)/n → 0</span>.
  Es la única en la que «n → ∞» y «‖P‖ → 0» son lo mismo.</li>
<li><b>Geométrica de razón r fija.</b> Anchuras proporcionales a 1, r, r², …;
  <span class="mat">‖P‖ = (b−a)(1−r)/(1−rⁿ) → (b−a)(1−r) ≠ 0</span>. No sirve para calcular la
  integral por más que n crezca, y sin embargo <span class="mat">L ≤ ∫f ≤ U</span> sigue siendo cierto.</li>
<li><b>Multiplicativa (Adams, §5.2, Ejemplo 3).</b> <span class="mat">xᵢ = a(b/a)^(i/n)</span> con
  0 &lt; a &lt; b. No regular, pero <span class="mat">‖P‖ = b(1 − (a/b)^(1/n)) → 0</span>. Con
  f(x) = 1/x todos los términos de U valen q − 1, así que U = n(q−1) → ln(b/a).</li>
<li><b>Potencia.</b> <span class="mat">xᵢ = a + (b−a)(i/n)^p</span>: no regular para p ≠ 1, con
  norma que sí tiende a cero. Es la reparación natural del caso geométrico.</li>
<li><b>Aleatoria</b> y <b>manual</b>: para experimentar y para verificar el refinamiento
  <span class="mat">L(f,P) ≤ L(f,P′) ≤ U(f,P′) ≤ U(f,P)</span>.</li>
</ul>

<h2>6. Cómo calcula este laboratorio</h2>
<p>Hay dos motores independientes y conviene saber cuál está hablando:</p>
<ul>
<li><b>Motor exacto.</b> Se activa cuando f es un polinomio de coeficientes racionales y a, b son
  racionales. Usa fracciones sobre BigInt: desarrolla f(xᵢ) en potencias de i, aplica las fórmulas
  de Faulhaber <span class="mat">Sⱼ(n) = Σᵢ₌₁ⁿ iʲ</span> y devuelve L(f,Pₙ) y U(f,Pₙ) como
  funciones racionales exactas de n. Los puntos críticos se obtienen por el teorema de la raíz
  racional; si f ′ tiene ceros irracionales, el motor lo dice y se detiene en vez de aproximar.</li>
<li><b>Motor numérico.</b> Vale para cualquier f. Estima mᵢ y Mᵢ muestreando cada subintervalo con
  refinamiento por sección áurea, e integra por cuadratura adaptativa de Simpson. Sirve para
  comparar y para detectar errores de cuenta; <b>no es una demostración</b>.</li>
</ul>
<p>En la pestaña <b>Derivación exacta</b>, el último paso contrasta sistemáticamente los dos
motores: si una fila queda sombreada, hay una discrepancia que merece revisarse.</p>

<h2>7. Referencias</h2>
<ul>
<li>R. A. Adams, <em>Cálculo</em>, 6.ª ed., Pearson Educación, 2009, §§5.2–5.4.</li>
<li>Notas de clase de Cálculo II (UIS), capítulo 1: antiderivadas y la integral definida.</li>
<li>E. Gethner (2014), sobre qué hace falta saber de verdad de la integración definida.</li>
<li>Truc (2019), sumas de Riemann para integrales generalizadas.</li>
</ul>
`;

/* ===================================================================== *
 *  CONTROLES
 * ===================================================================== */
const PRESETS_MON = [
  ["x^2", "0", "2"], ["3*x", "0", "1"], ["2*x+1", "0", "3"], ["x^3", "0", "1"],
  ["x^2", "1", "3"], ["1-x", "0", "2"], ["1/x", "1", "3"], ["exp(x)", "0", "1"],
  ["sqrt(x)", "0", "1"], ["3/2*x^3+x", "-1", "0"]
];
const PRESETS_NOMON = [
  ["x^2-2*x", "0", "2"], ["4*x-x^2", "0", "3"], ["x^3-3*x", "-2", "2"],
  ["x^4-2*x^2", "-2", "2"], ["(x-1/2)^2", "0", "2"], ["x^3-3*x^2+2*x", "0", "3"],
  ["sin(x)", "0", "pi"], ["abs(x-1)", "0", "2"]
];

function irAPanel(nombre) {
  document.querySelectorAll("nav.tabs button").forEach(x =>
    x.setAttribute("aria-selected", x.dataset.p === nombre ? "true" : "false"));
  document.querySelectorAll(".panel").forEach(p => p.classList.remove("on"));
  const p = $("p-" + nombre);
  if (p) p.classList.add("on");
  if (nombre === "explorador") dibujarExplorador();
}

function montarPresets() {
  const hacer = (cont, lista, clase) => {
    lista.forEach(([f, a, b]) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.textContent = f; if (clase) btn.className = clase;
      btn.title = "f(x) = " + f + " en [" + a + ", " + b + "]";
      btn.onclick = () => { $("fx").value = f; $("ia").value = a; $("ib").value = b; dibujarExplorador(); };
      cont.appendChild(btn);
    });
  };
  hacer($("presetsMon"), PRESETS_MON, "");
  hacer($("presetsNoMon"), PRESETS_NOMON, "nm");
  [1, 2, 3, 4, 6, 8, 12, 20, 50, 100].forEach(v => {
    const btn = document.createElement("button");
    btn.type = "button"; btn.textContent = "n = " + v;
    btn.onclick = () => { $("nNum").value = v; $("nSlider").value = Math.min(200, v); $("nEti").textContent = v; dibujarExplorador(); };
    $("presetsN").appendChild(btn);
  });
}

function enlazarControles() {
  document.querySelectorAll("nav.tabs button").forEach(b => { b.onclick = () => irAPanel(b.dataset.p); });

  ["fx", "ia", "ib", "manual"].forEach(id => { $(id).oninput = dibujarExplorador; });
  ["tag", "orient"].forEach(id => { $(id).onchange = dibujarExplorador; });
  ["verU", "verL", "verR", "verPts", "verRej", "verTramos", "verCritico", "verFalsa", "verExacto"]
    .forEach(id => $(id).onchange = dibujarExplorador);
  $("tipoP").onchange = () => { ajustarCampos(); dibujarExplorador(); };

  $("nSlider").oninput = () => { $("nNum").value = $("nSlider").value; $("nEti").textContent = $("nSlider").value; dibujarExplorador(); };
  $("nNum").oninput = () => {
    const v = parseInt($("nNum").value) || 1;
    $("nSlider").value = Math.min(200, v); $("nEti").textContent = v; dibujarExplorador();
  };
  $("rSlider").oninput = () => { $("rTexto").value = String(parseFloat($("rSlider").value)); dibujarExplorador(); };
  $("rTexto").oninput = () => {
    try { const v = Fr.deTexto($("rTexto").value).aNumero(); if (v > 0 && v < 1) $("rSlider").value = v; } catch (e) { }
    dibujarExplorador();
  };
  $("pSlider").oninput = () => { $("pEti").textContent = parseFloat($("pSlider").value).toFixed(2); dibujarExplorador(); };
  document.querySelectorAll("#fldR .presets button").forEach(b => {
    b.onclick = () => {
      $("rTexto").value = b.dataset.r;
      $("rSlider").value = Fr.deTexto(b.dataset.r).aNumero();
      dibujarExplorador();
    };
  });
  $("btnRand").onclick = () => { nuevosAleatorios(); dibujarExplorador(); };
  $("btnAnim").onclick = () => {
    if (animId) { clearInterval(animId); animId = null; $("btnAnim").textContent = "▶ Animar n"; return; }
    $("btnAnim").textContent = "⏸ Detener";
    let v = 1;
    animId = setInterval(() => {
      v++;
      if (v > 80) { clearInterval(animId); animId = null; $("btnAnim").textContent = "▶ Animar n"; return; }
      $("nNum").value = v; $("nSlider").value = v; $("nEti").textContent = v; dibujarExplorador();
    }, 130);
  };

  $("btnConv").onclick = convergencia;
  $("convExacto").onchange = () => { if ($("tblConv").innerHTML) convergencia(); };

  $("btnDeriv").onclick = generarDerivacion;
  $("btnDerivDelExp").onclick = () => {
    $("dfx").value = $("fx").value; $("dia").value = $("ia").value; $("dib").value = $("ib").value;
    $("dn").value = $("nNum").value;
    generarDerivacion();
  };

  $("btnMaestra").onclick = tablaMaestra;
  $("btnExportar").onclick = exportarProgreso;
  $("btnImportar").onclick = () => $("ficheroProg").click();
  $("ficheroProg").onchange = e => { if (e.target.files[0]) importarProgreso(e.target.files[0]); };

  $("salidaBanco").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (b) {
      if (b.dataset.exp) { cargarEnExplorador(JSON.parse(b.dataset.exp)); return; }
      if (b.dataset.der) { cargarEnDerivacion(JSON.parse(b.dataset.der)); return; }
    }
  });
  $("salidaBanco").addEventListener("change", e => {
    const c = e.target;
    if (c.dataset && c.dataset.prog) progreso[c.dataset.prog] = c.checked;
  });

  $("btnTema").onclick = () => {
    const h = document.documentElement;
    h.dataset.tema = h.dataset.tema === "oscuro" ? "claro" : "oscuro";
    dibujarExplorador();
    if ($("tblConv").innerHTML) convergencia();
    if (!$("slides").hidden) pintarLamina();
  };
  $("btnExpo").onclick = abrirExposicion;
  $("slSalir").onclick = cerrarExposicion;
  $("slAnt").onclick = () => moverLamina(-1);
  $("slSig").onclick = () => moverLamina(1);

  document.addEventListener("keydown", e => {
    if ($("slides").hidden) return;
    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { moverLamina(1); e.preventDefault(); }
    else if (e.key === "ArrowLeft" || e.key === "PageUp") { moverLamina(-1); e.preventDefault(); }
    else if (e.key === "Home") { lamActual = 0; pintarLamina(); }
    else if (e.key === "End") { lamActual = LAMINAS.length - 1; pintarLamina(); }
    else if (e.key === "Escape") cerrarExposicion();
    else if (e.key === "f" || e.key === "F") {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
      else $("slides").requestFullscreen().catch(() => { });
    }
  });

  window.addEventListener("resize", () => {
    dibujarExplorador();
    if ($("tblConv").innerHTML) convergencia();
    if (!$("slides").hidden) pintarLamina();
  });
}

/* ---------------- arranque ---------------- */
$("guiaTexto").innerHTML = GUIA;
montarPresets();
enlazarControles();
ajustarCampos();
pintarBanco();
dibujarExplorador();
