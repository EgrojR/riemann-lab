/* ===================================================================== *
 *  PRESENTACION: matematicas en HTML y dibujo en el lienzo
 * ===================================================================== */

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const MENOS = "−";                              /* signo menos tipografico */

function fmt(v, d) {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  const s = (v !== 0 && (Math.abs(v) < 1e-4 || Math.abs(v) >= 1e7))
    ? v.toExponential(4)
    : v.toFixed(d === undefined ? 6 : d);
  return s.replace(/^-/, MENOS);
}

/* ---------------- fracciones y polinomios en HTML ---------------- */
function frHTML(fr) {
  if (fr === null || fr === undefined) return "—";
  const neg = fr.signo() < 0, a = fr.abs();
  const cuerpo = a.d === 1n ? String(a.n)
    : `<span class="fr"><span>${a.n}</span><span>${a.d}</span></span>`;
  return (neg ? MENOS : "") + cuerpo;
}
function frTxt(fr) { return (fr === null || fr === undefined) ? "—" : fr.texto().replace("-", MENOS); }
/* fracciones muy largas (particiones geometricas con n grande) se muestran
   como decimal para que la tabla siga siendo legible */
function frCorto(fr, max) {
  if (fr === null || fr === undefined) return "—";
  const t = fr.texto();
  return t.length <= (max || 24) ? t.replace("-", MENOS) : "≈ " + fmt(fr.aNumero());
}
function frNum(fr, d) { return fr === null ? "—" : fmt(fr.aNumero(), d); }

/* como frHTML, pero si el racional es descomunal se muestra el decimal */
function frHTMLc(fr, max) {
  if (fr === null || fr === undefined) return "—";
  return fr.texto().length <= (max || 30) ? frHTML(fr) : "≈ " + fmt(fr.aNumero());
}

function potHTML(v, k) {
  if (k === 0) return "";
  if (k === 1) return v;
  return v + "<sup>" + k + "</sup>";
}

function polHTML(p, v) {
  v = v || "x";
  if (p.esCero()) return "0";
  const partes = [];
  for (let k = p.c.length - 1; k >= 0; k--) {
    const c = p.c[k];
    if (c.esCero()) continue;
    const ab = c.abs();
    const coef = (ab.igual(Fr.UNO) && k > 0) ? "" : frHTML(ab);
    partes.push({ neg: c.signo() < 0, txt: coef + potHTML(v, k) });
  }
  let s = (partes[0].neg ? MENOS : "") + partes[0].txt;
  for (let i = 1; i < partes.length; i++) s += (partes[i].neg ? " " + MENOS + " " : " + ") + partes[i].txt;
  return s;
}

/* c / n^k  como una sola fraccion */
function terminoLau(c, e) {
  const neg = c.signo() < 0, a = c.abs();
  if (e === 0) return { neg: neg, txt: frHTML(a) };
  if (e > 0) {
    const cuerpo = a.igual(Fr.UNO) ? potHTML("n", e) : frHTML(a) + potHTML("n", e);
    return { neg: neg, txt: cuerpo };
  }
  const k = -e;
  const den = (a.d === 1n ? "" : String(a.d)) + potHTML("n", k);
  return { neg: neg, txt: `<span class="fr"><span>${a.n}</span><span>${den}</span></span>` };
}

/* forma "constante + a/n + b/n^2 + ..." */
function lauHTML(lau) {
  if (lau.esCero()) return "0";
  const exps = lau.exps().sort((x, y) => y - x);
  const partes = exps.map(e => terminoLau(lau.coef(e), e));
  let s = (partes[0].neg ? MENOS : "") + partes[0].txt;
  for (let i = 1; i < partes.length; i++) s += (partes[i].neg ? " " + MENOS + " " : " + ") + partes[i].txt;
  return s;
}

/* forma "polinomio en n / (D n^m)" */
function lauRacionalHTML(lau) {
  if (lau.esCero()) return "0";
  const R = lau.formaRacional();
  const num = new Pol(R.num.map(v => new Fr(v)));
  const numTxt = polHTML(num, "n");
  if (R.den === 1n && R.desp === 0) return numTxt;
  const den = (R.den === 1n ? "" : String(R.den)) + potHTML("n", R.desp);
  return `<span class="fr"><span>${numTxt}</span><span>${den || "1"}</span></span>`;
}

function sumaHTML(desde, hasta, cuerpo) {
  return `<span class="sig"><span class="sup">${hasta}</span>` +
    `<span class="sim">∑</span><span class="inf">${desde}</span></span>` +
    `<span class="cuerpo">${cuerpo}</span>`;
}

function intervaloHTML(a, b) { return "[" + frTxt(a) + ", " + frTxt(b) + "]"; }

/* ---------------------------------------------------------------- *
 *  Dibujo
 * ---------------------------------------------------------------- */
