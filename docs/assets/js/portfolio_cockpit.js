(function () {
  const root = document.getElementById("qrj-cockpit");
  if (!root) return;

  const FIG_LABELS = {
    "portfolio_equity_by_profile.png": "Cumulative Portfolio Equity Curve by Risk Profile",
    "portfolio_underwater_drawdown.png": "Underwater Drawdown Profile",
    "portfolio_scenarios_comparison.png": "Multi-Profile Scenario Comparison",
    "portfolio_concurrency_R.png": "Live Concurrency Exposure (R-Multiples)",
    "journal_correlation_heatmap.png": "Anonymized Cross-Engine Daily Correlation Matrix",
    "journal_risk_contribution.png": "Variance Share vs. Return Contribution",
    "journal_equal_risk_1r.png": "Equal-Risk 1R Normalized Benchmark",
  };

  let state = {
    data: null,
    profile: null,
    tab: "overview",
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

  function render() {
    const d = state.data;
    if (!d) return;

    const profiles = Object.keys(d.profiles || {});
    if (!state.profile || !d.profiles[state.profile]) {
      state.profile = d.profiles["Axi_100k_Production"] ? "Axi_100k_Production" : profiles[0];
    }

    const prof = d.profiles[state.profile] || {};
    const sw = (d.sweet_spot_by_profile || {})[state.profile] || {};
    const updated = (d.generated_at_utc || "").slice(0, 16).replace("T", " ");

    root.innerHTML = `
      <div class="qrj-shell">
        <div class="qrj-topbar">
          <div>
            <div class="qrj-meta-title">${prof.label || state.profile}</div>
            <div class="qrj-meta-sub">${d.active_engines_count} Certified Engines &middot; Mean Pairwise r = ${fmtNum(d.mean_pairwise_correlation, 4)} &middot; Linear Accounting &middot; Synced ${updated} UTC</div>
          </div>
          <div class="qrj-switcher">
            ${profiles.map(p => `<button class="qrj-prof-btn ${p === state.profile ? "active" : ""}" data-profile="${p}">${p.replace(/_/g, " ")}</button>`).join("")}
          </div>
        </div>

        <div class="qrj-kpi-strip">
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">Net Return</div>
            <div class="qrj-kpi-val ${Number(prof.net_pct) >= 0 ? "qrj-pos" : "qrj-neg"}">${fmtPct(prof.net_pct, true)}</div>
            <div class="qrj-kpi-sub">${fmtNum(prof.net_pnl)} ${prof.currency || "USD"}</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">Linear CAGR</div>
            <div class="qrj-kpi-val">${fmtPct(prof.cagr_linear_pct)}</div>
            <div class="qrj-kpi-sub">${fmtNum(prof.years_span, 2)} yrs span</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">Daily Sharpe</div>
            <div class="qrj-kpi-val">${fmtNum(prof.sharpe_annualized_daily)}</div>
            <div class="qrj-kpi-sub">Sortino ${fmtNum(prof.sortino_daily)}</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">Max Drawdown</div>
            <div class="qrj-kpi-val qrj-neg">-${fmtPct(prof.max_dd_pct)}</div>
            <div class="qrj-kpi-sub">Longest DD ${prof.max_dd_duration_days || "—"}d</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">Calmar Ratio</div>
            <div class="qrj-kpi-val">${fmtNum(prof.calmar)}</div>
            <div class="qrj-kpi-sub">PF ${fmtNum(prof.profit_factor)}</div>
          </div>
          <div class="qrj-kpi">
            <div class="qrj-kpi-label">Harvey t-Stat</div>
            <div class="qrj-kpi-val">${fmtNum(prof.t_stat)}</div>
            <div class="qrj-kpi-sub">N = ${(prof.N || 0).toLocaleString("en-US")} trades</div>
          </div>
        </div>

        <div class="qrj-tabs">
          <button class="qrj-tab ${state.tab === "overview" ? "active" : ""}" data-tab="overview">Overview &amp; Annual Attribution</button>
          <button class="qrj-tab ${state.tab === "engines" ? "active" : ""}" data-tab="engines">Sweet Spot &amp; Equal-Risk 1R</button>
          <button class="qrj-tab ${state.tab === "charts" ? "active" : ""}" data-tab="charts">Visual Diagnostics (${(d.figures || []).length})</button>
        </div>

        <div class="${state.tab === "overview" ? "" : "qrj-hidden"}">
          <div class="qrj-card" style="margin-bottom:1rem;">
            <div class="qrj-card-head">
              <span class="qrj-card-title">Multi-Profile Scenario Comparison</span>
              <span class="qrj-card-note">Real Broker Ticks (MT5 Model=4) &middot; Zero-IP Aggregate</span>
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
              <span class="qrj-card-title">Annual Breakdown &mdash; ${state.profile}</span>
              <span class="qrj-card-note">Worst Day: ${fmtPct(prof.worst_day_pct)} &middot; Worst Month: ${fmtPct(prof.worst_month_pct)}</span>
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
          <div class="qrj-card" style="margin-bottom:1rem;">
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
              <span class="qrj-card-title">Anonymized Engine Benchmark (Equal-Risk 1R Normalized)</span>
              <span class="qrj-card-note">Opaque IDs Engine_01–Engine_0${d.active_engines_count} &middot; Zero-IP Protected</span>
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

        <div class="${state.tab === "charts" ? "" : "qrj-hidden"}">
          <div class="qrj-card">
            <div class="qrj-card-head">
              <span class="qrj-card-title">Portfolio Visual Diagnostics</span>
              <span class="qrj-card-note">Click any figure to enlarge</span>
            </div>
            <div class="qrj-gallery">
              ${(d.figures || []).map(f => {
                const fname = f.split("/").pop();
                const src = `../../assets/portfolio/${fname}`;
                const cap = FIG_LABELS[fname] || fname;
                return `<div class="qrj-fig" data-src="${src}" data-cap="${cap}"><img src="${src}" alt="${cap}"><div class="qrj-fig-cap">${cap}</div></div>`;
              }).join("")}
            </div>
          </div>
        </div>
      </div>

      <div id="qrj-lb" class="qrj-lightbox qrj-hidden">
        <div class="qrj-lightbox-inner">
          <div style="display:flex;justify-content:space-between;align-items:center;font-family:var(--qrj-mono);font-size:0.75rem;">
            <span id="qrj-lb-cap"></span>
            <button id="qrj-lb-close" class="qrj-prof-btn active">Close (ESC)</button>
          </div>
          <img id="qrj-lb-img" src="" alt="Enlarged figure">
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

    const lb = document.getElementById("qrj-lb");
    const lbImg = document.getElementById("qrj-lb-img");
    const lbCap = document.getElementById("qrj-lb-cap");
    root.querySelectorAll(".qrj-fig").forEach(card => {
      card.addEventListener("click", () => {
        lbImg.src = card.getAttribute("data-src");
        lbCap.textContent = card.getAttribute("data-cap");
        lb.classList.remove("qrj-hidden");
      });
    });
    document.getElementById("qrj-lb-close")?.addEventListener("click", () => lb.classList.add("qrj-hidden"));
    lb?.addEventListener("click", (e) => { if (e.target === lb) lb.classList.add("qrj-hidden"); });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") document.getElementById("qrj-lb")?.classList.add("qrj-hidden");
  });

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
