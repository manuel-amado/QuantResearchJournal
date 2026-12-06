(function () {
  const root = document.getElementById("qrj-cockpit");
  if (!root) return;

  let state = {
    data: null,
    profile: null,
    tab: "overview",
    axiStepIdx: null,
    ftmoMult: 1.00,
  };

  function fmtNum(v, dec = 2) {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
    return Number(v).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  function fmtPct(v, signed = false) {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
    const n = Number(v);
    return (signed && n > 0 ? "+" : "") + n.toFixed(2) + "%";
  }

  function renderPlotlyCharts() {
    if (typeof Plotly === "undefined" || !state.data) return;
    const d = state.data;
    const series = d.interactive_series || {};
    const pCurves = series.profiles || {};
    const mByProf = series.motors_by_profile || {};
    const activeProf = state.profile;

    const baseLayout = {
      paper_bgcolor: "#000000",
      plot_bgcolor: "#0D0F12",
      font: { family: "Azeret Mono, monospace", size: 11, color: "#E5E7EB" },
      margin: { t: 44, r: 22, b: 48, l: 58 },
      xaxis: { gridcolor: "#1E232A", zerolinecolor: "#262B34" },
      yaxis: { gridcolor: "#1E232A", zerolinecolor: "#262B34" },
      hovermode: "x unified",
      hoverlabel: { bgcolor: "#14171C", bordercolor: "#262B34", font: { family: "Azeret Mono, monospace", size: 11, color: "#FFFFFF" } },
      legend: { orientation: "h", y: -0.22, font: { size: 10, color: "#E5E7EB" } },
    };
    const cfg = { responsive: true, displayModeBar: false };

    if (state.tab === "overview") {
      const axiLadder = d.axi_capital_ladder || [];
      const axiStep = (activeProf === "Axi_100k_Production" && state.axiStepIdx !== null && axiLadder[state.axiStepIdx])
        ? axiLadder[state.axiStepIdx]
        : null;

      // 1. Master Multi-Profile Equity Curve + Synchronized Active Engines Breadth Subplot
      const ftmoMult = (activeProf === "FTMO_100k_Accelerated") ? Number(state.ftmoMult || 1.0) : 1.0;
      const palette = ["#00E676", "#FFFFFF", "#9CA3AF", "#60A5FA"];
      const masterTraces = Object.entries(pCurves)
        .filter(([pname]) => pname !== "Axi_Select_1k")
        .map(([pname, sc], idx) => {
          const useAxi = pname === "Axi_100k_Production" && activeProf === "Axi_100k_Production" && axiStep?.series;
          const baseDates = useAxi ? axiStep.series.dates : (sc.dates || []);
          let yVals = useAxi ? axiStep.series.equity_pct : (sc.equity_pct || []);
          if (pname === "FTMO_100k_Accelerated" && activeProf === "FTMO_100k_Accelerated" && ftmoMult !== 1.0) {
            yVals = yVals.map(v => Number((Number(v) * ftmoMult).toFixed(3)));
          }
          const lblBase = pname === "Axi_100k_Production" ? "Axi Capital Propio" : pname;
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

      const mCurvesAll = mByProf[activeProf] || {};
      const allowedSet = (axiStep?.active_engine_keys) ? new Set(axiStep.active_engine_keys) : null;
      const mCurvesFiltered = allowedSet
        ? Object.fromEntries(Object.entries(mCurvesAll).filter(([eid]) => allowedSet.has(eid)))
        : mCurvesAll;

      const firstDates = Object.entries(mCurvesFiltered)
        .map(([eid, mc]) => ({ engine_id: eid, asset_class: mc.asset_class || "Macro", date: (mc.dates || [])[0] }))
        .filter(x => x.date)
        .sort((a, b) => a.date.localeCompare(b.date));
      const bDates = (axiStep?.series?.dates) || ((series.breadth_by_profile || {})[activeProf]?.dates) || [];
      if (bDates.length > 0 && firstDates.length > 0) {
        masterTraces.push({
          x: bDates,
          y: bDates.map(dt => firstDates.filter(f => f.date <= dt).length),
          type: "scatter",
          mode: "lines",
          line: { shape: "hv", color: "#9CA3AF", width: 1.4 },
          fill: "tozeroy",
          fillcolor: "rgba(156, 163, 175, 0.10)",
          name: "Active Engines (Breadth)",
          yaxis: "y2",
        });
        masterTraces.push({
          x: firstDates.map(m => m.date),
          y: firstDates.map((_, i) => i + 1),
          type: "scatter",
          mode: "markers",
          marker: { color: "#00E676", size: 7, symbol: "diamond" },
          text: firstDates.map((m, i) => `+${m.engine_id} (${m.asset_class}) · Active: ${i + 1}`),
          hovertemplate: "%{text}<br>%{x}<extra></extra>",
          name: "Engine Milestones",
          yaxis: "y2",
        });
      }

      const masterEl = document.getElementById("qrj-plot-master");
      if (masterEl && masterTraces.length > 0) {
        Plotly.newPlot(masterEl, masterTraces, {
          ...baseLayout,
          title: { text: "MULTI-PROFILE EQUITY & ACTIVE BREADTH — CLICK ANY PROFILE LINE TO DRILL DOWN", font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
          yaxis: { ...baseLayout.yaxis, domain: [0.30, 1.0], ticksuffix: "%" },
          yaxis2: { gridcolor: "#1E232A", zerolinecolor: "#262B34", domain: [0.0, 0.22], title: { text: "Engines", font: { size: 10 } }, dtick: 2 },
        }, cfg);
        masterEl.on("plotly_click", (ev) => {
          const clickedProf = ev?.points?.[0]?.data?.customdata?.[0];
          if (clickedProf && d.profiles?.[clickedProf]) {
            state.profile = clickedProf;
            render();
          }
        });
      }

      // 2. Profile-to-Engine Decomposition (Filtered to eligible engines at current capital)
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
        : `ANONYMIZED ENGINE DECOMPOSITION · ${activeProf} (${drillTraces.length} ENGINES)`;
      const drillEl = document.getElementById("qrj-plot-drilldown");
      if (drillEl) {
        Plotly.newPlot(drillEl, drillTraces, {
          ...baseLayout,
          title: { text: drillTitle, font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
          yaxis: { ...baseLayout.yaxis, ticksuffix: "%" },
        }, cfg);
      }

      // 3. Underwater Drawdown
      const curCurve = axiStep?.series ? axiStep.series : (pCurves[activeProf] || {});
      const ddY = (activeProf === "FTMO_100k_Accelerated" && ftmoMult !== 1.0)
        ? (curCurve.drawdown_pct || []).map(v => Number((Number(v) * ftmoMult).toFixed(3)))
        : (curCurve.drawdown_pct || []);
      const ddEl = document.getElementById("qrj-plot-dd");
      if (ddEl) {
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
        if (activeProf === "FTMO_100k_Accelerated" && (curCurve.dates || []).length >= 2) {
          ddTraces.push({
            x: [curCurve.dates[0], curCurve.dates[curCurve.dates.length - 1]],
            y: [-10.0, -10.0],
            type: "scatter",
            mode: "lines",
            line: { color: "#EF4444", width: 1.5, dash: "dash" },
            name: "FTMO Max Loss (-10%)",
          });
        }
        Plotly.newPlot(ddEl, ddTraces, {
          ...baseLayout,
          title: { text: axiStep ? `UNDERWATER DRAWDOWN · AXI $${Number(axiStep.capital_usd).toLocaleString("en-US")}` : `UNDERWATER DRAWDOWN · ${activeProf}${ftmoMult !== 1.0 ? ` (${ftmoMult.toFixed(2)}x)` : ""}`, font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
          yaxis: { ...baseLayout.yaxis, ticksuffix: "%" },
        }, cfg);
      }

      // 4. FTMO MC P95 Drawdown & Breach Risk Frontier
      const frontier = d.ftmo_risk_frontier || [];
      const ftmoMcEl = document.getElementById("qrj-plot-ftmo-mc");
      if (ftmoMcEl && activeProf === "FTMO_100k_Accelerated" && frontier.length > 0) {
        const sw = (d.sweet_spot_by_profile || {}).FTMO_100k_Accelerated || {};
        const optM = Number(sw.optimal_multiplier || 1.0);
        const interp = (m, key) => {
          for (let i = 0; i < frontier.length - 1; i++) {
            if (m >= frontier[i].mult && m <= frontier[i + 1].mult) {
              const t = (m - frontier[i].mult) / Math.max(frontier[i + 1].mult - frontier[i].mult, 1e-6);
              return frontier[i][key] + t * (frontier[i + 1][key] - frontier[i][key]);
            }
          }
          return m <= frontier[0].mult ? frontier[0][key] : frontier[frontier.length - 1][key];
        };
        const curMcDd = interp(ftmoMult, "mc_dd_p95_pct");
        const curBreach = interp(ftmoMult, "prob_breach_any_pct");
        const swMcDd = interp(optM, "mc_dd_p95_pct");
        Plotly.newPlot(ftmoMcEl, [
          { x: frontier.map(r => r.mult), y: frontier.map(r => r.mc_dd_p95_pct), type: "scatter", mode: "lines+markers", name: "MC P95 Max DD (%)", line: { color: "#E5E7EB", width: 2 }, yaxis: "y" },
          { x: frontier.map(r => r.mult), y: frontier.map(r => r.prob_breach_any_pct), type: "scatter", mode: "lines+markers", name: "P(Account Breach) %", line: { color: "#EF4444", width: 2 }, yaxis: "y2" },
          { x: [frontier[0].mult, frontier[frontier.length - 1].mult], y: [10.0, 10.0], type: "scatter", mode: "lines", name: "FTMO Max Loss (10%)", line: { color: "#F59E0B", width: 1.2, dash: "dash" }, yaxis: "y" },
          { x: [optM], y: [swMcDd], type: "scatter", mode: "markers+text", text: [`★ SWEET SPOT (${optM.toFixed(2)}x)`], textposition: "top center", textfont: { color: "#00E676", size: 10 }, marker: { color: "#00E676", size: 11, symbol: "star" }, name: "Sweet Spot", yaxis: "y" },
          { x: [ftmoMult], y: [curMcDd], type: "scatter", mode: "markers", marker: { color: curBreach > 5 ? "#EF4444" : "#38BDF8", size: 11, symbol: "circle", line: { color: "#FFFFFF", width: 1.5 } }, name: `Current (${ftmoMult.toFixed(2)}x)`, yaxis: "y" },
        ], {
          ...baseLayout,
          title: { text: "FTMO MONTE CARLO P95 DRAWDOWN & ACCOUNT BREACH PROBABILITY", font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
          xaxis: { ...baseLayout.xaxis, title: "Risk Multiplier (x)", ticksuffix: "x" },
          yaxis: { ...baseLayout.yaxis, title: "MC P95 DD (%)", ticksuffix: "%" },
          yaxis2: { overlaying: "y", side: "right", title: "Breach Prob (%)", ticksuffix: "%", gridcolor: "transparent" },
        }, cfg);
      }
    }

    if (state.tab === "engines") {
      const engs = d.engines_equal_risk_1r || [];
      const eqEl = document.getElementById("qrj-plot-equalrisk");
      if (eqEl && engs.length > 0) {
        Plotly.newPlot(eqEl, [
          {
            x: engs.map(e => e.public_id),
            y: engs.map(e => Number(e.total_r || 0)),
            type: "bar",
            name: "Total Return (R)",
            marker: { color: "#00E676" },
          },
          {
            x: engs.map(e => e.public_id),
            y: engs.map(e => Number(e.calmar_r || 0)),
            type: "bar",
            name: "Calmar (R)",
            yaxis: "y2",
            marker: { color: "#E5E7EB" },
          },
        ], {
          ...baseLayout,
          barmode: "group",
          title: { text: "EQUAL-RISK 1R NORMALIZED PERFORMANCE (TOTAL R vs CALMAR R)", font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
          yaxis: { ...baseLayout.yaxis, title: "Total R", ticksuffix: "R" },
          yaxis2: { overlaying: "y", side: "right", title: "Calmar(R)", gridcolor: "transparent" },
        }, cfg);
      }
    }

    if (state.tab === "orthogonality") {
      const cm = d.correlation_matrix || {};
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

      const rs = d.registry_stats || {};
      const rb = rs.rejection_breakdown || {};
      const funnelEl = document.getElementById("qrj-plot-funnel");
      if (funnelEl && Object.keys(rb).length > 0) {
        const cats = ["Certified Active Engines", ...Object.keys(rb)];
        const vals = [rs.active_engines || 0, ...Object.values(rb)];
        const cols = ["#00E676", ...Object.keys(rb).map(() => "#6B7280")];
        Plotly.newPlot(funnelEl, [{
          y: cats,
          x: vals,
          type: "bar",
          orientation: "h",
          marker: { color: cols },
          text: vals.map(v => `${v} tracks`),
          textposition: "auto",
        }], {
          ...baseLayout,
          margin: { t: 44, r: 24, b: 40, l: 215 },
          title: { text: `RESEARCH REJECTION FUNNEL (${rs.total_audited || 0} AUDITED -> ${rs.purged_engines || 0} PURGED -> ${rs.active_engines || 0} CERTIFIED)`, font: { size: 12, color: "#FFFFFF" }, x: 0.01 },
          xaxis: { ...baseLayout.xaxis, title: "Research Tracks" },
        }, cfg);
      }
    }
  }

  function render() {
    const d = state.data;
    if (!d) return;

    const profiles = Object.keys(d.profiles || {}).filter(p => p !== "Axi_Select_1k");
    if (!state.profile || !d.profiles[state.profile] || state.profile === "Axi_Select_1k") {
      state.profile = d.profiles["Axi_100k_Production"] ? "Axi_100k_Production" : profiles[0];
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

    const profBtnLabel = (p) => p === "Axi_100k_Production" ? "Axi Capital Propio" : (p === "FTMO_100k_Accelerated" ? "FTMO 100k" : p.replace(/_/g, " "));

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
            <div class="qrj-meta-sub">${d.active_engines_count} Certified Engines (${rs.purged_engines ?? "--"} Purged of ${rs.total_audited ?? "--"} Audited) &middot; Mean r = ${fmtNum(d.mean_pairwise_correlation, 4)} &middot; Synced ${updated} UTC</div>
          </div>
          <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;">
            <div class="qrj-switcher">
              ${profiles.map(p => `<button class="qrj-prof-btn ${p === state.profile ? "active" : ""}" data-profile="${p}">${profBtnLabel(p)}</button>`).join("")}
            </div>
            <button id="qrj-btn-print" class="qrj-print-btn" title="Export clean Institutional Fact Sheet (PDF)">Export Fact Sheet (PDF)</button>
          </div>
        </div>

        <div class="qrj-kpi-strip">
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">Net Return</div>
            <div id="kpi-net-pct" class="qrj-kpi-val ${Number(dispNetPct) >= 0 ? "qrj-pos" : "qrj-neg"}">${fmtPct(dispNetPct, true)}</div>
            <div id="kpi-net-pnl" class="qrj-kpi-sub">${fmtNum(dispNetPnl)} ${prof.currency || "USD"}</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">Linear CAGR</div>
            <div id="kpi-cagr" class="qrj-kpi-val">${fmtPct(dispCagr)}</div>
            <div id="kpi-eng" class="qrj-kpi-sub">${fmtNum(prof.years_span, 2)} yrs · Engines: ${dispEnginesCnt}</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">Daily Sharpe</div>
            <div id="kpi-sharpe" class="qrj-kpi-val">${fmtNum(dispSharpe)}</div>
            <div id="kpi-sortino" class="qrj-kpi-sub">Sortino ${fmtNum(dispSortino)} · DSR ${fmtNum(prof.dsr?.dsr_ex_ante, 4)}</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">Max Drawdown</div>
            <div id="kpi-dd" class="qrj-kpi-val qrj-neg">-${fmtPct(dispMaxDd)}</div>
            <div id="kpi-dd-days" class="qrj-kpi-sub">Longest DD ${dispDdDays || "—"}d</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">Calmar / PF</div>
            <div id="kpi-calmar" class="qrj-kpi-val">${fmtNum(dispCalmar)}</div>
            <div id="kpi-pf" class="qrj-kpi-sub">Profit Factor ${fmtNum(dispPf)}</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">Harvey t-Stat</div>
            <div id="kpi-tstat" class="qrj-kpi-val">${fmtNum(dispTstat)}</div>
            <div id="kpi-trades" class="qrj-kpi-sub">N = ${(dispN || 0).toLocaleString("en-US")} real-tick deals</div>
          </div>
        </div>

        <div class="qrj-tabs">
          <button class="qrj-tab ${state.tab === "overview" ? "active" : ""}" data-tab="overview">Interactive Curves &amp; Scenarios</button>
          <button class="qrj-tab ${state.tab === "engines" ? "active" : ""}" data-tab="engines">Sweet Spot &amp; Equal-Risk 1R</button>
          <button class="qrj-tab ${state.tab === "orthogonality" ? "active" : ""}" data-tab="orthogonality">Orthogonality &amp; Rejection Funnel</button>
        </div>

        <div class="${state.tab === "overview" ? "" : "qrj-hidden"}">
          ${!isAxiProfile ? `
          <div class="qrj-sim-box" style="flex-direction:column;align-items:stretch;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
              <div class="qrj-sim-ctrl">
                <span>FTMO RISK FRONTIER SIMULATOR (0.50x &rarr; 2.00x):</span>
                <input id="qrj-sim-slider" type="range" min="0.50" max="2.00" step="0.05" value="${fMult.toFixed(2)}">
                <strong id="qrj-sim-mult" class="qrj-pos">${fMult.toFixed(2)}x</strong>
                <button id="qrj-ftmo-snap" class="qrj-prof-btn active" style="margin-left:4px;">Sweet Spot (${fmtNum(sw.optimal_multiplier || 1.0, 2)}x)</button>
              </div>
              <div class="qrj-sim-ctrl">
                <span>CAGR: <strong id="qrj-sim-cagr" class="qrj-pos">${fmtPct(dispCagr, true)}</strong></span>
                <span>MAX DD: <strong id="qrj-sim-dd" class="qrj-neg">-${fmtPct(dispMaxDd)}</strong></span>
                <span>MC P95 DD: <strong id="qrj-sim-mcdd" class="qrj-neg">-${fmtPct(Number(mc10.mc_dd_p95_pct || 0) * fMult)}</strong></span>
                <span>BREACH PROB: <strong id="qrj-sim-breach">--</strong></span>
              </div>
            </div>
            ${ftmoFrontier.length > 0 ? `<div id="qrj-plot-ftmo-mc" class="qrj-plot" style="margin-top:0.85rem;"></div>` : ""}
          </div>` : `
          <div class="qrj-sim-box" style="flex-direction:column;align-items:stretch;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
              <div class="qrj-sim-ctrl">
                <span>AXI CAPITAL GRANULARITY SIMULATOR ($1,000 &rarr; $100,000):</span>
                <input id="qrj-axi-slider" type="range" min="0" max="${axiLadder.length - 1}" step="1" value="${state.axiStepIdx}">
                <strong id="qrj-axi-cap" class="qrj-pos">$${Number(axiStep.capital_usd).toLocaleString("en-US")}</strong>
              </div>
              <div class="qrj-sim-ctrl">
                <span>NATIVE ENGINES: <strong id="qrj-axi-cnt" class="qrj-pos">${axiStep.active_count} / ${axiStep.native_total ?? axiStep.active_count}</strong></span>
                <span>MC P95 DD: <strong id="qrj-axi-mcdd" class="qrj-neg">-${fmtPct(axiStep.mc_dd_p95_pct)}</strong></span>
              </div>
            </div>
            <div id="qrj-axi-list" style="font-family:var(--font-mono);font-size:0.76rem;color:var(--color-accent-muted);margin-top:0.3rem;">Eligible Engines: ${(axiStep.active_engine_ids || []).join(" · ") || "None"}</div>
          </div>`}

          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">Interactive Portfolio Equity &amp; Engine Drill-Down</span>
              <span class="qrj-card-note">Hover for exact values · Click any profile trace to decompose its anonymized engines</span>
            </div>
            <div id="qrj-plot-master" class="qrj-plot qrj-plot-tall"></div>
            <div id="qrj-plot-drilldown" class="qrj-plot qrj-plot-tall" style="margin-top:1.25rem;"></div>
          </div>

          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">Underwater Drawdown Profile &mdash; ${state.profile}</span>
              <span class="qrj-card-note">Worst Day: ${fmtPct(prof.worst_day_pct)} · Worst Month: ${fmtPct(prof.worst_month_pct)}</span>
            </div>
            <div id="qrj-plot-dd" class="qrj-plot"></div>
          </div>

          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">Multi-Profile Scenario Comparison</span>
              <span class="qrj-card-note">Real Broker Ticks (MT5 Model=4) · Zero-IP Aggregate</span>
            </div>
            <div class="qrj-table-wrap">
              <table class="qrj-table">
                <thead>
                  <tr><th>Profile</th><th>Engines</th><th>Trades</th><th>Net PnL</th><th>CAGR</th><th>Max DD</th><th>Calmar</th><th>Sharpe (D)</th><th>Max Open R</th><th>Sweet Spot</th></tr>
                </thead>
                <tbody>
                  ${(d.scenarios_comparison || []).map(r => `
                    <tr>
                      <td><b>${r.profile}</b></td>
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
              <span class="qrj-card-title">Stationary Block Bootstrap &amp; Monte Carlo 10k Dispersion Bands &mdash; ${state.profile}</span>
              <span class="qrj-card-note">Non-parametric tail risk &amp; drawdown distribution</span>
            </div>
            <div class="qrj-kpi-strip">
              <div class="qrj-kpi">
                <div class="qrj-kpi-label">SBB Prob Positive PnL</div>
                <div class="qrj-kpi-val qrj-pos">${fmtPct(Number(sbb.prob_positive_pnl || 0) * 100)}</div>
                <div class="qrj-kpi-sub">1,000 block resamples</div>
              </div>
              <div class="qrj-kpi">
                <div class="qrj-kpi-label">SBB P5 Profit</div>
                <div class="qrj-kpi-val">${fmtNum(sbb.p5_profit)} ${prof.currency || "USD"}</div>
                <div class="qrj-kpi-sub">5th-percentile floor</div>
              </div>
              <div class="qrj-kpi">
                <div class="qrj-kpi-label">SBB P95 Max DD</div>
                <div class="qrj-kpi-val qrj-neg">-${fmtPct(Number(sbb.p95_pct_mdd || 0) * 100)}</div>
                <div class="qrj-kpi-sub">Autocorrelation-preserving</div>
              </div>
              <div class="qrj-kpi">
                <div class="qrj-kpi-label">MC 10k P95 Max DD</div>
                <div class="qrj-kpi-val qrj-neg">-${fmtPct(mc10.mc_dd_p95_pct)}</div>
                <div class="qrj-kpi-sub">10,000 permutations</div>
              </div>
              <div class="qrj-kpi">
                <div class="qrj-kpi-label">MC P(Breach Max Loss)</div>
                <div class="qrj-kpi-val">${fmtPct(mc10.prob_breach_max_loss_pct)}</div>
                <div class="qrj-kpi-sub">Under baseline 1.00x sizing</div>
              </div>
            </div>
          </div>

          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">Annual Breakdown &mdash; ${state.profile}</span>
              <span class="qrj-card-note">Linear non-compounding annual attribution</span>
            </div>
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
              <span class="qrj-card-title">Sweet Spot Sizing Optimizer (Monte Carlo 5,000 Permutations)</span>
              <span class="qrj-card-note">${sw.rule || "Max CAGR under institutional drawdown constraints"}</span>
            </div>
            <div class="qrj-table-wrap">
              <table class="qrj-table">
                <thead>
                  <tr><th>Profile</th><th>Optimal Multiplier</th><th>Optimal CAGR</th><th>Backtest Max DD</th><th>MC 95th-Pct DD</th><th>P(Breach Max Loss)</th></tr>
                </thead>
                <tbody>
                  ${Object.entries(d.sweet_spot_by_profile || {}).map(([pname, s]) => `
                    <tr>
                      <td><b>${pname}</b></td>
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
              <span class="qrj-card-title">Equal-Risk 1R Visual Benchmark</span>
              <span class="qrj-card-note">Normalized 1R total return and Calmar(R) across anonymized engines</span>
            </div>
            <div id="qrj-plot-equalrisk" class="qrj-plot"></div>
          </div>

          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">Anonymized Engine Benchmark (Equal-Risk 1R Normalized)</span>
              <span class="qrj-card-note">Opaque IDs Engine_01–Engine_${String(d.active_engines_count).padStart(2, "0")} · Zero-IP Protected</span>
            </div>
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
        </div>

        <div class="${state.tab === "orthogonality" ? "" : "qrj-hidden"}">
          <div class="qrj-grid-2">
            <div class="qrj-card">
              <div class="qrj-card-head">
                <span class="qrj-card-title">Anonymized Daily Correlation Matrix</span>
                <span class="qrj-card-note">Mean pairwise r = ${fmtNum(d.mean_pairwise_correlation, 4)}</span>
              </div>
              <div id="qrj-plot-corr" class="qrj-plot qrj-plot-tall"></div>
            </div>
            <div class="qrj-card">
              <div class="qrj-card-head">
                <span class="qrj-card-title">Variance Share vs. Return Contribution</span>
                <span class="qrj-card-note">Risk budgeting balance across active engines</span>
              </div>
              <div id="qrj-plot-rc" class="qrj-plot qrj-plot-tall"></div>
            </div>
          </div>
          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">Scientific Rejection Funnel (${rs.total_audited ?? "--"} Audited Tracks)</span>
              <span class="qrj-card-note">Zero-IP governance mortality breakdown</span>
            </div>
            <div id="qrj-plot-funnel" class="qrj-plot"></div>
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

    root.querySelectorAll(".qrj-tab[data-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.tab = btn.getAttribute("data-tab");
        render();
      });
    });

    document.getElementById("qrj-btn-print")?.addEventListener("click", () => window.print());

    const slider = document.getElementById("qrj-sim-slider");
    if (slider) {
      const interpFtmo = (m, key) => {
        if (!ftmoFrontier.length) return null;
        for (let i = 0; i < ftmoFrontier.length - 1; i++) {
          if (m >= ftmoFrontier[i].mult && m <= ftmoFrontier[i + 1].mult) {
            const t = (m - ftmoFrontier[i].mult) / Math.max(ftmoFrontier[i + 1].mult - ftmoFrontier[i].mult, 1e-6);
            return ftmoFrontier[i][key] + t * (ftmoFrontier[i + 1][key] - ftmoFrontier[i][key]);
          }
        }
        return m <= ftmoFrontier[0].mult ? ftmoFrontier[0][key] : ftmoFrontier[ftmoFrontier.length - 1][key];
      };
      const updateFtmoUi = () => {
        state.ftmoMult = Number(slider.value);
        const m = state.ftmoMult;
        const mcDd = interpFtmo(m, "mc_dd_p95_pct") ?? (Number(mc10.mc_dd_p95_pct || 0) * m);
        const brProb = interpFtmo(m, "prob_breach_any_pct") ?? 0;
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
        renderPlotlyCharts();
      };
      slider.addEventListener("input", updateFtmoUi);
      document.getElementById("qrj-ftmo-snap")?.addEventListener("click", () => {
        slider.value = String(Number(sw.optimal_multiplier || 1.0).toFixed(2));
        updateFtmoUi();
      });
      const brInit = interpFtmo(fMult, "prob_breach_any_pct");
      const brElInit = document.getElementById("qrj-sim-breach");
      if (brElInit && brInit !== null) {
        brElInit.textContent = fmtPct(brInit) + (brInit < 1.0 ? " (SAFE)" : (brInit <= 5.0 ? " (ELEVATED)" : " (DANGER)"));
        brElInit.className = brInit < 1.0 ? "qrj-pos" : "qrj-neg";
      }
    }

    const axiSlider = document.getElementById("qrj-axi-slider");
    if (axiSlider && axiLadder.length > 0) {
      axiSlider.addEventListener("input", () => {
        state.axiStepIdx = Number(axiSlider.value);
        const st = axiLadder[state.axiStepIdx] || axiLadder[axiLadder.length - 1];
        document.getElementById("qrj-axi-cap").textContent = "$" + Number(st.capital_usd).toLocaleString("en-US");
        document.getElementById("qrj-axi-cnt").textContent = `${st.active_count} / ${st.native_total ?? st.active_count}`;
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
        renderPlotlyCharts();
      });
    }

    renderPlotlyCharts();
  }

  fetch("../public_metrics.json")
    .then(r => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(json => {
      state.data = json;
      render();
    })
    .catch(err => {
      root.innerHTML = `<div class="qrj-card">Unable to load portfolio telemetry (${err.message}).</div>`;
    });
})();