function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }

function prepararLienzo(cv, alto) {
  const dpr = window.devicePixelRatio || 1;
  const w = cv.clientWidth || 700;
  cv.width = Math.round(w * dpr); cv.height = Math.round(alto * dpr);
  cv.style.height = alto + "px";
  const g = cv.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, alto);
  return { g: g, w: w, h: alto };
}

/* cfg = {f,a,b,xs,tag,rndTags,criticos,tramos,verU,verL,verR,verPts,
 *        verRej,verTramos,verCritico,titulo,alto,compacto}            */
function pintar(cv, cfg) {
  const f = cfg.f, a = cfg.a, b = cfg.b, xs = cfg.xs, n = xs.length - 1;
  const alto = cfg.alto || 460;
  const { g, w, h } = prepararLienzo(cv, alto);

  /* rango vertical */
  let ymin = Infinity, ymax = -Infinity;
  const M = 700;
  for (let i = 0; i <= M; i++) {
    const y = f(a + (b - a) * i / M);
    if (isFinite(y)) { if (y < ymin) ymin = y; if (y > ymax) ymax = y; }
  }
  if (!isFinite(ymin)) { ymin = -1; ymax = 1; }
  if (ymin > 0) ymin = 0;
  if (ymax < 0) ymax = 0;
  if (ymax - ymin < 1e-9) { ymax += 1; ymin -= 1; }
  const pad = (ymax - ymin) * 0.09; ymin -= pad; ymax += pad;

  const mL = cfg.compacto ? 44 : 54, mR = 16, mT = cfg.compacto ? 24 : 16, mB = 34;
  const PX = x => mL + (x - a) / (b - a) * (w - mL - mR);
  const PY = y => h - mB - (y - ymin) / (ymax - ymin) * (h - mT - mB);
  const y0 = PY(0);

  g.fillStyle = cssVar("--bg"); g.fillRect(0, 0, w, h);

  /* bandas de monotonia */
  if (cfg.verTramos && cfg.tramos) {
    g.font = "600 12px 'Segoe UI',system-ui,sans-serif";
    cfg.tramos.forEach(t => {
      const x1 = PX(Math.max(t.a, a)), x2 = PX(Math.min(t.b, b));
      g.fillStyle = t.dir >= 0 ? cssVar("--azul-claro") : cssVar("--ocre-claro");
      g.globalAlpha = .75;
      g.fillRect(x1, mT, x2 - x1, h - mT - mB);
      g.globalAlpha = 1;
      g.fillStyle = t.dir >= 0 ? cssVar("--azul") : cssVar("--ocre");
      g.textAlign = "center";
      if (x2 - x1 > 26) g.fillText(t.dir >= 0 ? "↗ crece" : "↘ decrece", (x1 + x2) / 2, mT + 12);
      g.strokeStyle = cssVar("--linea");
      g.beginPath(); g.moveTo(x2, mT); g.lineTo(x2, h - mB); g.stroke();
    });
  }

  if (cfg.verRej) {
    g.strokeStyle = cssVar("--linea"); g.lineWidth = 1; g.setLineDash([2, 3]);
    for (let k = 0; k <= 8; k++) {
      const y = ymin + (ymax - ymin) * k / 8;
      g.beginPath(); g.moveTo(mL, PY(y)); g.lineTo(w - mR, PY(y)); g.stroke();
    }
    g.setLineDash([]);
  }

  const cortes = n <= 180;
  const cal = n <= 400;
  const cache = [];
  for (let i = 1; i <= n; i++) cache.push(minMax(f, xs[i - 1], xs[i], cal ? 41 : 15, cal, cfg.criticos));

  if (cfg.verU) {
    g.fillStyle = cssVar("--verde-medio"); g.strokeStyle = cssVar("--verde-osc"); g.lineWidth = 1;
    for (let i = 1; i <= n; i++) {
      const mm = cache[i - 1], x1 = PX(xs[i - 1]), x2 = PX(xs[i]), yy = PY(mm.max);
      g.globalAlpha = .5;
      g.fillRect(x1, Math.min(yy, y0), Math.max(x2 - x1, .4), Math.abs(y0 - yy));
      if (cortes) { g.globalAlpha = .9; g.strokeRect(x1, Math.min(yy, y0), Math.max(x2 - x1, .4), Math.abs(y0 - yy)); }
    }
    g.globalAlpha = 1;
  }
  if (cfg.verL) {
    g.fillStyle = cssVar("--verde-claro"); g.strokeStyle = cssVar("--verde"); g.lineWidth = 1;
    for (let i = 1; i <= n; i++) {
      const mm = cache[i - 1], x1 = PX(xs[i - 1]), x2 = PX(xs[i]), yy = PY(mm.min);
      g.globalAlpha = .92;
      g.fillRect(x1, Math.min(yy, y0), Math.max(x2 - x1, .4), Math.abs(y0 - yy));
      if (cortes) g.strokeRect(x1, Math.min(yy, y0), Math.max(x2 - x1, .4), Math.abs(y0 - yy));
    }
    g.globalAlpha = 1;
  }
  if (cfg.verR) {
    g.strokeStyle = cssVar("--azul"); g.lineWidth = n <= 120 ? 2 : 1;
    for (let i = 1; i <= n; i++) {
      const u = xs[i - 1], v = xs[i], mm = cache[i - 1];
      const t = etiquetaDe(cfg.tag, u, v, mm, cfg.rndTags ? cfg.rndTags[i - 1] : 0.5);
      const ft = f(t); if (!isFinite(ft)) continue;
      const x1 = PX(u), x2 = PX(v), yy = PY(ft);
      g.strokeRect(x1, Math.min(yy, y0), Math.max(x2 - x1, .4), Math.abs(y0 - yy));
      if (cfg.verPts && n <= 120) {
        g.fillStyle = cssVar("--azul-osc");
        g.beginPath(); g.arc(PX(t), yy, 2.6, 0, 7); g.fill();
      }
    }
  }

  /* subintervalos que contienen un punto critico */
  if (cfg.verCritico && cfg.criticos && cfg.criticos.length && n <= 400) {
    g.strokeStyle = cssVar("--rojo"); g.lineWidth = 2; g.setLineDash([4, 3]);
    for (let i = 1; i <= n; i++) {
      if (!cfg.criticos.some(c => c > xs[i - 1] && c < xs[i])) continue;
      const x1 = PX(xs[i - 1]), x2 = PX(xs[i]);
      g.strokeRect(x1, mT, Math.max(x2 - x1, 1.2), h - mT - mB);
    }
    g.setLineDash([]);
    cfg.criticos.forEach(c => {
      if (c <= a || c >= b) return;
      const y = f(c);
      g.strokeStyle = cssVar("--rojo"); g.lineWidth = 1.2; g.setLineDash([3, 3]);
      g.beginPath(); g.moveTo(PX(c), mT); g.lineTo(PX(c), h - mB); g.stroke();
      g.setLineDash([]);
      if (isFinite(y)) {
        g.fillStyle = cssVar("--rojo");
        g.beginPath(); g.arc(PX(c), PY(y), 4, 0, 7); g.fill();
      }
    });
  }

  /* ejes */
  g.strokeStyle = cssVar("--txt2"); g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(mL, y0); g.lineTo(w - mR, y0); g.stroke();
  g.beginPath(); g.moveTo(PX(a), mT); g.lineTo(PX(a), h - mB); g.stroke();

  g.fillStyle = cssVar("--txt2"); g.font = "11px ui-monospace,monospace";
  g.textAlign = "center";
  for (let k = 0; k <= 5; k++) {
    const x = a + (b - a) * k / 5;
    g.beginPath(); g.moveTo(PX(x), y0 - 3); g.lineTo(PX(x), y0 + 3); g.stroke();
    g.fillText(x.toFixed(2), PX(x), h - mB + 15);
  }
  g.textAlign = "right";
  for (let k = 0; k <= 4; k++) {
    const y = ymin + (ymax - ymin) * k / 4;
    g.fillText(y.toFixed(2), mL - 6, PY(y) + 4);
  }

  /* curva */
  g.strokeStyle = cssVar("--rojo"); g.lineWidth = 2.4; g.beginPath();
  let arranca = true;
  for (let i = 0; i <= 900; i++) {
    const x = a + (b - a) * i / 900, y = f(x);
    if (!isFinite(y) || y < ymin - 1e3 * (ymax - ymin) || y > ymax + 1e3 * (ymax - ymin)) { arranca = true; continue; }
    const px = PX(x), py = PY(Math.max(ymin - 1, Math.min(ymax + 1, y)));
    if (arranca) { g.moveTo(px, py); arranca = false; } else g.lineTo(px, py);
  }
  g.stroke();

  /* nodos de la particion */
  if (n <= 220) {
    g.strokeStyle = cssVar("--verde-osc"); g.lineWidth = 1.4;
    xs.forEach(x => { g.beginPath(); g.moveTo(PX(x), y0 - 5); g.lineTo(PX(x), y0 + 5); g.stroke(); });
  }

  if (cfg.titulo) {
    g.fillStyle = cssVar("--rojo"); g.font = "600 13px 'Segoe UI',system-ui,sans-serif";
    g.textAlign = "left";
    /* en las laminas el rotulo va abajo, donde nunca tapa la curva */
    g.fillText(cfg.titulo, mL + 8, cfg.compacto ? h - mB - 8 : mT + (cfg.verTramos ? 28 : 14));
  }
}
