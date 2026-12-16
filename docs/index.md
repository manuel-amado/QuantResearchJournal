# Quant Research Journal

An independent quantitative research repository documenting institutional portfolio benchmarks, econometric validation protocols, and market microstructure studies.

---

## Portfolio Overview (Real-Tick Ensemble)

All production strategies are governed by a strict **Single Source of Truth** registry (**87 research tracks audited · 7 active engines certified · 74 purged** — plus 4 suspended and 2 quarantined — under fail-closed CRO rules) and validated exclusively with MetaTrader 5 commercial broker real ticks (`Model=4`) under linear, non-compounding accounting.

| Institutional Metric | Verified Ensemble Range | Acceptance Hurdle |
| :--- | :--- | :--- |
| **Certified Active Engines** | `7 Active` (74 Purged of 87 Audited) | Independent economic rationale |
| **Verified Real-Tick Trades** | `1,671` (Axi) · `1,002` gated / `1,085` (FTMO) | $N \ge 1,000$ ensemble trades |
| **Profit Factor** | `1.67` (Axi) · `1.82` gated (FTMO) | $\text{PF} \ge 1.25$ |
| **Annualized Daily Sharpe** | `1.84` – `1.95` (`1.94` FTMO gated) | $\text{SR} \ge 1.20$ |
| **Deflated Sharpe Ratio (DSR)** | `1.0000` (Axi & FTMO ex-ante) | $\text{DSR} > 0.50$ |
| **Harvey–Liu–Zhu $t$-Statistic** | `6.18` (Axi) · `6.32` (FTMO) | $t \ge 3.00$ |
| **Maximum Drawdown** | `5.63%` (`5.19%` gated, Axi) · `7.18%` gated (FTMO) | Cap $\le 15.0\%$ |
| **Mean Pairwise Correlation** | `r = 0.0028` (near-orthogonal) | Target $r < 0.20$ |

[Open Interactive Portfolio Dashboard](portfolio/tearsheet.md){ .md-button .md-button--primary }

---

## Core Methodological Pillars

### 1. Five-Stage Fail-Closed Governance
Every quantitative hypothesis must survive an adversarial sequential pipeline before reaching production:

- **In-Sample / Out-of-Sample / Blind Holdout:** Strict temporal segregation with zero post-hoc parameter pruning.
- **Equal-Risk 1R & Ex-Top1 Gate:** Strategies are normalized to uniform $1R$ risk and rejected if removing the single best trade turns net PnL negative or drops $\text{PF}_{\text{ex-top1}} < 1.15$.
- **Deflated Sharpe Ratio & Stationary Block Bootstrap:** Accounting for multiple testing across all historical trials.
- **Native Broker Routing:** Each engine is simulated and deployed strictly on its native broker environment without cross-broker extrapolation.

### 2. Multi-Asset Orthogonality
Portfolio resilience relies on structural non-collinearity across independent macro risk premia (`Equity Index`, `FX G10`, `Digital Assets`, `Commodities`), calibrated via a 5,000-permutation Monte Carlo Sweet Spot optimizer subject to prop-firm and institutional drawdown caps.

---

## Research Library

- [Live Portfolio Dashboard & Tearsheet](portfolio/tearsheet.md) — Interactive multi-profile equity curves with engine drill-down, Stationary Block Bootstrap dispersion bands, Sweet Spot Monte Carlo optimizer, Equal-Risk 1R benchmarks, and cross-engine correlation diagnostics.
- [Statistical Rigor, DSR & PBO](docs/methodology/01_statistical_rigor.md) — Controlling multiple-testing bias, Harvey–Liu–Zhu $t \ge 3.00$, Deflated Sharpe Ratio, and CSCV overfitting probability.
- [Robustness, Beta Quarantine & Orthogonality](docs/methodology/02_robustness_and_beta_quarantine.md) — Ex-Top1 stress, detrended beta-drift quarantine, Treynor–Mazuy convexity, the Vol-Targeting Double-Penalty Paradox, and Grinold & Kahn orthogonality.
- [Real-Tick Frictions & Swap Drag](docs/microstructure/01_retail_friction_realities.md) — Bar-close illusions vs. `Model=4` real commercial ticks, multi-broker swap asymmetry, and adverse slippage retention stress.
- [Crowding, Concurrency & Lot Granularity](docs/microstructure/02_crowding_concurrency_and_granularity.md) — Alpha decay under crowding (Chordia et al.), sweep-line live concurrency vs. close-date bias, and minimum lot feasibility.
