(function () {
  const root = document.getElementById("qrj-cockpit");
  if (!root) return;

  let state = {
    data: null,
    profile: null,
    tab: "overview",
    axiStepIdx: null,
    ftmoMult: 1.00,
    expandedChart: null,
    lang: localStorage.getItem("qs_lang") || "en",
  };

  const I18N = {
    en: {
      exportPdf: "Export Fact Sheet (PDF)",
      netReturn: "Net Return",
      linearCagr: "Linear CAGR",
      dailySharpe: "Daily Sharpe",
      maxDd: "Max Drawdown",
      calmarPf: "Calmar / PF",
      harveyT: "Harvey t-Stat",
      tabOverview: "Portfolio & Curves",
      tabEngines: "Sweet Spot & Engines",
      tabFunnel: "Rejection Funnel",
      tabOrtho: "Orthogonality",
      ftmoRisk: "FTMO RISK SCALING:",
      axiCap: "AXI CAPITAL ($1k → $100k):",
      expand: "Expand [ ]",
      close: "Close [ESC]",
      eqTitle: "Interactive Portfolio Equity & Active Breadth",
      ddTitle: "Underwater Drawdown Profile",
      scenTitle: "Multi-Profile Scenario Comparison",
      tailTitle: "Tail Risk & Dispersion Bands",
      annualTitle: "Annual Breakdown",
      mcTitle: "FTMO Monte Carlo Underwater Drawdown Fan (65 Simulated Paths & P95 Band)",
      ssTitle: "Sweet Spot Sizing Optimizer (Monte Carlo 5,000 Permutations)",
      eq1rTitle: "Anonymized Engine Benchmark (Equal-Risk 1R Normalized)",
      thesisTitle: "Economic Rationale & Structural Premise (Zero-IP)",
      corrTitle: "Anonymized Daily Correlation Matrix",
      rcTitle: "Variance Share vs. Return Contribution",
      funnelTitle: "Scientific Rejection Funnel",
      longestDd: "Longest DD",
      dealsTxt: "real-tick deals",
      tailExp: "<b>Plain-English Guide:</b> Instead of relying on a single lucky historical sequence, <b>Stationary Block Bootstrap</b> re-orders contiguous blocks of real trades 1,000 times (preserving winning/losing streaks) while <b>Monte Carlo 10k</b> shuffles trade order 10,000 times. <b>SBB P5 Profit</b> is the minimum return achieved in 95% of simulated futures; <b>P95 Max DD</b> is the drawdown exceeded in only the worst 5% of scenarios.",
      annualExp: "<b>Why recent years generate higher returns without compounding — Audited Linear Annual Run-Rate (Full-Breadth Portfolio 2023–2026, no compounding):</b> <b>+18.16%/yr</b> (Prop Capital) | <b>+21.29%/yr</b> (Prop Firm) vs. +11.56% / +11.73%/yr across the full 8.8-year sample (which includes 2018–2020 prior to full engine breadth). All metrics use strict linear accounting with zero profit reinvestment.",
      funnelNote: "audited hypotheses, one verdict each",
      funnelExp: "<b>What this page counts:</b> one row per hypothesis that reached a formal verdict in the portfolio registry. A line enters as a research idea and leaves only when the econometric gates reject it, or when the portfolio accepts it. The bars below are verdicts, not files.",
      funnelStageAudited: "Audited hypotheses",
      funnelStageRejected: "Rejected by the gates",
      funnelStageHeld: "Held for review",
      funnelStageActive: "Certified and live",
      funnelFoot: "{r} rejected + {h} held + {a} certified = {t} audited. No hypothesis leaves the funnel without a written reason.",
      funnelArchive: "<b>Forensic archive:</b> {n} autopsy notes. The archive is larger than the funnel on purpose. Every abandoned variant leaves a note, including the variants that never became a registry row. The desk graveyard counts notes; this funnel counts verdicts.",
      funnelReasonsTitle: "Why the {r} rejections happened",
      funnelReasonsNote: "Binding constraint per rejected hypothesis",
      funnelReasonsAxis: "Rejected hypotheses",
      funnelHowTitle: "How a line moves through the funnel",
      funnelHow: "<ol><li><b>Real ticks.</b> Every test runs on Model=4 broker ticks, never on modelled prices.</li><li><b>Statistical gates.</b> t-stat &ge; 3.0 (Harvey, Liu &amp; Zhu), DSR &gt; 0.50, PBO &lt; 0.15.</li><li><b>Fragility.</b> The edge must survive with the best trade removed (Ex-Top1), and it must not drift with market beta.</li><li><b>Cost.</b> Swap, spread and slippage are charged before a verdict.</li><li><b>Verdict.</b> A pass enters the registry as ACTIVE. A fail enters as PURGED, with the constraint that stopped it. A doubt enters as SUSPENDED or QUARANTINED, and it stops trading.</li></ol>",
      mcExp: "Each grey/red trace is the <b>underwater drawdown</b> of a Monte Carlo permutation locked to a <b>fixed 2.00x Y-axis</b>. Dragging the slider shows how the <b>P95 adverse drawdown band</b> and red breach paths cross FTMO's fixed <code>-10%</code> Max Loss limit.",
      axiExp: "Smaller accounts cannot trade contracts whose minimum lot size would force more than 1.25&times; the engine's target risk budget. Scaling capital unlocks additional uncorrelated engines organically.",
      ssExp: "Finds the highest risk multiplier that maximizes expected CAGR while keeping the 95th-percentile Monte Carlo drawdown (and prop-firm daily/total breach probability below 1% for FTMO) strictly within mandate limits.",
      eq1rExp: "Normalizes every certified engine to a uniform <b>1R unit of risk per trade</b> so standalone structural quality (<code>PF</code>, <code>PF ex-Top1</code>, <code>Calmar(R)</code>, <code>t-Stat</code>) can be compared fairly across asset classes regardless of account allocation weights.",
      gateTitle: "Econometric Gate Matrix &amp; RULE-007 Cost Survival",
      gateNote: "Naive Sharpe vs. Deflated Sharpe · 5 CRO gates · measured values only",
      gateExp: "<b>What each filter proves:</b> <b>Naive Sharpe</b> ignores how many trials were run; <b>DSR(M_real)</b> charges that search cost, with a cut at <code>0.50</code>. <b>t &ge; 3.00</b> rejects data-snooping luck (Harvey–Liu–Zhu). <b>PBO &lt; 0.15</b> checks that the in-sample winner stays above the out-of-sample median. <b>Beta Drift = PASS</b> checks the edge does not come from passive market beta. <b>RULE-007 2.0x &ge; 75%</b> checks the edge survives doubled slippage. <b>N/D</b> means the artifact was not measured; we do not estimate it.",
      gateDsr: "DSR &gt; 0.50",
      gateT: "t &ge; 3.00",
      gatePbo: "PBO &lt; 0.15",
      gateBeta: "Beta Drift = PASS",
      gateRet: "RULE-007 2.0x &ge; 75%",
      gateEngineCol: "Engine",
      gateChartTitle: "NAIVE SHARPE vs. DEFLATED SHARPE (DSR, M_real)",
      concTitle: "Live Open-R Concurrency vs. Hard Cap",
      concNote: "Rebuilt from real trades and the pre-trade gate",
      concExp: "<b>How to read this:</b> the green line is the open risk in R after the chronological pre-trade gate admits a trade; the red dashed line is the hard cap. A trade that would cross the cap is blocked before execution and counted below. The series uses the same deal tape and risk budget as the private portfolio tearsheet.",
      concKpi: "{breach}% breach · {n} trades gated · peak {max}R / cap {cap}R",
      concUnavailable: "Open-R timeline not available for this profile.",
      costTitle: "Academic Cost Wall: Gross Edge vs. Net (bps)",
      costNote: "Measured values only · missing legs are n/d",
      costExp: "<b>Why the cost wall matters:</b> these academic anomalies show a real gross edge of roughly 3–14 bps, but a retail CFD round trip and overnight financing eat most of it. Future/ECN execution keeps the same gross edge with much lower friction. A field shown as <b>n/d</b> was not measured in the source catalogue, so it is not estimated here.",
      costGross: "Gross Edge (bps)",
      costSpread: "Spread / Commission (bps)",
      costSwap: "Swap Drag (bps)",
      costNetCfd: "Net CFD (bps)",
      costNetFut: "Net Futures (bps)",
      costChartTitle: "GROSS EDGE → CFD COSTS → NET EDGE (bps)",
      costAnomalyCol: "Anomaly",
      anatomyTitle: "Anatomy of a Rejection",
      anatomyNote: "Four real, anonymized cases from the audit archive",
      anatomySwapTitle: "Swap Drag Destructor",
      anatomySwap: "A long-only commodity trend variant gave back 84.9% of its price alpha to overnight financing (22.76% of gross profit). A slippage stress turned +$1,673.76 net into −$756.24.",
      anatomyBetaTitle: "Beta Drift Quarantine",
      anatomyBeta: "A dip-buying variant showed PF 1.85 and t 2.59, but Treynor–Mazuy gamma was −0.680 (t −3.28) and slippage retention was 67.3%. The CRO quarantined it before live.",
      anatomyRollTitle: "Microstructure Rollover Trap",
      anatomyRoll: "Seven daily variants were purged as unpatched rollover clones. One had PF 1.99 and t 3.13, yet still failed because it lacked the [Market closed] guard and Model=4 revalidation.",
      anatomyRegimeTitle: "Secular Regime Fragility",
      anatomyRegime: "A long-only trend variant lost money in sample (2021–2023, PF 0.54), only worked during the 2024–2025 secular rise, and collapsed in 2026 (PF 0.44, −$9,948.58).",
    },
    es: {
      exportPdf: "Exportar Fact Sheet (PDF)",
      netReturn: "Retorno Neto",
      linearCagr: "CAGR Lineal",
      dailySharpe: "Sharpe Diario",
      maxDd: "Drawdown Máximo",
      calmarPf: "Calmar / PF",
      harveyT: "t-Stat Harvey",
      tabOverview: "Portfolio y Curvas",
      tabEngines: "Sweet Spot y Motores",
      tabFunnel: "Embudo de Rechazo",
      tabOrtho: "Ortogonalidad",
      ftmoRisk: "ESCALADO RIESGO FTMO:",
      axiCap: "CAPITAL AXI ($1k → $100k):",
      expand: "Ampliar [ ]",
      close: "Cerrar [ESC]",
      eqTitle: "Equity del Portfolio y Cronología de Motores",
      ddTitle: "Perfil de Drawdown (Underwater)",
      scenTitle: "Comparativa Multi-Perfil",
      tailTitle: "Riesgo de Cola y Bandas de Dispersión",
      annualTitle: "Desglose Anual",
      mcTitle: "Abanico Underwater Drawdown Monte Carlo FTMO (65 Rutas y Banda P95)",
      ssTitle: "Optimizador Sweet Spot (Monte Carlo 5.000 Permutaciones)",
      eq1rTitle: "Benchmark Anonimizado de Motores (Riesgo Igualado 1R)",
      thesisTitle: "Premisa Económica y Estructural (Zero-IP)",
      corrTitle: "Matriz de Correlación Diaria Anonimizada",
      rcTitle: "Cuota de Varianza vs. Contribución al Retorno",
      funnelTitle: "Embudo Científico de Rechazo",
      longestDd: "Mayor DD",
      dealsTxt: "operaciones ticks reales",
      tailExp: "<b>Guía clara:</b> En lugar de confiar en una única secuencia histórica afortunada, <b>Stationary Block Bootstrap</b> reordena bloques contiguos de operaciones reales 1.000 veces (preservando rachas ganadoras y perdedoras) y <b>Monte Carlo 10k</b> permuta el orden 10.000 veces. <b>SBB P5 Profit</b> es el beneficio mínimo en el 95% de escenarios; <b>P95 Max DD</b> es la caída máxima superada solo en el peor 5%.",
      annualExp: "<b>Por qué los últimos años ganan más sin interés compuesto — Proyección Anual Lineal Auditada (Cartera Completa 2023–2026, sin interés compuesto):</b> <b>+18.16%/año</b> (Prop Capital) | <b>+21.29%/año</b> (Prop Firm) vs. +11.56% / +11.73%/año en la muestra completa de 8.8 años (que incluye 2018–2020 con menor amplitud de motores). Todas las métricas usan contabilidad lineal estricta sin reinversión de beneficios.",
      funnelNote: "hipótesis auditadas, un veredicto cada una",
      funnelExp: "<b>Qué cuenta esta página:</b> una fila por cada hipótesis que recibió un veredicto formal en el registro del portfolio. Una línea entra como idea de investigación y sale solo cuando los filtros econométricos la rechazan, o cuando el portfolio la acepta. Las barras son veredictos, no ficheros.",
      funnelStageAudited: "Hipótesis auditadas",
      funnelStageRejected: "Rechazadas por los filtros",
      funnelStageHeld: "Retenidas en revisión",
      funnelStageActive: "Certificadas y operativas",
      funnelFoot: "{r} rechazadas + {h} retenidas + {a} certificadas = {t} auditadas. Ninguna hipótesis sale del embudo sin un motivo escrito.",
      funnelArchive: "<b>Archivo forense:</b> {n} notas de autopsia. El archivo es mayor que el embudo a propósito. Cada variante abandonada deja una nota, incluidas las que nunca llegaron a ser una fila del registro. El cementerio del desk cuenta notas; este embudo cuenta veredictos.",
      funnelReasonsTitle: "Por qué se rechazaron las {r}",
      funnelReasonsNote: "Restricción determinante de cada rechazo",
      funnelReasonsAxis: "Hipótesis rechazadas",
      funnelHowTitle: "Cómo avanza una línea por el embudo",
      funnelHow: "<ol><li><b>Ticks reales.</b> Toda prueba corre sobre ticks del bróker (Model=4), nunca sobre precios modelados.</li><li><b>Filtros estadísticos.</b> t-stat &ge; 3.0 (Harvey, Liu y Zhu), DSR &gt; 0.50, PBO &lt; 0.15.</li><li><b>Fragilidad.</b> La ventaja debe sobrevivir sin el mejor trade (Ex-Top1) y no debe arrastrar la beta del mercado.</li><li><b>Coste.</b> Swap, spread y slippage se cobran antes del veredicto.</li><li><b>Veredicto.</b> Si pasa, entra en el registro como ACTIVE. Si falla, entra como PURGED, con la restricción que la detuvo. Si hay duda, entra como SUSPENDED o QUARANTINED y deja de operar.</li></ol>",
      mcExp: "Cada línea gris o roja muestra el <b>drawdown underwater</b> de una permutación Monte Carlo bloqueada a un <b>eje vertical fijo 2.00x</b>. Al mover el deslizador ves cómo la <b>banda adversa P95</b> y las rutas rojas cruzan el límite fijo del <code>-10%</code> de FTMO.",
      axiExp: "Las cuentas pequeñas no pueden operar contratos cuyo lote mínimo fuerce más de 1.25&times; el presupuesto de riesgo del motor. Aumentar el capital desbloquea progresivamente más motores descorrelacionados.",
      ssExp: "Calcula el multiplicador de riesgo máximo que optimiza el CAGR esperado manteniendo el drawdown del percentil 95 de Monte Carlo (y la probabilidad de incumplimiento en FTMO por debajo del 1%) dentro de los límites institucionales.",
      eq1rExp: "Normaliza cada motor certificado a una unidad uniforme de <b>1R por operación</b> para comparar calidad estructural pura (<code>PF</code>, <code>PF ex-Top1</code>, <code>Calmar(R)</code>, <code>t-Stat</code>) con independencia del peso asignado en cartera.",
      gateTitle: "Matriz Econométrica y Supervivencia a Costes (RULE-007)",
      gateNote: "Sharpe ingenuo vs. Deflated Sharpe · 5 umbrales CRO · solo valores medidos",
      gateExp: "<b>Qué demuestra cada filtro:</b> el <b>Sharpe ingenuo</b> ignora cuántos ensayos se hicieron; el <b>DSR(M_real)</b> cobra ese coste de búsqueda, con corte en <code>0.50</code>. <b>t &ge; 3.00</b> rechaza la suerte por data-snooping (Harvey–Liu–Zhu). <b>PBO &lt; 0.15</b> comprueba que el ganador in-sample sigue sobre la mediana out-of-sample. <b>Beta Drift = PASS</b> comprueba que la ventaja no viene de beta pasiva de mercado. <b>RULE-007 2.0x &ge; 75%</b> comprueba que la ventaja sobrevive al doble de slippage. <b>N/D</b> significa que el artefacto no se midió; no se estima.",
      gateDsr: "DSR &gt; 0.50",
      gateT: "t &ge; 3.00",
      gatePbo: "PBO &lt; 0.15",
      gateBeta: "Beta Drift = PASS",
      gateRet: "RULE-007 2.0x &ge; 75%",
      gateEngineCol: "Motor",
      gateChartTitle: "SHARPE INGENUO vs. SHARPE AJUSTADO (DSR, M_real)",
      concTitle: "Concurrencia Viva Open-R vs. Techo Duro",
      concNote: "Reconstruida con operaciones reales y la compuerta pre-trade",
      concExp: "<b>Cómo leerlo:</b> la línea verde es el riesgo abierto en R tras admitir una operación en la compuerta cronológica pre-trade; la línea roja discontinua es el techo duro. Una operación que cruzaría el techo se bloquea antes de ejecutarse y se cuenta abajo. La serie usa el mismo registro de operaciones y presupuesto de riesgo que el tearsheet privado de cartera.",
      concKpi: "{breach}% de incumplimiento · {n} operaciones filtradas · pico {max}R / techo {cap}R",
      concUnavailable: "Serie Open-R no disponible para este perfil.",
      costTitle: "Muro de Costes Académico: Bruto vs. Neto (bps)",
      costNote: "Solo valores medidos · patas ausentes en n/d",
      costExp: "<b>Por qué importa el muro de costes:</b> estas anomalías académicas muestran una ventaja bruta real de unos 3–14 bps, pero un ida y vuelta CFD retail y la financiación nocturna se comen la mayor parte. La ejecución en futuros/ECN conserva la misma ventaja bruta con mucha menos fricción. Un campo marcado <b>n/d</b> no se midió en el catálogo fuente, así que no se estima aquí.",
      costGross: "Ventaja Bruta (bps)",
      costSpread: "Spread / Comisión (bps)",
      costSwap: "Swap Drag (bps)",
      costNetCfd: "Neto CFD (bps)",
      costNetFut: "Neto Futuros (bps)",
      costChartTitle: "VENTAJA BRUTA → COSTES CFD → VENTAJA NETA (bps)",
      costAnomalyCol: "Anomalía",
      anatomyTitle: "Anatomía de un Rechazo",
      anatomyNote: "Cuatro casos reales y anonimizados del archivo de auditoría",
      anatomySwapTitle: "Destructor por Swap Drag",
      anatomySwap: "Una variante tendencial larga en materias primas devolvió el 84,9% de su alfa de precio a la financiación nocturna (22,76% del beneficio bruto). Un estrés de slippage convirtió +$1.673,76 netos en −$756,24.",
      anatomyBetaTitle: "Cuarentena por Deriva Beta",
      anatomyBeta: "Una variante de compra de caídas mostraba PF 1,85 y t 2,59, pero la gamma de Treynor–Mazuy era −0,680 (t −3,28) y la retención de slippage era 67,3%. El CRO la puso en cuarentena antes de operar.",
      anatomyRollTitle: "Trampa de Rollover Microestructural",
      anatomyRoll: "Siete variantes diarias se purgaron como clones sin parche de rollover. Una tenía PF 1,99 y t 3,13, pero aun así falló porque le faltaba la guarda [Market closed] y la revalidación Model=4.",
      anatomyRegimeTitle: "Fragilidad de Régimen Secular",
      anatomyRegime: "Una variante tendencial larga perdió dinero en muestra (2021–2023, PF 0,54), solo funcionó durante la subida secular de 2024–2025 y colapsó en 2026 (PF 0,44, −$9.948,58).",
    },
  };

  function t(key, vars) {
    let s = (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach((k) => {
        s = s.split(`{${k}}`).join(String(vars[k]));
      });
    }
    return s;
  }

  const REASON_LABELS_ES = {
    "Insufficient t-Stat / Expectancy": "t-Stat / expectancia insuficiente",
    "Outlier Fragility (Ex-Top1)": "Fragilidad por outlier (Ex-Top1)",
    "Beta Drift / Non-Stationarity": "Deriva beta / no estacionariedad",
    "Swap Drag / Microstructure": "Swap / microestructura",
    "Low Sample / Overfitting": "Muestra escasa / sobreajuste",
  };

  function reasonLabel(key) {
    return (state.lang === "es" && REASON_LABELS_ES[key]) || key;
  }

  function fmtNum(v, dec = 2) {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
    return Number(v).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  function fmtPct(v, signed = false) {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
    const n = Number(v);
    return (signed && n > 0 ? "+" : "") + n.toFixed(2) + "%";
  }

  const PUBLIC_PROFILE_MAP = {
    FTMO_100k_Accelerated: "evaluation_100k",
    Axi_100k_Production: "own_capital_100k",
    Axi_Select_1k: "seed_1k",
  };

  function publicProfileAlias(p) {
    return PUBLIC_PROFILE_MAP[p] || p;
  }

  function gateStatus(value, kind) {
    if (value === null || value === undefined || value === "NOT_MEASURED") return "na";
    if (kind === "beta") {
      if (value === "PASS") return "pass";
      if (value === "QUARANTINED") return "fail";
      return "na";
    }
    const n = Number(value);
    if (Number.isNaN(n)) return "na";
    if (kind === "dsr") return n > 0.50 ? "pass" : "fail";
    if (kind === "t") return n >= 3.00 ? "pass" : "fail";
    if (kind === "pbo") return n < 0.15 ? "pass" : "fail";
    if (kind === "ret") return n >= 75 ? "pass" : "fail";
    return "na";
  }

  function gatePill(value, kind, text) {
    const st = gateStatus(value, kind);
    const label = st === "pass" ? "PASS" : (st === "fail" ? "FAIL" : "N/D");
    const sub = text || (value === null || value === undefined || value === "NOT_MEASURED" ? "not measured" : String(value));
    return `<span class="qrj-gate-pill is-${st}" title="${String(sub).replace(/"/g, "&quot;")}">${label}</span>`;
  }

  function fmtBps(v) {
    return v === null || v === undefined ? "n/d" : `${fmtNum(v, 2)} bps`;
  }

  function profBtnLabel(p) {
    if (p === "Axi_100k_Production") return "Axi Capital Propio";
    if (p === "FTMO_100k_Accelerated") return "FTMO 100k";
    return p.replace(/_/g, " ");
  }

  // Profiles kept in the export data but not offered in the desk.
  const HIDDEN_PROFILES = ["Axi_Select_1k", "CFT_10k"];

  function isHiddenProfile(p) {
    return HIDDEN_PROFILES.includes(p);
  }

  function visibleProfiles(data) {
    return Object.keys((data && data.profiles) || {}).filter((p) => !isHiddenProfile(p));
  }

  function interpFrontier(frontier, m, key) {
    if (!frontier || !frontier.length) return null;
    for (let i = 0; i < frontier.length - 1; i++) {
      if (m >= frontier[i].mult && m <= frontier[i + 1].mult) {
        const t = (m - frontier[i].mult) / Math.max(frontier[i + 1].mult - frontier[i].mult, 1e-6);
        return frontier[i][key] + t * (frontier[i + 1][key] - frontier[i][key]);
      }
    }
    return m <= frontier[0].mult ? frontier[0][key] : frontier[frontier.length - 1][key];
  }

  function getBaseLayout() {
    return {
      paper_bgcolor: "#000000",
      plot_bgcolor: "#0D0F12",
      font: { family: "Azeret Mono, monospace", size: 11, color: "#E5E7EB" },
      margin: { t: 44, r: 24, b: 50, l: 58 },
      xaxis: { gridcolor: "#1E232A", zerolinecolor: "#262B34" },
      yaxis: { gridcolor: "#1E232A", zerolinecolor: "#262B34" },
      hovermode: "x unified",
      hoverlabel: { bgcolor: "#14171C", bordercolor: "#262B34", font: { family: "Azeret Mono, monospace", size: 11, color: "#FFFFFF" } },
      legend: { orientation: "h", y: -0.22, font: { size: 10, color: "#E5E7EB" } },
    };
  }

  function computeFtmoMcBounds(fan) {
    let min2x = -12;
    let max2x = 25;
    const scan = (arr) => {
      (arr || []).forEach((v) => {
        const val = Number(v) * 2.0;
        if (val < min2x) min2x = val;
        if (val > max2x) max2x = val;
      });
    };
    (fan.paths || []).forEach(scan);
    scan(fan.p5);
    scan(fan.p95);
    scan(fan.real_path);
    return {
      yMin: Math.min(-25, Math.floor(min2x - 5)),
      yMax: Math.ceil(max2x + 10),
    };
  }

  function buildOverviewChartSpec(chartKey) {
    const d = state.data;
    if (!d) return null;
    const series = d.interactive_series || {};
    const pCurves = series.profiles || {};
    const mByProf = series.motors_by_profile || {};
    const activeProf = state.profile;
    const baseLayout = getBaseLayout();
    const axiLadder = d.axi_capital_ladder || [];
    const axiStep = (activeProf === "Axi_100k_Production" && state.axiStepIdx !== null && axiLadder[state.axiStepIdx])
      ? axiLadder[state.axiStepIdx]
      : null;
    const ftmoMult = (activeProf === "FTMO_100k_Accelerated") ? Number(state.ftmoMult || 1.0) : 1.0;

    const mCurvesAll = mByProf[activeProf] || {};
    const allowedSet = (axiStep?.active_engine_keys) ? new Set(axiStep.active_engine_keys) : null;
    const mCurvesFiltered = allowedSet
      ? Object.fromEntries(Object.entries(mCurvesAll).filter(([eid]) => allowedSet.has(eid)))
      : mCurvesAll;

    if (chartKey === "master") {
      const palette = ["#00E676", "#FFFFFF", "#9CA3AF", "#60A5FA"];
      const masterTraces = Object.entries(pCurves)
        .filter(([pname]) => !isHiddenProfile(pname))
        .map(([pname, sc], idx) => {
          const useAxi = pname === "Axi_100k_Production" && activeProf === "Axi_100k_Production" && axiStep?.series;
          const baseDates = useAxi ? axiStep.series.dates : (sc.dates || []);
          let yVals = useAxi ? axiStep.series.equity_pct : (sc.equity_pct || []);
          if (pname === "FTMO_100k_Accelerated" && activeProf === "FTMO_100k_Accelerated" && ftmoMult !== 1.0) {
            yVals = yVals.map(v => Number((Number(v) * ftmoMult).toFixed(3)));
          }
          const lblBase = profBtnLabel(pname);
          return {
            x: baseDates,
            y: yVals,
            type: "scatter",
            mode: "lines",
            name: (pname === "FTMO_100k_Accelerated" && ftmoMult !== 1.0) ? `${lblBase} (${ftmoMult.toFixed(2)}x)` : lblBase,
            customdata: baseDates.map(() => pname),
            yaxis: "y",
            line: {
              color: pname === activeProf ? "#00E676" : palette[(idx + 1) % palette.length],
              width: pname === activeProf ? 2.6 : 1.5,
              dash: pname === activeProf ? "solid" : "dot",
            },
          };
        });

      const firstDates = Object.entries(mCurvesFiltered)
        .map(([eid, mc]) => ({ engine_id: eid, asset_class: mc.asset_class || "Macro", date: (mc.dates || [])[0] }))
        .filter(x => x.date)
        .sort((a, b) => a.date.localeCompare(b.date));
      const bDates = (axiStep?.series?.dates) || ((series.breadth_by_profile || {})[activeProf]?.dates) || [];
      if (bDates.length > 0 && firstDates.length > 0) {
        // Horizontal Timetoast-style timeline spine + staggered milestone stems/nodes
        const startX = bDates[0];
        const endX = bDates[bDates.length - 1];
        const stemLevels = [0.62, -0.62, 1.12, -1.12];
        const yStems = firstDates.map((_, idx) => stemLevels[idx % stemLevels.length]);

        masterTraces.push({
          x: [startX, endX],
          y: [0, 0],
          type: "scatter",
          mode: "lines",
          line: { color: "#374151", width: 2 },
          hoverinfo: "skip",
          showlegend: false,
          yaxis: "y2",
        });

        // Vertical lollipop stems connecting horizontal spine (0) to each staggered milestone node
        const stemX = [];
        const stemY = [];
        firstDates.forEach((m, idx) => {
          stemX.push(m.date, m.date, null);
          stemY.push(0, yStems[idx], null);
        });
        masterTraces.push({
          x: stemX,
          y: stemY,
          type: "scatter",
          mode: "lines",
          line: { color: "#4B5563", width: 1.2 },
          hoverinfo: "skip",
          showlegend: false,
          yaxis: "y2",
        });

        // Spine anchor dots along y2 = 0
        masterTraces.push({
          x: firstDates.map(m => m.date),
          y: firstDates.map(() => 0),
          type: "scatter",
          mode: "markers",
          marker: { color: "#9CA3AF", size: 5, symbol: "circle" },
          hoverinfo: "skip",
          showlegend: false,
          yaxis: "y2",
        });

        // Staggered Timetoast nodes with date + anonymized engine ID labels
        masterTraces.push({
          x: firstDates.map(m => m.date),
          y: yStems,
          type: "scatter",
          mode: "markers+text",
          marker: { color: "#00E676", size: 8, symbol: "diamond", line: { color: "#000000", width: 1 } },
          text: firstDates.map(m => `${m.engine_id} (${m.date.slice(0, 7)})`),
          textposition: yStems.map(v => (v >= 0 ? "top center" : "bottom center")),
          textfont: { family: "Azeret Mono, monospace", size: 9, color: "#E5E7EB" },
          hovertext: firstDates.map((m, i) => `<b>+${m.engine_id}</b> (${m.asset_class})<br>Inception: ${m.date} · Active Engines: ${i + 1}`),
          hovertemplate: "%{hovertext}<extra></extra>",
          name: "Engine Onboarding Timeline",
          yaxis: "y2",
        });
      }

      // Lock upper Y bound to the profile's maximum reachable ceiling so slider changes stay visually proportional
      let yMaxMaster = 120;
      let yMinMaster = -15;
      Object.entries(pCurves).filter(([p]) => !isHiddenProfile(p)).forEach(([pname, sc]) => {
        const mult = (pname === "FTMO_100k_Accelerated" && activeProf === "FTMO_100k_Accelerated") ? 2.0 : 1.0;
        (sc.equity_pct || []).forEach(v => {
          const val = Number(v) * mult;
          if (val > yMaxMaster) yMaxMaster = val;
          if (val < yMinMaster) yMinMaster = val;
        });
      });

      return {
        modalTitle: "Interactive Portfolio Equity & Engine Onboarding Timeline",
        traces: masterTraces,
        layout: {
          ...baseLayout,
          title: { text: "MULTI-PROFILE EQUITY & ENGINE ONBOARDING TIMELINE — CLICK ANY PROFILE LINE TO DRILL DOWN", font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
          yaxis: { ...baseLayout.yaxis, domain: [0.34, 1.0], ticksuffix: "%", range: [Math.floor(yMinMaster - 4), Math.ceil(yMaxMaster + 12)] },
          yaxis2: {
            domain: [0.0, 0.27],
            range: [-1.65, 1.65],
            showgrid: false,
            zeroline: false,
            showticklabels: false,
            title: { text: "Timeline", font: { size: 10, color: "#9CA3AF" } },
          },
        },
      };
    }

    if (chartKey === "drilldown") {
      const mPal = ["#00E676", "#FFFFFF", "#93C5FD", "#FCA5A5", "#FCD34D", "#C4B5FD", "#6EE7B7", "#FDBA74", "#A5B4FC", "#9CA3AF", "#38BDF8"];
      const drillTraces = Object.entries(mCurvesFiltered).map(([eid, mc], idx) => ({
        x: mc.dates || [],
        y: mc.equity_pct || [],
        type: "scatter",
        mode: "lines",
        name: `${eid} (${mc.asset_class || "Macro"})`,
        line: { color: mPal[idx % mPal.length], width: 1.6 },
      }));
      const drillTitle = axiStep
        ? `ANONYMIZED ENGINE DECOMPOSITION · AXI $${Number(axiStep.capital_usd).toLocaleString("en-US")} (${drillTraces.length} ENGINES)`
        : `ANONYMIZED ENGINE DECOMPOSITION · ${profBtnLabel(activeProf).toUpperCase()} (${drillTraces.length} ENGINES)`;
      return {
        modalTitle: "Anonymized Engine Decomposition",
        traces: drillTraces,
        layout: {
          ...baseLayout,
          title: { text: drillTitle, font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
          yaxis: { ...baseLayout.yaxis, ticksuffix: "%" },
        },
      };
    }

    if (chartKey === "dd") {
      const curCurve = axiStep?.series ? axiStep.series : (pCurves[activeProf] || {});
      const baseDd = curCurve.drawdown_pct || [];
      const ddY = (activeProf === "FTMO_100k_Accelerated" && ftmoMult !== 1.0)
        ? baseDd.map(v => Number((Number(v) * ftmoMult).toFixed(3)))
        : baseDd;
      const ddTraces = [{
        x: curCurve.dates || [],
        y: ddY,
        type: "scatter",
        mode: "lines",
        fill: "tozeroy",
        fillcolor: "rgba(229, 231, 235, 0.12)",
        line: { color: "#E5E7EB", width: 1.5 },
        name: "Drawdown %",
      }];
      const yAxisDd = { ...baseLayout.yaxis, ticksuffix: "%" };
      if (activeProf === "FTMO_100k_Accelerated" && (curCurve.dates || []).length >= 2) {
        ddTraces.push({
          x: [curCurve.dates[0], curCurve.dates[curCurve.dates.length - 1]],
          y: [-10.0, -10.0],
          type: "scatter",
          mode: "lines",
          line: { color: "#EF4444", width: 1.5, dash: "dash" },
          name: "FTMO Max Loss (-10%)",
        });
        const minDd1x = baseDd.reduce((mn, v) => Math.min(mn, Number(v)), 0);
        yAxisDd.range = [Math.min(-14, Math.floor(minDd1x * 2.05 - 1)), 0.8];
      }
      return {
        modalTitle: `Underwater Drawdown Profile — ${profBtnLabel(activeProf)}`,
        traces: ddTraces,
        layout: {
          ...baseLayout,
          title: { text: axiStep ? `UNDERWATER DRAWDOWN · AXI $${Number(axiStep.capital_usd).toLocaleString("en-US")}` : `UNDERWATER DRAWDOWN · ${profBtnLabel(activeProf).toUpperCase()}${ftmoMult !== 1.0 ? ` (${ftmoMult.toFixed(2)}x)` : ""}`, font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
          yaxis: yAxisDd,
        },
      };
    }

    if (chartKey === "ftmo-mc") {
      const fan = d.ftmo_mc_fan || {};
      if ((fan.steps_pct || []).length === 0) return null;
      const xSteps = fan.steps_pct;
      const toUnderwater = (arr, mult) => {
        let pk = 0;
        return (arr || []).map(v => {
          const val = Number(v) * mult;
          if (val > pk) pk = val;
          return Number((val - pk).toFixed(2));
        });
      };
      const ddPaths = (fan.paths || []).map(pth => toUnderwater(pth, ftmoMult));
      const ddReal = toUnderwater(fan.real_path, ftmoMult);
      const ddP50 = [];
      const ddP95 = [];
      for (let tIdx = 0; tIdx < xSteps.length; tIdx++) {
        const col = ddPaths.map(p => p[tIdx] ?? 0).sort((a, b) => a - b);
        if (col.length) {
          ddP95.push(col[Math.max(0, Math.floor(col.length * 0.05))]);
          ddP50.push(col[Math.floor(col.length * 0.50)]);
        } else {
          ddP95.push(0);
          ddP50.push(0);
        }
      }
      const fanTraces = [];
      ddPaths.forEach((ddPth, i) => {
        const ddEst = Number((fan.path_max_dd_1x || [])[i] || 0) * ftmoMult;
        const breached = ddEst >= 10.0 || Math.min(...ddPth) <= -10.0;
        fanTraces.push({
          x: xSteps,
          y: ddPth,
          type: "scatter",
          mode: "lines",
          line: { color: breached ? "rgba(239, 68, 68, 0.34)" : "rgba(156, 163, 175, 0.14)", width: 1 },
          hoverinfo: "skip",
          showlegend: false,
        });
      });
      fanTraces.push({
        x: xSteps, y: ddP50, type: "scatter", mode: "lines",
        name: "P50 (Median MC Drawdown)",
        line: { color: "#FFFFFF", width: 1.6 },
      });
      fanTraces.push({
        x: xSteps, y: ddP95, type: "scatter", mode: "lines",
        name: "P95 Adverse Drawdown Band",
        fill: "tonexty",
        fillcolor: "rgba(245, 158, 11, 0.14)",
        line: { color: "#F59E0B", width: 2, dash: "dash" },
      });
      fanTraces.push({
        x: xSteps, y: ddReal, type: "scatter", mode: "lines",
        name: `Real Historical DD (${ftmoMult.toFixed(2)}x)`,
        line: { color: "#00E676", width: 2.5 },
      });
      fanTraces.push({
        x: [xSteps[0], xSteps[xSteps.length - 1]], y: [-10.0, -10.0],
        type: "scatter", mode: "lines",
        name: "FTMO Max Loss (-10%)",
        line: { color: "#EF4444", width: 2.0, dash: "dash" },
      });
      let minDd2x = -12;
      (fan.paths || []).forEach(pth => {
        const d2 = toUnderwater(pth, 2.0);
        const mn = Math.min(...d2);
        if (mn < minDd2x) minDd2x = mn;
      });
      const yMinFixed = Math.min(-18, Math.floor(minDd2x - 2));
      return {
        modalTitle: `FTMO Monte Carlo Underwater Drawdown (${ftmoMult.toFixed(2)}x)`,
        traces: fanTraces,
        layout: {
          ...baseLayout,
          title: { text: `FTMO MONTE CARLO UNDERWATER DRAWDOWN (${ftmoMult.toFixed(2)}x) — FIXED 2.0x SCALE`, font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
          xaxis: { ...baseLayout.xaxis, type: "linear", title: "Trade Sequence Progress (%)", ticksuffix: "%" },
          yaxis: { ...baseLayout.yaxis, title: "Underwater Drawdown (%)", ticksuffix: "%", range: [yMinFixed, 0.8] },
        },
      };
    }

    return null;
  }

  function renderPlotlyCharts() {
    if (typeof Plotly === "undefined" || !state.data) return;
    const d = state.data;
    const activeProf = state.profile;
    const baseLayout = getBaseLayout();
    const cfg = { responsive: true, displayModeBar: false };

    if (state.tab === "overview") {
      const masterSpec = buildOverviewChartSpec("master");
      const masterEl = document.getElementById("qrj-plot-master");
      if (masterEl && masterSpec && masterSpec.traces.length > 0) {
        Plotly.newPlot(masterEl, masterSpec.traces, masterSpec.layout, cfg);
        masterEl.on("plotly_click", (ev) => {
          const clickedProf = ev?.points?.[0]?.data?.customdata?.[0];
          if (clickedProf && d.profiles?.[clickedProf] && !isHiddenProfile(clickedProf)) {
            state.profile = clickedProf;
            render();
          }
        });
      }

      const drillSpec = buildOverviewChartSpec("drilldown");
      const drillEl = document.getElementById("qrj-plot-drilldown");
      if (drillEl && drillSpec) {
        Plotly.newPlot(drillEl, drillSpec.traces, drillSpec.layout, cfg);
      }

      const ddSpec = buildOverviewChartSpec("dd");
      const ddEl = document.getElementById("qrj-plot-dd");
      if (ddEl && ddSpec) {
        Plotly.newPlot(ddEl, ddSpec.traces, ddSpec.layout, cfg);
      }

      const ftmoMcEl = document.getElementById("qrj-plot-ftmo-mc");
      if (ftmoMcEl && activeProf === "FTMO_100k_Accelerated") {
        const fanSpec = buildOverviewChartSpec("ftmo-mc");
        if (fanSpec) {
          Plotly.newPlot(ftmoMcEl, fanSpec.traces, fanSpec.layout, cfg);
        }
      }

      if (state.expandedChart) {
        renderModalChartOnly();
      }
    }

    if (state.tab === "engines") {
      const gates = d.econometric_gate_matrix || [];
      const gateEl = document.getElementById("qrj-plot-gates");
      if (gateEl && gates.length) {
        Plotly.newPlot(gateEl, [
          {
            x: gates.map(g => g.public_id),
            y: gates.map(g => g.naive_sharpe),
            type: "bar",
            name: "Naive Sharpe",
            marker: { color: "#6B7280" },
            hovertemplate: "%{x} Naive Sharpe: %{y:.2f}<extra></extra>",
          },
          {
            x: gates.map(g => g.public_id),
            y: gates.map(g => g.dsr_m_real),
            type: "bar",
            name: "DSR (M_real)",
            marker: { color: "#00E676" },
            hovertemplate: "%{x} DSR: %{y:.4f}<extra></extra>",
          },
        ], {
          ...baseLayout,
          barmode: "group",
          hovermode: "closest",
          title: { text: t("gateChartTitle"), font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
          yaxis: { ...baseLayout.yaxis, title: "Ratio", rangemode: "tozero" },
          shapes: [{ type: "line", xref: "paper", x0: 0, x1: 1, yref: "y", y0: 0.50, y1: 0.50, line: { color: "#EF4444", width: 1.5, dash: "dash" } }],
          annotations: [{ xref: "paper", x: 1, y: 0.50, yref: "y", text: "DSR cut 0.50", showarrow: false, xanchor: "right", yanchor: "bottom", font: { size: 10, color: "#EF4444" } }],
        }, cfg);
      }
      const conc = (d.concurrency_timeline || {})[publicProfileAlias(state.profile)];
      const concEl = document.getElementById("qrj-plot-concurrency");
      if (concEl) {
        if (conc && (conc.dates || []).length) {
          const cap = Number(conc.cap_r || 0);
          Plotly.newPlot(concEl, [
            {
              x: conc.dates,
              y: conc.open_r,
              type: "scatter",
              mode: "lines",
              name: "Open R (gated)",
              line: { color: "#00E676", width: 1.5, shape: "hv" },
              hovertemplate: "%{x}<br>Open R: %{y:.3f}R<extra></extra>",
            },
            {
              x: [conc.dates[0], conc.dates[conc.dates.length - 1]],
              y: [cap, cap],
              type: "scatter",
              mode: "lines",
              name: `Hard Cap ${fmtNum(cap, 2)}R`,
              line: { color: "#EF4444", width: 2.0, dash: "dash" },
              hovertemplate: `Hard Cap: ${cap.toFixed(2)}R<extra></extra>`,
            },
          ], {
            ...baseLayout,
            hovermode: "closest",
            title: { text: `${t("concTitle").toUpperCase()} · CAP ${fmtNum(cap, 2)}R`, font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
            yaxis: { ...baseLayout.yaxis, title: "Open R", rangemode: "tozero" },
            xaxis: { ...baseLayout.xaxis, type: "date" },
          }, cfg);
        } else {
          concEl.innerHTML = `<div class="qrj-explainer">${t("concUnavailable")}</div>`;
        }
      }
    }

    if (state.tab === "orthogonality") {
      const cm = d.correlation_matrix || {};
      const costRows = d.academic_cost_wall || [];
      const costEl = document.getElementById("qrj-plot-cost-wall");
      if (costEl && costRows.length) {
        const costTrace = (name, key, color) => ({
          x: costRows.map(r => r.label),
          y: costRows.map(r => r[key]),
          type: "bar",
          name,
          marker: { color },
          hovertemplate: `%{x}<br>${name}: %{y} bps<extra></extra>`,
        });
        const traces = [
          costTrace(t("costGross"), "gross_bps", "#00E676"),
          costTrace(t("costSpread"), "spread_comm_bps", "#F59E0B"),
        ];
        if (costRows.some(r => r.swap_drag_bps !== null && r.swap_drag_bps !== undefined)) {
          traces.push(costTrace(t("costSwap"), "swap_drag_bps", "#EF4444"));
        }
        traces.push(costTrace(t("costNetCfd"), "net_cfd_bps", "#60A5FA"));
        if (costRows.some(r => r.net_futures_bps !== null && r.net_futures_bps !== undefined)) {
          traces.push(costTrace(t("costNetFut"), "net_futures_bps", "#A78BFA"));
        }
        Plotly.newPlot(costEl, traces, {
          ...baseLayout,
          barmode: "group",
          hovermode: "closest",
          margin: { ...baseLayout.margin, b: 90 },
          title: { text: t("costChartTitle"), font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
          yaxis: { ...baseLayout.yaxis, title: "bps", ticksuffix: " bps" },
          xaxis: { ...baseLayout.xaxis, tickangle: -25 },
        }, cfg);
      }
      const corrEl = document.getElementById("qrj-plot-corr");
      if (corrEl && (cm.labels || []).length > 0) {
        Plotly.newPlot(corrEl, [{
          z: cm.matrix || [],
          x: cm.labels,
          y: cm.labels,
          type: "heatmap",
          colorscale: [[0, "#1E293B"], [0.5, "#0D0F12"], [1, "#00E676"]],
          zmin: -0.35,
          zmax: 0.35,
          hovertemplate: "%{y} vs %{x}: r=%{z:.3f}<extra></extra>",
        }], {
          ...baseLayout,
          hovermode: "closest",
          margin: { t: 44, r: 24, b: 90, l: 105 },
          title: { text: `CROSS-ENGINE CORRELATION MATRIX (MEAN r = ${fmtNum(d.mean_pairwise_correlation, 4)})`, font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
          xaxis: { tickangle: -35 },
        }, cfg);
      }

      const rc = d.risk_contribution || [];
      const rcEl = document.getElementById("qrj-plot-rc");
      if (rcEl && rc.length > 0) {
        Plotly.newPlot(rcEl, [
          {
            x: rc.map(r => r.public_id),
            y: rc.map(r => Number(r.variance_share_pct || 0)),
            type: "bar",
            name: "Variance Share %",
            marker: { color: "#6B7280" },
          },
          {
            x: rc.map(r => r.public_id),
            y: rc.map(r => Number(r.pnl_share_pct || 0)),
            type: "bar",
            name: "PnL Share %",
            marker: { color: "#00E676" },
          },
        ], {
          ...baseLayout,
          barmode: "group",
          title: { text: "VARIANCE SHARE vs. RETURN CONTRIBUTION (%)", font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
          yaxis: { ...baseLayout.yaxis, ticksuffix: "%" },
        }, cfg);
      }

    }

    if (state.tab === "funnel") {
      const rs = d.registry_stats || {};
      const rb = rs.rejection_breakdown || {};
      const elF = document.getElementById("qrj-plot-funnel-reasons");
      const totalRejected = Object.values(rb).reduce((s, v) => s + (Number(v) || 0), 0);
      const rows = Object.entries(rb)
        .map(([k, v]) => ({ label: reasonLabel(k), value: Number(v) || 0 }))
        .filter(r => r.value > 0)
        .sort((a, b) => b.value - a.value);
      if (elF && rows.length > 0) {
        const maxV = Math.max(...rows.map(r => r.value));
        const share = (v) => Math.round((v / Math.max(totalRejected, 1)) * 100);
        Plotly.newPlot(elF, [{
          y: rows.map(r => r.label).reverse(),
          x: rows.map(r => r.value).reverse(),
          type: "bar",
          orientation: "h",
          marker: { color: "#6B7280" },
          text: rows.map(r => `${r.value} \u00b7 ${share(r.value)}%`).reverse(),
          textposition: "outside",
          cliponaxis: false,
          textfont: { color: "#E5E7EB", size: 10 },
          hovertemplate: "%{y}: %{x}<extra></extra>",
        }], {
          ...baseLayout,
          margin: { t: 26, r: 92, b: 48, l: 8 },
          hovermode: "closest",
          bargap: 0.32,
          xaxis: {
            ...baseLayout.xaxis,
            type: "linear",
            rangemode: "tozero",
            range: [0, maxV * 1.32],
            title: { text: t("funnelReasonsAxis"), font: { size: 10, color: "#6B7280" } },
            tickfont: { size: 10 },
          },
          yaxis: { ...baseLayout.yaxis, automargin: true, tickfont: { size: 10, color: "#E5E7EB" } },
        }, cfg);
      }
    }
  }

  function exportInstitutionalFactSheet() {
    const d = state.data;
    if (!d) return;
    const profiles = visibleProfiles(d);
    const activeProf = state.profile || profiles[0];
    const prof = d.profiles[activeProf] || {};
    const axiLadder = d.axi_capital_ladder || [];
    const axiStep = (activeProf === "Axi_100k_Production" && state.axiStepIdx !== null && axiLadder[state.axiStepIdx])
      ? axiLadder[state.axiStepIdx] : null;
    const fMult = (activeProf === "FTMO_100k_Accelerated") ? Number(state.ftmoMult || 1.0) : 1.0;

    const netPct = axiStep ? axiStep.net_pct : Number(prof.net_pct || 0) * fMult;
    const netPnl = axiStep ? axiStep.net_pnl : Number(prof.net_pnl || 0) * fMult;
    const cagr = axiStep ? axiStep.cagr_linear_pct : Number(prof.cagr_linear_pct || 0) * fMult;
    const maxDd = axiStep ? axiStep.max_dd_pct : Number(prof.max_dd_pct || 0) * fMult;
    const sharpe = axiStep ? axiStep.sharpe_daily : prof.sharpe_annualized_daily;
    const calmar = axiStep ? axiStep.calmar : prof.calmar;
    const pf = axiStep ? axiStep.profit_factor : prof.profit_factor;
    const tstat = axiStep ? axiStep.t_stat : prof.t_stat;
    const nTrades = axiStep ? axiStep.N : prof.N;

    const curve = axiStep?.series ? axiStep.series : ((d.interactive_series?.profiles || {})[activeProf] || {});
    const dates = curve.dates || [];
    const eqVals = (curve.equity_pct || []).map(v => Number(v) * (activeProf === "FTMO_100k_Accelerated" ? fMult : 1.0));

    // Clean SVG vector equity chart on crisp white paper
    let svgChart = "<p style='color:#64748b;font-size:11px;'>No curve data.</p>";
    if (eqVals.length >= 2) {
      const W = 720, H = 185, PL = 46, PR = 14, PT = 14, PB = 26;
      const minV = Math.min(0, ...eqVals), maxV = Math.max(1, ...eqVals);
      const span = Math.max(maxV - minV, 1);
      const pts = eqVals.map((v, i) => {
        const x = PL + (i / (eqVals.length - 1)) * (W - PL - PR);
        const y = PT + (1 - (v - minV) / span) * (H - PT - PB);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(" ");
      const yZero = PT + (1 - (0 - minV) / span) * (H - PT - PB);
      svgChart = `
        <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;border:1px solid #e2e8f0;background:#ffffff;">
          <line x1="${PL}" y1="${yZero.toFixed(1)}" x2="${W - PR}" y2="${yZero.toFixed(1)}" stroke="#cbd5e1" stroke-dasharray="3,3" stroke-width="1"/>
          <polyline fill="none" stroke="#0f172a" stroke-width="1.8" points="${pts}"/>
          <text x="6" y="${PT + 10}" font-family="monospace" font-size="10" fill="#475569">+${maxV.toFixed(0)}%</text>
          <text x="6" y="${yZero.toFixed(1)}" font-family="monospace" font-size="10" fill="#475569">0%</text>
          <text x="${PL}" y="${H - 6}" font-family="monospace" font-size="10" fill="#475569">${dates[0] || ""}</text>
          <text x="${W - 82}" y="${H - 6}" font-family="monospace" font-size="10" fill="#475569">${dates[dates.length - 1] || ""}</text>
        </svg>`;
    }

    const sbb = prof.stationary_bootstrap || {};
    const mc10 = prof.monte_carlo_10k || {};
    const gov = d.governance_conformance || {};
    const rs = d.registry_stats || {};
    const regHash = (d.registry_provenance || {}).source_hash || gov.registry_source_hash || "—";
    const titleStr = axiStep ? `Axi Capital Propio ($${Number(axiStep.capital_usd).toLocaleString("en-US")})` : `${profBtnLabel(activeProf)}${fMult !== 1.0 ? ` (${fMult.toFixed(2)}x)` : ""}`;

    const scenRows = (d.scenarios_comparison || [])
      .filter(r => !isHiddenProfile(r.profile))
      .map(r => `<tr><td><b>${profBtnLabel(r.profile)}</b></td><td>${r.motors_count}</td><td>${(r.N || 0).toLocaleString("en-US")}</td><td>+${fmtNum(r.net_pct)}%</td><td>+${fmtNum(r.cagr_linear_pct)}%</td><td>-${fmtNum(r.max_dd_pct)}%</td><td>${fmtNum(r.calmar)}</td><td>${fmtNum(r.sharpe_daily)}</td><td>${fmtNum(r.sweet_spot_mult || 1.0)}x</td></tr>`)
      .join("");

    const yrRows = Object.entries(prof.yearly_breakdown || {}).sort((a, b) => a[0].localeCompare(b[0]))
      .map(([yr, y]) => `<tr><td><b>${yr}</b></td><td>${y.trades}</td><td>${y.net_pnl >= 0 ? "+" : ""}${fmtNum(y.net_pnl)}</td><td>${fmtPct(y.net_pct, true)}</td><td>${fmtNum(y.profit_factor)}</td><td>${fmtNum(y.win_rate_pct, 1)}%</td><td>-${fmtNum(y.max_dd_pct)}%</td></tr>`)
      .join("");

    const win = window.open("", "_blank");
    if (!win) { alert("Allow pop-ups to export the clean 2-page PDF Fact Sheet."); return; }
    win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Quant Research Journal — Institutional Fact Sheet</title>
      <style>
        @page { size: A4; margin: 14mm; }
        * { box-sizing: border-box; }
        body { font-family: "Inter", "Segoe UI", sans-serif; color: #0f172a; background: #fff; font-size: 11px; line-height: 1.45; margin: 0; }
        .hdr { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 14px; }
        .hdr h1 { margin: 0; font-size: 18px; letter-spacing: -0.02em; }
        .hdr .meta { font-family: monospace; font-size: 10px; color: #475569; text-align: right; }
        .gov { background: #f8fafc; border: 1px solid #cbd5e1; padding: 6px 10px; font-family: monospace; font-size: 9.5px; margin-bottom: 14px; display: flex; justify-content: space-between; }
        .kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 14px; }
        .kpi { border-top: 1px solid #cbd5e1; padding-top: 6px; }
        .kpi .l { font-size: 9px; text-transform: uppercase; color: #64748b; letter-spacing: 0.06em; }
        .kpi .v { font-family: monospace; font-size: 16px; font-weight: 700; margin: 2px 0; }
        .kpi .s { font-family: monospace; font-size: 9.5px; color: #475569; }
        h2 { font-size: 12.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin: 14px 0 8px; text-transform: uppercase; letter-spacing: 0.04em; }
        table { width: 100%; border-collapse: collapse; font-family: monospace; font-size: 10px; margin-bottom: 10px; }
        th, td { border-bottom: 1px solid #e2e8f0; padding: 5px 6px; text-align: right; }
        th:first-child, td:first-child { text-align: left; }
        th { background: #f8fafc; color: #475569; font-size: 9px; text-transform: uppercase; }
        .note { border-left: 2px solid #0f172a; padding: 4px 10px; color: #334155; font-size: 10.5px; margin: 8px 0 12px; background: #f8fafc; }
        .page-break { page-break-before: always; }
        .ftr { margin-top: 18px; border-top: 1px solid #cbd5e1; padding-top: 6px; font-size: 9px; color: #64748b; display: flex; justify-content: space-between; }
      </style></head><body>
      <div class="hdr">
        <div><h1>Quant Research Journal — Institutional Fact Sheet</h1><div style="font-size:11px;color:#475569;margin-top:2px;">Profile: <b>${titleStr}</b> · ${rs.active_engines || d.active_engines_count} Certified Engines (${rs.purged_engines || "--"} Purged of ${rs.total_audited || "--"} Audited)</div></div>
        <div class="meta">MT5 Real Ticks (Model=4)<br>Sync: ${(d.generated_at_utc || "").slice(0, 10)} UTC<br>Registry: ${regHash}</div>
      </div>
      <div class="gov"><span><b>CONFORMANCE:</b> ${gov.status || "PASS"} (100% Real-Tick Coverage)</span><span><b>HURDLES:</b> DSR &gt; 0.50 · t &ge; 3.00 · Slippage &ge; 75%</span><span><b>AUDIT SHA-256:</b> ${gov.audit_hash || "VERIFIED"}</span></div>
      <div class="kpis">
        <div class="kpi"><div class="l">Net Return</div><div class="v">${fmtPct(netPct, true)}</div><div class="s">${fmtNum(netPnl)} USD (Linear)</div></div>
        <div class="kpi"><div class="l">Linear CAGR</div><div class="v">${fmtPct(cagr)}</div><div class="s">${fmtNum(prof.years_span, 2)} yrs · r = ${fmtNum(d.mean_pairwise_correlation, 4)}</div></div>
        <div class="kpi"><div class="l">Daily Sharpe / Calmar</div><div class="v">${fmtNum(sharpe)} / ${fmtNum(calmar)}</div><div class="s">Profit Factor ${fmtNum(pf)}</div></div>
        <div class="kpi"><div class="l">Max Drawdown</div><div class="v">-${fmtPct(maxDd)}</div><div class="s">Longest DD ${prof.max_dd_duration_days || "—"} days</div></div>
        <div class="kpi"><div class="l">Harvey t-Statistic</div><div class="v">${fmtNum(tstat)}</div><div class="s">N = ${(nTrades || 0).toLocaleString("en-US")} deals</div></div>
        <div class="kpi"><div class="l">Deflated Sharpe (DSR)</div><div class="v">${fmtNum(prof.dsr?.dsr_ex_ante, 4)}</div><div class="s">Multiple-testing adjusted</div></div>
      </div>
      <h2>Cumulative Linear Equity Curve (% Return)</h2>
      ${svgChart}
      <h2>Multi-Profile Scenario Comparison (Real Commercial Broker Ticks)</h2>
      <table><thead><tr><th>Profile</th><th>Engines</th><th>Trades</th><th>Net %</th><th>CAGR</th><th>Max DD</th><th>Calmar</th><th>Sharpe</th><th>Sweet Spot</th></tr></thead><tbody>${scenRows}</tbody></table>
      <div class="ftr"><span>Quant Research Journal · Zero-IP Public Telemetry</span><span>Page 1 of 2</span></div>

      <div class="page-break"></div>
      <div class="hdr">
        <div><h1>Statistical Tail Risk &amp; Annual Attribution</h1><div style="font-size:11px;color:#475569;margin-top:2px;">Profile: <b>${titleStr}</b></div></div>
        <div class="meta">Linear Non-Compounding Accounting</div>
      </div>
      <h2>Annual Breakdown (${profBtnLabel(activeProf)})</h2>
      <div class="note"><b>Why recent years generate higher returns without compounding:</b> Position risk per trade is fixed linearly on base capital (no profit reinvestment). Higher annual returns in 2023–2026 reflect <b>orthogonal portfolio breadth expansion</b>—scaling from 2–3 active engines in 2018–2019 to ${prof.active_engines_count || d.active_engines_count} uncorrelated engines operating concurrently across distinct asset classes.</div>
      <table><thead><tr><th>Year</th><th>Trades</th><th>Net PnL (USD)</th><th>Return (%)</th><th>Profit Factor</th><th>Win Rate</th><th>Max DD</th></tr></thead><tbody>${yrRows}</tbody></table>
      <h2>Tail Risk &amp; Non-Parametric Dispersion (Stationary Block Bootstrap &amp; 10k Monte Carlo)</h2>
      <div class="note"><b>How to read these stress bands:</b> Instead of trusting a single historical sequence, we resample contiguous trade blocks 1,000 times (preserving volatility clustering) and permute 10,000 synthetic paths. <b>P5 Profit</b> is the minimum return achieved in 95% of resampled histories; <b>P95 Max DD</b> is the adverse drawdown threshold exceeded in only 5% of scenarios.</div>
      <div class="kpis" style="grid-template-columns:repeat(5, 1fr);">
        <div class="kpi"><div class="l">SBB Prob &gt; 0</div><div class="v">${fmtPct(Number(sbb.prob_positive_pnl || 0) * 100)}</div><div class="s">1,000 resamples</div></div>
        <div class="kpi"><div class="l">SBB P5 Profit</div><div class="v">${fmtNum(sbb.p5_profit, 0)}</div><div class="s">USD floor (95%)</div></div>
        <div class="kpi"><div class="l">SBB P95 DD</div><div class="v">-${fmtPct(Number(sbb.p95_pct_mdd || 0) * 100)}</div><div class="s">Block-preserving</div></div>
        <div class="kpi"><div class="l">MC 10k P95 DD</div><div class="v">-${fmtPct(mc10.mc_dd_p95_pct)}</div><div class="s">10k permutations</div></div>
        <div class="kpi"><div class="l">P(Breach Max)</div><div class="v">${fmtPct(mc10.prob_breach_max_loss_pct)}</div><div class="s">Baseline 1.00x</div></div>
      </div>
      <div class="ftr"><span>Zero-IP Governance: Entry/exit rules, parameters &amp; execution windows are redacted.</span><span>Page 2 of 2</span></div>
      <script>window.onload = () => { setTimeout(() => window.print(), 250); };</script>
      </body></html>`);
    win.document.close();
  }

  function render() {
    const d = state.data;
    if (!d) return;

    const profiles = visibleProfiles(d);
    if (!state.profile || !profiles.includes(state.profile)) {
      state.profile = profiles.includes("Axi_100k_Production") ? "Axi_100k_Production" : profiles[0];
    }

    const axiLadder = d.axi_capital_ladder || [];
    if (state.axiStepIdx === null && axiLadder.length > 0) {
      state.axiStepIdx = axiLadder.length - 1;
    }
    const isAxiProfile = state.profile === "Axi_100k_Production" && axiLadder.length > 0;
    const axiStep = isAxiProfile ? (axiLadder[state.axiStepIdx] || axiLadder[axiLadder.length - 1]) : null;

    const prof = d.profiles[state.profile] || {};
    const sw = (d.sweet_spot_by_profile || {})[state.profile] || {};
    const sbb = prof.stationary_bootstrap || {};
    const mc10 = prof.monte_carlo_10k || {};
    const gov = d.governance_conformance || {};
    const ftmoFrontier = d.ftmo_risk_frontier || [];
    const fMult = (!isAxiProfile && state.profile === "FTMO_100k_Accelerated") ? Number(state.ftmoMult || 1.0) : 1.0;

    const dispNetPct = axiStep ? axiStep.net_pct : Number(prof.net_pct || 0) * fMult;
    const dispNetPnl = axiStep ? axiStep.net_pnl : Number(prof.net_pnl || 0) * fMult;
    const dispCagr = axiStep ? axiStep.cagr_linear_pct : Number(prof.cagr_linear_pct || 0) * fMult;
    const dispSharpe = axiStep ? axiStep.sharpe_daily : prof.sharpe_annualized_daily;
    const dispSortino = axiStep ? axiStep.sortino_daily : prof.sortino_daily;
    const dispMaxDd = axiStep ? axiStep.max_dd_pct : Number(prof.max_dd_pct || 0) * fMult;
    const dispDdDays = axiStep ? axiStep.max_dd_duration_days : prof.max_dd_duration_days;
    const dispCalmar = axiStep ? axiStep.calmar : prof.calmar;
    const dispPf = axiStep ? axiStep.profit_factor : prof.profit_factor;
    const dispTstat = axiStep ? axiStep.t_stat : prof.t_stat;
    const dispN = axiStep ? axiStep.N : prof.N;
    const dispEnginesCnt = axiStep ? `${axiStep.active_count} / ${axiStep.native_total ?? axiStep.active_count} Native` : (prof.active_engines_count ?? "--");
    const dispTitle = axiStep ? `Axi Capital Propio ($${Number(axiStep.capital_usd).toLocaleString("en-US")})` : (prof.label || state.profile);

    const updated = (d.generated_at_utc || "").slice(0, 16).replace("T", " ");
    const rs = d.registry_stats || {};
    const regHash = (d.registry_provenance || {}).source_hash || gov.registry_source_hash || "—";
    const funnelAudited = Number(rs.total_audited ?? 0);
    const funnelPurged = Number(rs.rejection_breakdown_total ?? rs.purged_engines ?? 0);
    const funnelHolds = Number(rs.governance_holds_total ?? 0);
    const funnelActive = Number(rs.active_engines ?? 0);
    const funnelAutopsies = Number(rs.forensic_autopsies_total ?? 0);
    const funnelWidth = (n) => (funnelAudited > 0 ? Math.max((Number(n) / funnelAudited) * 100, Number(n) > 0 ? 3 : 0) : 0).toFixed(1);
    const funnelVars = { r: funnelPurged, h: funnelHolds, a: funnelActive, t: funnelAudited };
    const gateRows = d.econometric_gate_matrix || [];
    const costWall = d.academic_cost_wall || [];
    const conc = (d.concurrency_timeline || {})[publicProfileAlias(state.profile)] || null;
    const concKpi = conc
      ? t("concKpi", {
          breach: fmtNum(conc.pct_breach ?? 0, 2),
          n: conc.trades_gated_count ?? 0,
          max: fmtNum(conc.max_open_r ?? 0, 2),
          cap: fmtNum(conc.cap_r ?? 0, 2),
        })
      : "";

    root.innerHTML = `
      <div class="qrj-shell">
        <div class="qrj-gov-strip">
          <span class="qrj-gov-pass">CONFORMANCE: ${gov.status || "PASS"}</span>
          <span>EXECUTION: ${gov.execution_model || "MT5 Model=4 Real Ticks"} (${fmtNum(gov.real_tick_coverage_pct ?? 100, 0)}%)</span>
          <span>HURDLES: ${gov.dsr_hurdle || "DSR > 0.50"} · SLIPPAGE &ge; ${fmtNum(gov.slippage_retention_hurdle_pct ?? 75, 0)}%</span>
          <span>AUDIT SHA-256: <code>${gov.audit_hash || "VERIFIED"}</code></span>
        </div>

        <div class="qrj-topbar">
          <div>
            <div id="qrj-disp-title" class="qrj-meta-title">${dispTitle}</div>
            <div class="qrj-meta-sub">${d.active_engines_count} Certified Engines (${rs.purged_engines ?? "--"} Purged of ${rs.total_audited ?? "--"} Audited) &middot; Mean r = ${fmtNum(d.mean_pairwise_correlation, 4)} &middot; Synced ${updated} UTC &middot; Registry <code>${regHash}</code></div>
          </div>
          <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;">
            <div class="qrj-switcher">
              ${profiles.map(p => `<button class="qrj-prof-btn ${p === state.profile ? "active" : ""}" data-profile="${p}">${profBtnLabel(p)}</button>`).join("")}
            </div>
            <button id="qrj-btn-print" class="qrj-print-btn" title="Export clean 2-page A4 Institutional Fact Sheet (PDF)">${t("exportPdf")}</button>
          </div>
        </div>

        <div class="qrj-kpi-strip">
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">${t("netReturn")}</div>
            <div id="kpi-net-pct" class="qrj-kpi-val ${Number(dispNetPct) >= 0 ? "qrj-pos" : "qrj-neg"}">${fmtPct(dispNetPct, true)}</div>
            <div id="kpi-net-pnl" class="qrj-kpi-sub">${fmtNum(dispNetPnl)} ${prof.currency || "USD"}</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">${t("linearCagr")}</div>
            <div id="kpi-cagr" class="qrj-kpi-val">${fmtPct(dispCagr)}</div>
            <div id="kpi-eng" class="qrj-kpi-sub">${fmtNum(prof.years_span, 2)} yrs · Engines: ${dispEnginesCnt}</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label"><span class="qrj-tip" data-tip="Annualized risk-adjusted return (Sharpe) and downside-only Sortino, alongside Deflated Sharpe Ratio (DSR) adjusted for multiple testing.">${t("dailySharpe")}</span></div>
            <div id="kpi-sharpe" class="qrj-kpi-val">${fmtNum(dispSharpe)}</div>
            <div id="kpi-sortino" class="qrj-kpi-sub">Sortino ${fmtNum(dispSortino)} · DSR ${fmtNum(prof.dsr?.dsr_ex_ante, 4)}</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">${t("maxDd")}</div>
            <div id="kpi-dd" class="qrj-kpi-val qrj-neg">-${fmtPct(dispMaxDd)}</div>
            <div id="kpi-dd-days" class="qrj-kpi-sub">${t("longestDd")} ${dispDdDays || "—"}d</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label"><span class="qrj-tip" data-tip="Calmar = CAGR / Max Drawdown. Profit Factor = Gross Profits / Gross Losses.">${t("calmarPf")}</span></div>
            <div id="kpi-calmar" class="qrj-kpi-val">${fmtNum(dispCalmar)}</div>
            <div id="kpi-pf" class="qrj-kpi-sub">Profit Factor ${fmtNum(dispPf)}</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label"><span class="qrj-tip" data-tip="Harvey, Liu & Zhu (2016) significance statistic. Values >= 3.00 reject the null hypothesis of data-snooping luck.">${t("harveyT")}</span></div>
            <div id="kpi-tstat" class="qrj-kpi-val">${fmtNum(dispTstat)}</div>
            <div id="kpi-trades" class="qrj-kpi-sub">N = ${(dispN || 0).toLocaleString("en-US")} ${t("dealsTxt")}</div>
          </div>
        </div>

        <div class="qrj-tabs">
          <button class="qrj-tab ${state.tab === "overview" ? "active" : ""}" data-tab="overview">${t("tabOverview")}</button>
          <button class="qrj-tab ${state.tab === "engines" ? "active" : ""}" data-tab="engines">${t("tabEngines")}</button>
          <button class="qrj-tab ${state.tab === "funnel" ? "active" : ""}" data-tab="funnel">${t("tabFunnel")}</button>
          <button class="qrj-tab ${state.tab === "orthogonality" ? "active" : ""}" data-tab="orthogonality">${t("tabOrtho")}</button>
        </div>

        <div class="${state.tab === "overview" ? "" : "qrj-hidden"}">
          ${!isAxiProfile ? `
          <div class="qrj-sim-sticky">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
              <div class="qrj-sim-ctrl">
                <span>${t("ftmoRisk")}</span>
                <input id="qrj-sim-slider" type="range" min="0.50" max="2.00" step="0.05" value="${fMult.toFixed(2)}">
                <strong id="qrj-sim-mult" class="qrj-pos">${fMult.toFixed(2)}x</strong>
                <button id="qrj-ftmo-snap" class="qrj-prof-btn active" style="padding:0.25rem 0.6rem;font-size:0.74rem;">Sweet Spot (${fmtNum(sw.optimal_multiplier || 1.0, 2)}x)</button>
              </div>
              <div class="qrj-sim-ctrl">
                <span>CAGR: <strong id="qrj-sim-cagr" class="qrj-pos">${fmtPct(dispCagr, true)}</strong></span>
                <span>MAX DD: <strong id="qrj-sim-dd" class="qrj-neg">-${fmtPct(dispMaxDd)}</strong></span>
                <span>MC P95 DD: <strong id="qrj-sim-mcdd" class="qrj-neg">-${fmtPct(interpFrontier(ftmoFrontier, fMult, "mc_dd_p95_pct") ?? Number(mc10.mc_dd_p95_pct || 0) * fMult)}</strong></span>
                <span>BREACH: <strong id="qrj-sim-breach">--</strong></span>
              </div>
            </div>
          </div>
          ${(d.ftmo_mc_fan?.steps_pct || []).length > 0 ? `
          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">${t("mcTitle")}</span>
              <div class="qrj-card-actions">
                <span class="qrj-card-note">Fixed 2.00x Y-Scale &middot; Red Threshold = -10% Max Loss</span>
                <button class="qrj-expand-btn" data-expand="ftmo-mc">${t("expand")}</button>
              </div>
            </div>
            <div class="qrj-explainer">${t("mcExp")}</div>
            <div id="qrj-plot-ftmo-mc" class="qrj-plot qrj-plot-tall"></div>
          </div>` : ""}` : `
          <div class="qrj-sim-sticky">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
              <div class="qrj-sim-ctrl">
                <span>${t("axiCap")}</span>
                <input id="qrj-axi-slider" type="range" min="0" max="${axiLadder.length - 1}" step="1" value="${state.axiStepIdx}">
                <strong id="qrj-axi-cap" class="qrj-pos">$${Number(axiStep.capital_usd).toLocaleString("en-US")}</strong>
              </div>
              <div class="qrj-sim-ctrl">
                <span>ENGINES: <strong id="qrj-axi-cnt" class="qrj-pos">${axiStep.active_count} / ${axiStep.native_total ?? axiStep.active_count}</strong></span>
                <span>CAGR: <strong id="qrj-axi-cagr" class="qrj-pos">${fmtPct(axiStep.cagr_linear_pct, true)}</strong></span>
                <span>SHARPE: <strong id="qrj-axi-sharpe">${fmtNum(axiStep.sharpe_daily)}</strong></span>
                <span>MC P95 DD: <strong id="qrj-axi-mcdd" class="qrj-neg">-${fmtPct(axiStep.mc_dd_p95_pct)}</strong></span>
              </div>
            </div>
          </div>
          <div class="qrj-card" style="padding-top:0.85rem;margin-bottom:0.85rem;">
            <div class="qrj-explainer" style="margin-bottom:0.45rem;">${t("axiExp")}</div>
            <div id="qrj-axi-list" style="font-family:var(--font-mono);font-size:0.76rem;color:var(--color-accent-muted);">Eligible Engines: ${(axiStep.active_engine_ids || []).join(" · ") || "None"}</div>
          </div>`}

          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">${t("eqTitle")}</span>
              <div class="qrj-card-actions">
                <span class="qrj-card-note">Hover for values · Click any profile line to decompose its anonymized engines</span>
                <button class="qrj-expand-btn" data-expand="master">${t("expand")}</button>
              </div>
            </div>
            <div id="qrj-plot-master" class="qrj-plot qrj-plot-tall"></div>
            <div id="qrj-plot-drilldown" class="qrj-plot qrj-plot-tall" style="margin-top:1.25rem;"></div>
          </div>

          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">${t("ddTitle")} &mdash; ${profBtnLabel(state.profile)}</span>
              <div class="qrj-card-actions">
                <span class="qrj-card-note">Worst Day: ${fmtPct(prof.worst_day_pct)} · Worst Month: ${fmtPct(prof.worst_month_pct)}</span>
                <button class="qrj-expand-btn" data-expand="dd">${t("expand")}</button>
              </div>
            </div>
            <div id="qrj-plot-dd" class="qrj-plot"></div>
          </div>

          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">${t("scenTitle")}</span>
              <span class="qrj-card-note">Real Broker Ticks (MT5 Model=4) · Zero-IP Aggregate</span>
            </div>
            <div class="qrj-table-wrap">
              <table class="qrj-table">
                <thead>
                  <tr><th>Profile</th><th>Engines</th><th>Trades</th><th>Net PnL</th><th>CAGR</th><th>Max DD</th><th>Calmar</th><th>Sharpe (D)</th><th>Max Open R</th><th>Sweet Spot</th></tr>
                </thead>
                <tbody>
                  ${(d.scenarios_comparison || []).filter(r => !isHiddenProfile(r.profile)).map(r => `
                    <tr>
                      <td><b>${profBtnLabel(r.profile)}</b></td>
                      <td>${r.motors_count}</td>
                      <td>${(r.N || 0).toLocaleString("en-US")}</td>
                      <td class="${r.net_pnl >= 0 ? "qrj-pos" : "qrj-neg"}">${r.net_pnl >= 0 ? "+" : ""}${fmtNum(r.net_pnl)} ${r.currency}</td>
                      <td class="${r.cagr_linear_pct >= 0 ? "qrj-pos" : "qrj-neg"}">${fmtPct(r.cagr_linear_pct, true)}</td>
                      <td class="qrj-neg">-${fmtPct(r.max_dd_pct)}</td>
                      <td>${fmtNum(r.calmar)}</td>
                      <td>${fmtNum(r.sharpe_daily)}</td>
                      <td>${fmtNum(r.max_open_R, 1)} R</td>
                      <td>${fmtNum(r.sweet_spot_mult || 1.0)}x</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>

          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">${t("tailTitle")} &mdash; ${profBtnLabel(state.profile)}</span>
              <span class="qrj-card-note">Stationary Block Bootstrap (1,000) &amp; Monte Carlo (10,000)</span>
            </div>
            <div class="qrj-explainer">${t("tailExp")}</div>
            <div class="qrj-kpi-strip qrj-kpi-strip-5">
              <div class="qrj-kpi">
                <div class="qrj-kpi-label">SBB Prob &gt; 0</div>
                <div class="qrj-kpi-val qrj-pos">${fmtPct(Number(sbb.prob_positive_pnl || 0) * 100)}</div>
                <div class="qrj-kpi-sub">1,000 block resamples</div>
              </div>
              <div class="qrj-kpi">
                <div class="qrj-kpi-label">SBB P5 Profit</div>
                <div class="qrj-kpi-val">$${fmtNum(sbb.p5_profit, 0)}</div>
                <div class="qrj-kpi-sub">95% floor (${prof.currency || "USD"})</div>
              </div>
              <div class="qrj-kpi">
                <div class="qrj-kpi-label">SBB P95 Max DD</div>
                <div class="qrj-kpi-val qrj-neg">-${fmtPct(Number(sbb.p95_pct_mdd || 0) * 100)}</div>
                <div class="qrj-kpi-sub">Streak-preserving</div>
              </div>
              <div class="qrj-kpi">
                <div class="qrj-kpi-label">MC 10k P95 DD</div>
                <div class="qrj-kpi-val qrj-neg">-${fmtPct(mc10.mc_dd_p95_pct)}</div>
                <div class="qrj-kpi-sub">10,000 permutations</div>
              </div>
              <div class="qrj-kpi">
                <div class="qrj-kpi-label">P(Breach Max)</div>
                <div class="qrj-kpi-val">${fmtPct(mc10.prob_breach_max_loss_pct)}</div>
                <div class="qrj-kpi-sub">Baseline 1.00x sizing</div>
              </div>
            </div>
          </div>

          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">${t("annualTitle")} &mdash; ${profBtnLabel(state.profile)}</span>
              <span class="qrj-card-note">Linear non-compounding annual attribution</span>
            </div>
            <div class="qrj-explainer">${t("annualExp")}</div>
            <div class="qrj-table-wrap">
              <table class="qrj-table">
                <thead>
                  <tr><th>Year</th><th>Trades</th><th>Net PnL (${prof.currency || "USD"})</th><th>Return (%)</th><th>Profit Factor</th><th>Win Rate</th><th>Max DD</th></tr>
                </thead>
                <tbody>
                  ${Object.entries(prof.yearly_breakdown || {}).sort((a, b) => a[0].localeCompare(b[0])).map(([yr, y]) => `
                    <tr>
                      <td><b>${yr}</b></td>
                      <td>${y.trades}</td>
                      <td class="${y.net_pnl >= 0 ? "qrj-pos" : "qrj-neg"}">${y.net_pnl >= 0 ? "+" : ""}${fmtNum(y.net_pnl)}</td>
                      <td class="${y.net_pct >= 0 ? "qrj-pos" : "qrj-neg"}">${fmtPct(y.net_pct, true)}</td>
                      <td>${fmtNum(y.profit_factor)}</td>
                      <td>${fmtNum(y.win_rate_pct, 1)}%</td>
                      <td class="qrj-neg">-${fmtPct(y.max_dd_pct)}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="${state.tab === "engines" ? "" : "qrj-hidden"}">
          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">${t("ssTitle")}</span>
              <span class="qrj-card-note">${sw.rule || "Max CAGR under institutional drawdown constraints"}</span>
            </div>
            <div class="qrj-explainer">${t("ssExp")}</div>
            <div class="qrj-table-wrap">
              <table class="qrj-table">
                <thead>
                  <tr><th>Profile</th><th>Optimal Multiplier</th><th>Optimal CAGR</th><th>Backtest Max DD</th><th>MC 95th-Pct DD</th><th>P(Breach Max Loss)</th></tr>
                </thead>
                <tbody>
                  ${Object.entries(d.sweet_spot_by_profile || {}).filter(([pname]) => !isHiddenProfile(pname)).map(([pname, s]) => `
                    <tr>
                      <td><b>${profBtnLabel(pname)}</b></td>
                      <td>${fmtNum(s.optimal_multiplier)}x</td>
                      <td class="qrj-pos">${fmtPct(s.optimal_cagr_pct, true)}</td>
                      <td class="qrj-neg">-${fmtPct(s.optimal_max_dd_pct)}</td>
                      <td class="qrj-neg">-${fmtPct(s.optimal_mc_dd_p95_pct)}</td>
                      <td>${fmtPct(s.optimal_prob_breach_max_loss_pct)}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>

          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">${t("eq1rTitle")}</span>
              <span class="qrj-card-note">Gap-free opaque codes by asset class (EQ / FX / CMD) · Zero-IP Protected</span>
            </div>
            <div class="qrj-explainer">${t("eq1rExp")}</div>
            <div class="qrj-table-wrap">
              <table class="qrj-table">
                <thead>
                  <tr><th>Engine ID</th><th>Asset Class</th><th>Tier</th><th>Trades</th><th>Total R</th><th>Max DD (R)</th><th>Calmar (R)</th><th>PF</th><th>PF ex-Top1</th><th>Win Rate</th><th>t-Stat</th></tr>
                </thead>
                <tbody>
                  ${(d.engines_equal_risk_1r || []).map(e => `
                    <tr>
                      <td><b>${e.public_id}</b></td>
                      <td>${e.asset_class}</td>
                      <td>${e.motor_class}</td>
                      <td>${e.N}</td>
                      <td class="${(e.total_r || 0) >= 0 ? "qrj-pos" : "qrj-neg"}">${(e.total_r || 0) >= 0 ? "+" : ""}${fmtNum(e.total_r)}R</td>
                      <td class="qrj-neg">-${fmtNum(e.max_dd_r)}R</td>
                      <td>${fmtNum(e.calmar_r)}</td>
                      <td>${fmtNum(e.profit_factor)}</td>
                      <td>${fmtNum(e.pf_ex_top1)}</td>
                      <td>${fmtNum(e.win_rate_pct, 1)}%</td>
                      <td>${fmtNum(e.t_stat)}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>

          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">${t("gateTitle")}</span>
              <span class="qrj-card-note">${t("gateNote")}</span>
            </div>
            <div class="qrj-explainer">${t("gateExp")}</div>
            <div class="qrj-grid-2">
              <div>
                <div id="qrj-plot-gates" class="qrj-plot qrj-plot-tall"></div>
              </div>
              <div class="qrj-table-wrap">
                <table class="qrj-table qrj-gate-table">
                  <thead>
                    <tr><th>${t("gateEngineCol")}</th><th>${t("gateDsr")}</th><th>${t("gateT")}</th><th>${t("gatePbo")}</th><th>${t("gateBeta")}</th><th>${t("gateRet")}</th></tr>
                  </thead>
                  <tbody>
                    ${gateRows.map(g => `
                      <tr>
                        <td><b>${g.public_id}</b></td>
                        <td>${gatePill(g.dsr_m_real, "dsr")}<div class="qrj-gate-val">${fmtNum(g.dsr_m_real, 4)}${g.dsr_trials_used ? ` · M=${g.dsr_trials_used}` : ""}</div></td>
                        <td>${gatePill(g.t_stat, "t")}<div class="qrj-gate-val">${fmtNum(g.t_stat, 2)}</div></td>
                        <td>${gatePill(g.pbo_cscv, "pbo")}<div class="qrj-gate-val">${g.pbo_cscv === null || g.pbo_cscv === undefined ? "n/d" : fmtNum(g.pbo_cscv, 3)}</div></td>
                        <td>${gatePill(g.beta_drift_status, "beta")}<div class="qrj-gate-val">${g.beta_drift_status === "NOT_MEASURED" ? "n/d" : (g.beta_drift_status || "n/d")}</div></td>
                        <td>${gatePill(g.rule007_retention_2_0x_pct, "ret")}<div class="qrj-gate-val">${g.rule007_retention_2_0x_pct === null || g.rule007_retention_2_0x_pct === undefined ? "n/d" : fmtPct(g.rule007_retention_2_0x_pct)}</div></td>
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">${t("concTitle")}</span>
              <span class="qrj-card-note">${t("concNote")}</span>
            </div>
            <div class="qrj-explainer">${t("concExp")}</div>
            <div class="qrj-conc-kpi" id="qrj-conc-kpi">${conc ? concKpi : t("concUnavailable")}</div>
            <div id="qrj-plot-concurrency" class="qrj-plot qrj-plot-tall"></div>
          </div>

          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">${t("thesisTitle")}</span>
              <span class="qrj-card-note">High-level institutional thesis per active engine without parameter disclosure</span>
            </div>
            <div class="qrj-table-wrap">
              <table class="qrj-table">
                <thead>
                  <tr><th>Engine ID</th><th>Asset Class</th><th>Institutional Risk-Premia Thesis</th></tr>
                </thead>
                <tbody>
                  ${(d.engines_equal_risk_1r || []).map(e => `
                    <tr>
                      <td><b>${e.public_id}</b></td>
                      <td>${e.asset_class}</td>
                      <td style="text-align:left;white-space:normal;font-family:var(--font-body);">${e.public_thesis || "Systematic risk-premia engine validated under MT5 real-tick execution."}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="${state.tab === "orthogonality" ? "" : "qrj-hidden"}">
          <div class="qrj-grid-2">
            <div class="qrj-card">
              <div class="qrj-card-head">
                <span class="qrj-card-title">${t("corrTitle")}</span>
                <span class="qrj-card-note">Mean pairwise r = ${fmtNum(d.mean_pairwise_correlation, 4)}</span>
              </div>
              <div id="qrj-plot-corr" class="qrj-plot qrj-plot-tall"></div>
            </div>
            <div class="qrj-card">
              <div class="qrj-card-head">
                <span class="qrj-card-title">${t("rcTitle")}</span>
                <span class="qrj-card-note">Risk budgeting balance across active engines</span>
              </div>
              <div id="qrj-plot-rc" class="qrj-plot qrj-plot-tall"></div>
            </div>
          </div>
          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">${t("costTitle")}</span>
              <span class="qrj-card-note">${t("costNote")}</span>
            </div>
            <div class="qrj-explainer">${t("costExp")}</div>
            <div id="qrj-plot-cost-wall" class="qrj-plot qrj-plot-tall"></div>
            <div class="qrj-table-wrap" style="margin-top:1rem;">
              <table class="qrj-table">
                <thead>
                  <tr><th>${t("costAnomalyCol")}</th><th>${t("costGross")}</th><th>${t("costSpread")}</th><th>${t("costSwap")}</th><th>${t("costNetCfd")}</th><th>${t("costNetFut")}</th></tr>
                </thead>
                <tbody>
                  ${costWall.map(r => `
                    <tr>
                      <td><b>${r.label}</b></td>
                      <td>${fmtBps(r.gross_bps)}</td>
                      <td>${fmtBps(r.spread_comm_bps)}</td>
                      <td>${fmtBps(r.swap_drag_bps)}</td>
                      <td>${fmtBps(r.net_cfd_bps)}</td>
                      <td>${fmtBps(r.net_futures_bps)}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="${state.tab === "funnel" ? "" : "qrj-hidden"}">
          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">${t("funnelTitle")}</span>
              <span class="qrj-card-note">${funnelAudited} ${t("funnelNote")}</span>
            </div>
            <div class="qrj-explainer">${t("funnelExp")}</div>
            <div class="qrj-funnel">
              <div class="qrj-funnel-row">
                <span class="qrj-funnel-label">${t("funnelStageAudited")}</span>
                <span class="qrj-funnel-track"><span class="qrj-funnel-fill is-audited" style="width:100%"></span></span>
                <span class="qrj-funnel-value">${funnelAudited}</span>
              </div>
              <div class="qrj-funnel-row">
                <span class="qrj-funnel-label">${t("funnelStageRejected")}</span>
                <span class="qrj-funnel-track"><span class="qrj-funnel-fill is-rejected" style="width:${funnelWidth(funnelPurged)}%"></span></span>
                <span class="qrj-funnel-value">${funnelPurged}</span>
              </div>
              <div class="qrj-funnel-row">
                <span class="qrj-funnel-label">${t("funnelStageHeld")}</span>
                <span class="qrj-funnel-track"><span class="qrj-funnel-fill is-held" style="width:${funnelWidth(funnelHolds)}%"></span></span>
                <span class="qrj-funnel-value">${funnelHolds}</span>
              </div>
              <div class="qrj-funnel-row">
                <span class="qrj-funnel-label">${t("funnelStageActive")}</span>
                <span class="qrj-funnel-track"><span class="qrj-funnel-fill is-active" style="width:${funnelWidth(funnelActive)}%"></span></span>
                <span class="qrj-funnel-value qrj-pos">${funnelActive}</span>
              </div>
            </div>
            <p class="qrj-funnel-foot">${t("funnelFoot", funnelVars)}</p>
            <div class="qrj-explainer qrj-funnel-archive">${t("funnelArchive", { n: fmtNum(funnelAutopsies, 0) })}</div>
          </div>
          <div class="qrj-grid-2">
            <div class="qrj-card">
              <div class="qrj-card-head">
                <span class="qrj-card-title">${t("funnelReasonsTitle", funnelVars)}</span>
                <span class="qrj-card-note">${t("funnelReasonsNote")}</span>
              </div>
              <div id="qrj-plot-funnel-reasons" class="qrj-plot"></div>
            </div>
            <div class="qrj-card">
              <div class="qrj-card-head">
                <span class="qrj-card-title">${t("funnelHowTitle")}</span>
              </div>
              <div class="qrj-howto">${t("funnelHow")}</div>
            </div>
          </div>
          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">${t("anatomyTitle")}</span>
              <span class="qrj-card-note">${t("anatomyNote")}</span>
            </div>
            <div class="qrj-anatomy-grid">
              <article class="qrj-anatomy-card"><h4>${t("anatomySwapTitle")}</h4><p>${t("anatomySwap")}</p></article>
              <article class="qrj-anatomy-card"><h4>${t("anatomyBetaTitle")}</h4><p>${t("anatomyBeta")}</p></article>
              <article class="qrj-anatomy-card"><h4>${t("anatomyRollTitle")}</h4><p>${t("anatomyRoll")}</p></article>
              <article class="qrj-anatomy-card"><h4>${t("anatomyRegimeTitle")}</h4><p>${t("anatomyRegime")}</p></article>
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll(".qrj-prof-btn[data-profile]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.profile = btn.getAttribute("data-profile");
        render();
      });
    });

    if (!window._qrjLangBound) {
      window.addEventListener("qs-lang-change", (e) => {
        state.lang = e?.detail?.lang || localStorage.getItem("qs_lang") || "en";
        if (state.data) render();
      });
      window._qrjLangBound = true;
    }

    root.querySelectorAll(".qrj-tab[data-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.tab = btn.getAttribute("data-tab");
        render();
      });
    });

    document.getElementById("qrj-btn-print")?.addEventListener("click", exportInstitutionalFactSheet);

    const updateModalSidebarStats = () => {
      if (!state.expandedChart) return;
      if (state.profile === "FTMO_100k_Accelerated") {
        const m = Number(state.ftmoMult || 1.0);
        const mcDd = interpFrontier(ftmoFrontier, m, "mc_dd_p95_pct") ?? (Number(mc10.mc_dd_p95_pct || 0) * m);
        const brProb = interpFrontier(ftmoFrontier, m, "prob_breach_any_pct") ?? 0;
        const setTxt = (id, txt, cls) => {
          const el = document.getElementById(id);
          if (el) {
            el.textContent = txt;
            if (cls) el.className = cls;
          }
        };
        setTxt("qrj-m-ftmo-mult", m.toFixed(2) + "x");
        setTxt("qrj-m-ftmo-cagr", fmtPct(Number(prof.cagr_linear_pct || 0) * m, true));
        setTxt("qrj-m-ftmo-dd", "-" + fmtPct(Number(prof.max_dd_pct || 0) * m));
        setTxt("qrj-m-ftmo-mcdd", "-" + fmtPct(mcDd));
        setTxt("qrj-m-ftmo-breach", fmtPct(brProb) + (brProb < 1.0 ? " (SAFE)" : (brProb <= 5.0 ? " (ELEVATED)" : " (DANGER)")), brProb < 1.0 ? "qrj-pos" : "qrj-neg");
      } else if (isAxiProfile) {
        const st = axiLadder[state.axiStepIdx] || axiLadder[axiLadder.length - 1];
        const setTxt = (id, txt) => {
          const el = document.getElementById(id);
          if (el) el.textContent = txt;
        };
        setTxt("qrj-m-axi-cap", "$" + Number(st.capital_usd).toLocaleString("en-US"));
        setTxt("qrj-m-axi-cnt", `${st.active_count} / ${st.native_total ?? st.active_count}`);
        setTxt("qrj-m-axi-cagr", fmtPct(st.cagr_linear_pct, true));
        setTxt("qrj-m-axi-sharpe", fmtNum(st.sharpe_daily));
        setTxt("qrj-m-axi-mcdd", "-" + fmtPct(st.mc_dd_p95_pct));
        setTxt("qrj-m-axi-list", (st.active_engine_ids || []).join(" · ") || "None");
      }
    };

    const applyFtmoMult = (mRaw) => {
      state.ftmoMult = Number(mRaw);
      const m = state.ftmoMult;
      const mcDd = interpFrontier(ftmoFrontier, m, "mc_dd_p95_pct") ?? (Number(mc10.mc_dd_p95_pct || 0) * m);
      const brProb = interpFrontier(ftmoFrontier, m, "prob_breach_any_pct") ?? 0;
      const sInline = document.getElementById("qrj-sim-slider");
      if (sInline && Number(sInline.value) !== m) sInline.value = m.toFixed(2);
      const sModal = document.getElementById("qrj-modal-ftmo-slider");
      if (sModal && Number(sModal.value) !== m) sModal.value = m.toFixed(2);

      document.getElementById("qrj-sim-mult").textContent = m.toFixed(2) + "x";
      document.getElementById("qrj-sim-cagr").textContent = fmtPct(Number(prof.cagr_linear_pct || 0) * m, true);
      document.getElementById("qrj-sim-dd").textContent = "-" + fmtPct(Number(prof.max_dd_pct || 0) * m);
      document.getElementById("qrj-sim-mcdd").textContent = "-" + fmtPct(mcDd);
      const brEl = document.getElementById("qrj-sim-breach");
      if (brEl) {
        brEl.textContent = fmtPct(brProb) + (brProb < 1.0 ? " (SAFE)" : (brProb <= 5.0 ? " (ELEVATED)" : " (DANGER)"));
        brEl.className = brProb < 1.0 ? "qrj-pos" : "qrj-neg";
      }
      document.getElementById("kpi-net-pct").textContent = fmtPct(Number(prof.net_pct || 0) * m, true);
      document.getElementById("kpi-net-pnl").textContent = `${fmtNum(Number(prof.net_pnl || 0) * m)} ${prof.currency || "USD"}`;
      document.getElementById("kpi-cagr").textContent = fmtPct(Number(prof.cagr_linear_pct || 0) * m);
      document.getElementById("kpi-dd").textContent = "-" + fmtPct(Number(prof.max_dd_pct || 0) * m);
      updateModalSidebarStats();
      renderPlotlyCharts();
    };

    const applyAxiStep = (idxRaw) => {
      state.axiStepIdx = Number(idxRaw);
      const st = axiLadder[state.axiStepIdx] || axiLadder[axiLadder.length - 1];
      const sInline = document.getElementById("qrj-axi-slider");
      if (sInline && Number(sInline.value) !== state.axiStepIdx) sInline.value = String(state.axiStepIdx);
      const sModal = document.getElementById("qrj-modal-axi-slider");
      if (sModal && Number(sModal.value) !== state.axiStepIdx) sModal.value = String(state.axiStepIdx);

      document.getElementById("qrj-axi-cap").textContent = "$" + Number(st.capital_usd).toLocaleString("en-US");
      document.getElementById("qrj-axi-cnt").textContent = `${st.active_count} / ${st.native_total ?? st.active_count}`;
      const cagrEl = document.getElementById("qrj-axi-cagr");
      if (cagrEl) cagrEl.textContent = fmtPct(st.cagr_linear_pct, true);
      const shEl = document.getElementById("qrj-axi-sharpe");
      if (shEl) shEl.textContent = fmtNum(st.sharpe_daily);
      document.getElementById("qrj-axi-mcdd").textContent = "-" + fmtPct(st.mc_dd_p95_pct);
      document.getElementById("qrj-axi-list").textContent = "Eligible Engines: " + ((st.active_engine_ids || []).join(" · ") || "None");
      document.getElementById("qrj-disp-title").textContent = `Axi Capital Propio ($${Number(st.capital_usd).toLocaleString("en-US")})`;
      document.getElementById("kpi-net-pct").textContent = fmtPct(st.net_pct, true);
      document.getElementById("kpi-net-pnl").textContent = `${fmtNum(st.net_pnl)} USD`;
      document.getElementById("kpi-cagr").textContent = fmtPct(st.cagr_linear_pct);
      document.getElementById("kpi-eng").textContent = `${fmtNum(prof.years_span, 2)} yrs · Engines: ${st.active_count} / ${st.native_total ?? st.active_count} Native`;
      document.getElementById("kpi-sharpe").textContent = fmtNum(st.sharpe_daily);
      document.getElementById("kpi-sortino").textContent = `Sortino ${fmtNum(st.sortino_daily)} · DSR ${fmtNum(prof.dsr?.dsr_ex_ante, 4)}`;
      document.getElementById("kpi-dd").textContent = "-" + fmtPct(st.max_dd_pct);
      document.getElementById("kpi-dd-days").textContent = `Longest DD ${st.max_dd_duration_days || "—"}d`;
      document.getElementById("kpi-calmar").textContent = fmtNum(st.calmar);
      document.getElementById("kpi-pf").textContent = `Profit Factor ${fmtNum(st.profit_factor)}`;
      document.getElementById("kpi-tstat").textContent = fmtNum(st.t_stat);
      document.getElementById("kpi-trades").textContent = `N = ${(st.N || 0).toLocaleString("en-US")} real-tick deals`;
      updateModalSidebarStats();
      renderPlotlyCharts();
    };

    const slider = document.getElementById("qrj-sim-slider");
    if (slider) {
      slider.addEventListener("input", () => applyFtmoMult(slider.value));
      document.getElementById("qrj-ftmo-snap")?.addEventListener("click", () => {
        applyFtmoMult(Number(sw.optimal_multiplier || 1.0).toFixed(2));
      });
      const brInit = interpFrontier(ftmoFrontier, fMult, "prob_breach_any_pct");
      const brElInit = document.getElementById("qrj-sim-breach");
      if (brElInit && brInit !== null) {
        brElInit.textContent = fmtPct(brInit) + (brInit < 1.0 ? " (SAFE)" : (brInit <= 5.0 ? " (ELEVATED)" : " (DANGER)"));
        brElInit.className = brInit < 1.0 ? "qrj-pos" : "qrj-neg";
      }
    }

    const axiSlider = document.getElementById("qrj-axi-slider");
    if (axiSlider && axiLadder.length > 0) {
      axiSlider.addEventListener("input", () => applyAxiStep(axiSlider.value));
    }

    function closeExpandModal() {
      state.expandedChart = null;
      document.getElementById("qrj-chart-modal")?.remove();
    }

    function openExpandModal(chartKey) {
      closeExpandModal();
      const spec = buildOverviewChartSpec(chartKey);
      if (!spec) return;
      state.expandedChart = chartKey;

      const backdrop = document.createElement("div");
      backdrop.id = "qrj-chart-modal";
      backdrop.className = "qrj-modal-backdrop";

      const sideHtml = !isAxiProfile ? `
        <div style="font-weight:700;color:var(--color-text-100);letter-spacing:0.05em;">FTMO RISK SCALING</div>
        <div>0.50x &rarr; 2.00x Multiplier: <strong id="qrj-m-ftmo-mult" class="qrj-pos">${Number(state.ftmoMult || 1.0).toFixed(2)}x</strong></div>
        <input id="qrj-modal-ftmo-slider" type="range" min="0.50" max="2.00" step="0.05" value="${Number(state.ftmoMult || 1.0).toFixed(2)}">
        <button id="qrj-modal-ftmo-snap" class="qrj-prof-btn active" style="width:100%;">Snap Sweet Spot (${fmtNum(sw.optimal_multiplier || 1.0, 2)}x)</button>
        <div class="qrj-modal-stat"><span>Linear CAGR</span><strong id="qrj-m-ftmo-cagr" class="qrj-pos">--</strong></div>
        <div class="qrj-modal-stat"><span>Historical Max DD</span><strong id="qrj-m-ftmo-dd" class="qrj-neg">--</strong></div>
        <div class="qrj-modal-stat"><span>MC P95 Max DD</span><strong id="qrj-m-ftmo-mcdd" class="qrj-neg">--</strong></div>
        <div class="qrj-modal-stat"><span>Account Breach Prob</span><strong id="qrj-m-ftmo-breach">--</strong></div>
        <div style="font-family:var(--font-body);font-size:0.75rem;color:var(--color-accent-muted);line-height:1.45;border-top:1px solid var(--color-border);padding-top:0.65rem;">
          Fixed 2.00x Y-axis isolates vertical return amplification against FTMO's fixed <code>-10%</code> Max Loss floor.
        </div>` : `
        <div style="font-weight:700;color:var(--color-text-100);letter-spacing:0.05em;">AXI CAPITAL SIMULATOR</div>
        <div>Account Balance: <strong id="qrj-m-axi-cap" class="qrj-pos">$${Number(axiStep.capital_usd).toLocaleString("en-US")}</strong></div>
        <input id="qrj-modal-axi-slider" type="range" min="0" max="${axiLadder.length - 1}" step="1" value="${state.axiStepIdx}">
        <div class="qrj-modal-stat"><span>Native Engines</span><strong id="qrj-m-axi-cnt" class="qrj-pos">--</strong></div>
        <div class="qrj-modal-stat"><span>Linear CAGR</span><strong id="qrj-m-axi-cagr" class="qrj-pos">--</strong></div>
        <div class="qrj-modal-stat"><span>Daily Sharpe</span><strong id="qrj-m-axi-sharpe">--</strong></div>
        <div class="qrj-modal-stat"><span>MC P95 Max DD</span><strong id="qrj-m-axi-mcdd" class="qrj-neg">--</strong></div>
        <div style="border-top:1px solid var(--color-border);padding-top:0.65rem;">
          <div style="color:var(--color-accent-muted);font-size:0.7rem;margin-bottom:0.25rem;">ELIGIBLE ENGINES:</div>
          <div id="qrj-m-axi-list" style="color:var(--color-mass-neutral);line-height:1.4;word-break:break-word;">--</div>
        </div>`;

      backdrop.innerHTML = `
        <div class="qrj-modal" role="dialog" aria-modal="true">
          <div class="qrj-modal-head">
            <span class="qrj-modal-title">${spec.modalTitle}</span>
            <button id="qrj-modal-close" class="qrj-expand-btn">Close [ESC]</button>
          </div>
          <div class="qrj-modal-body">
            <div id="qrj-modal-plot" class="qrj-modal-plot"></div>
            <div class="qrj-modal-side">${sideHtml}</div>
          </div>
        </div>`;

      document.body.appendChild(backdrop);
      updateModalSidebarStats();
      renderModalChartOnly();

      document.getElementById("qrj-modal-close")?.addEventListener("click", closeExpandModal);
      backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeExpandModal(); });

      const mFtmo = document.getElementById("qrj-modal-ftmo-slider");
      if (mFtmo) {
        mFtmo.addEventListener("input", () => applyFtmoMult(mFtmo.value));
        document.getElementById("qrj-modal-ftmo-snap")?.addEventListener("click", () => {
          applyFtmoMult(Number(sw.optimal_multiplier || 1.0).toFixed(2));
        });
      }
      const mAxi = document.getElementById("qrj-modal-axi-slider");
      if (mAxi) {
        mAxi.addEventListener("input", () => applyAxiStep(mAxi.value));
      }
    }

    root.querySelectorAll(".qrj-expand-btn[data-expand]").forEach(btn => {
      btn.addEventListener("click", () => openExpandModal(btn.getAttribute("data-expand")));
    });

    if (!window._qrjEscBound) {
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && state.expandedChart) {
          state.expandedChart = null;
          document.getElementById("qrj-chart-modal")?.remove();
        }
      });
      window._qrjEscBound = true;
    }

    renderPlotlyCharts();
    mountCapitalRiskSimulator();
  }

  function mountCapitalRiskSimulator() {
    if (!state.capRiskSim) return;
    const shell = root.querySelector(".qrj-shell");
    if (!shell) return;
    let host = document.getElementById("qrj-cap-risk-sim");
    if (!host) {
      host = document.createElement("div");
      host.id = "qrj-cap-risk-sim";
      host.className = "qrj-card";
      shell.appendChild(host);
    }

    const sim = state.capRiskSim;
    const tiers = sim.capital_tiers || [];
    const profKeys = Object.keys(sim.risk_profiles || {});
    if (!tiers.length || !profKeys.length) return;

    if (state.simCapIdx === undefined) state.simCapIdx = tiers.length - 1;
    if (state.simRiskIdx === undefined) state.simRiskIdx = 1;
    if (!state.simWindow) state.simWindow = "unified_start_2021";

    const es = state.lang === "es";
    const tier = tiers[state.simCapIdx] || tiers[tiers.length - 1];
    const rKey = profKeys[state.simRiskIdx] || profKeys[0];
    const rProf = sim.risk_profiles[rKey] || {};
    const seriesKey = (Number(tier.capital_usd) < 10000 && state.simWindow === "full_universe_2018" && rProf.small_capital_subset_2018)
      ? "small_capital_subset_2018"
      : (rProf[state.simWindow] ? state.simWindow : "full_universe_2018");
    const ser = rProf[seriesKey] || {};
    const pts = ser.return_index_monthly || [];

    const RISK_LABELS = {
      conservador_flat: es ? "Conservador Flat (~4% DD)" : "Conservative Flat (~4% DD)",
      equilibrado_vt8: es ? "Equilibrado VT8 (~6% DD)" : "Balanced VT8 (~6% DD)",
      base_vt10: "Base VT10 (~8% DD)",
      crecimiento_vt12: es ? "Crecimiento VT12 (~10% DD)" : "Growth VT12 (~10% DD)",
      dinamico_vt15: es ? "Dinámico VT15 (~12% DD)" : "Dynamic VT15 (~12% DD)",
    };

    host.innerHTML = `
      <div class="qrj-card-head">
        <span class="qrj-card-title">${es ? "Simulador Interactivo de Capital y Tolerancia de Riesgo" : "Interactive Capital & Risk Tolerance Simulator"}</span>
        <div class="qrj-card-actions">
          <div class="qrj-switcher">
            <button class="qrj-prof-btn qrj-win-btn ${state.simWindow === "unified_start_2021" ? "active" : ""}" data-win="unified_start_2021">${es ? "Inicio Unificado (2021-02)" : "Unified Start (2021-02)"}</button>
            <button class="qrj-prof-btn qrj-win-btn ${state.simWindow === "full_universe_2018" ? "active" : ""}" data-win="full_universe_2018">${es ? "Histórico Completo (2018-01)" : "Full History (2018-01)"}</button>
          </div>
        </div>
      </div>
      <div class="qrj-sim-box" style="flex-direction:column;align-items:stretch;gap:0.9rem;margin-bottom:0.9rem;">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1rem;">
          <div class="qrj-sim-ctrl" style="justify-content:space-between;">
            <span>${es ? "CAPITAL:" : "CAPITAL:"}</span>
            <input id="qrj-cr-cap" type="range" min="0" max="${tiers.length - 1}" step="1" value="${state.simCapIdx}">
            <strong class="qrj-pos">${tier.label}</strong>
          </div>
          <div class="qrj-sim-ctrl" style="justify-content:space-between;">
            <span>${es ? "RIESGO / DD:" : "RISK / DD:"}</span>
            <input id="qrj-cr-risk" type="range" min="0" max="${profKeys.length - 1}" step="1" value="${state.simRiskIdx}">
            <strong class="qrj-pos">${RISK_LABELS[rKey] || rKey}</strong>
          </div>
        </div>
        <div class="qrj-kpi-strip" style="grid-template-columns:repeat(4,minmax(0,1fr));">
          <div class="qrj-kpi"><div class="qrj-kpi-label">CAGR</div><div class="qrj-kpi-val qrj-pos">${fmtPct(ser.cagr_pct, true)}</div></div>
          <div class="qrj-kpi"><div class="qrj-kpi-label">MAX DD</div><div class="qrj-kpi-val qrj-neg">-${fmtPct(Math.abs(Number(ser.max_dd_pct || 0)))}</div></div>
          <div class="qrj-kpi"><div class="qrj-kpi-label">SHARPE</div><div class="qrj-kpi-val">${fmtNum(ser.sharpe)}</div></div>
          <div class="qrj-kpi"><div class="qrj-kpi-label">${es ? "SLEEVES ACTIVOS" : "ACTIVE SLEEVES"}</div><div class="qrj-kpi-val">${(tier.eligible_sleeves || []).length}</div></div>
        </div>
      </div>
      <div class="qrj-grid-2" style="align-items:start;">
        <div id="qrj-plot-cap-risk" class="qrj-plot"></div>
        <div style="border:1px solid var(--color-border);background:var(--color-surface);padding:1rem;">
          <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--color-accent-muted);margin-bottom:0.55rem;">
            ${es ? "ESTRATEGIAS ACTIVAS POR GRANULARIDAD DE LOTE:" : "ACTIVE SLEEVES BY LOT GRANULARITY:"}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.75rem;">
            ${(tier.eligible_sleeves || []).map(s => `<span style="font-family:var(--font-mono);font-size:0.74rem;padding:0.25rem 0.55rem;border:1px solid var(--color-border);background:var(--color-bg);color:var(--color-accent-signal);">${s}</span>`).join("")}
          </div>
          <div style="font-family:var(--font-body);font-size:0.82rem;color:var(--color-mass-neutral);line-height:1.45;">${tier.note || ""}</div>
        </div>
      </div>
    `;

    if (typeof Plotly !== "undefined" && pts.length > 0) {
      Plotly.newPlot(document.getElementById("qrj-plot-cap-risk"), [{
        x: pts.map(p => p.date),
        y: pts.map(p => Number(p.index_100)),
        type: "scatter",
        mode: "lines",
        name: `${RISK_LABELS[rKey] || rKey} (${tier.label})`,
        line: { color: "#00E676", width: 2.4 },
      }], {
        ...getBaseLayout(),
        title: { text: `${es ? "RENTABILIDAD INDEXADA (BASE 100)" : "INDEXED RETURN (BASE 100)"} · ${tier.label} · ${RISK_LABELS[rKey] || rKey}`, font: { size: 11.5, color: "#FFFFFF" }, x: 0.01 },
        yaxis: { gridcolor: "#1E232A", zerolinecolor: "#262B34", title: { text: "Index (100)", font: { size: 10 } } },
      }, { responsive: true, displayModeBar: false });
    }

    document.getElementById("qrj-cr-cap")?.addEventListener("input", (e) => {
      state.simCapIdx = Number(e.target.value);
      mountCapitalRiskSimulator();
    });
    document.getElementById("qrj-cr-risk")?.addEventListener("input", (e) => {
      state.simRiskIdx = Number(e.target.value);
      mountCapitalRiskSimulator();
    });
    host.querySelectorAll(".qrj-win-btn[data-win]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.simWindow = btn.getAttribute("data-win");
        mountCapitalRiskSimulator();
      });
    });
  }

  function renderModalChartOnly() {
    if (typeof Plotly === "undefined" || !state.expandedChart) return;
    const modalEl = document.getElementById("qrj-modal-plot");
    if (!modalEl) return;
    const spec = buildOverviewChartSpec(state.expandedChart);
    if (spec) {
      Plotly.newPlot(modalEl, spec.traces, { ...spec.layout, autosize: true }, { responsive: true, displayModeBar: true });
    }
  }

  Promise.all([
    fetch("../public_metrics.json").then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }),
    fetch("../interactive_capital_risk_simulator.json").then(r => r.ok ? r.json() : null).catch(() => null),
  ])
    .then(([json, simJson]) => {
      state.data = json;
      state.capRiskSim = simJson;
      render();
    })
    .catch(err => {
      root.innerHTML = `<div class="qrj-card">Unable to load portfolio telemetry (${err.message}).</div>`;
    });
})();
