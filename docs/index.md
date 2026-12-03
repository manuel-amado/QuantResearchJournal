# Quant Research Journal

An independent quantitative research repository documenting institutional portfolio benchmarks, econometric validation protocols, and market microstructure studies.

---

## Portfolio Overview (Real-Tick Ensemble)

All production strategies are governed by a strict **Single Source of Truth** registry and validated using MetaTrader 5 real commercial broker ticks (`Model=4`) under linear, non-compounding accounting.

| Institutional Metric | Verified Ensemble Range | Acceptance Hurdle |
| :--- | :--- | :--- |
| **Certified Active Engines** | `13 Active` (10 Production · 11 FTMO) | Independent economic rationale |
| **Verified Real-Tick Trades** | `3,493` (Production) / `2,911` (FTMO) | $N \ge 1,000$ ensemble trades |
| **Profit Factor** | `1.59` (FTMO) · `1.40` (Production) | $\text{PF} \ge 1.25$ |
| **Annualized Daily Sharpe** | `1.98` – `2.51` | $\text{SR} \ge 1.20$ |
| **Deflated Sharpe Ratio (DSR)** | `1.00` (ex-ante) | $\text{DSR} > 0.50$ |
| **Harvey–Liu–Zhu $t$-Statistic** | `6.30` (Production) · `8.84` (FTMO) | $t \ge 3.00$ |
| **Maximum Drawdown** | `6.06%` – `6.40%` | Cap $\le 15.0\%$ |
| **Mean Pairwise Correlation** | `r = 0.0177` (near-orthogonal) | Target $r < 0.20$ |

[Open Interactive Portfolio Dashboard](portfolio/tearsheet.md){ .md-button .md-button--primary }

---

## Core Methodological Pillars

### 1. Rejection of In-Sample Overfitting
Every quantitative hypothesis must survive multi-period partitioning and adversarial stress testing:

- **In-Sample / Out-of-Sample / Blind Holdout:** Strict temporal segregation with zero post-hoc parameter pruning.
- **Equal-Risk 1R & Ex-Top1 Gate:** Strategies are normalized to uniform $1R$ risk and rejected if removing the single best trade turns net PnL negative or drops $\text{PF}_{\text{ex-top1}} < 1.15$.
- **Deflated Sharpe Ratio & Stationary Block Bootstrap:** Accounting for multiple testing across all historical trials.

### 2. Multi-Asset Orthogonality
Portfolio resilience relies on structural non-collinearity across independent macro risk premia (Equity Index, FX G10, Digital Assets, Commodities), avoiding hidden factor concentration.

---

## Research Library

- [Live Portfolio Dashboard & Tearsheet](portfolio/tearsheet.md) — Interactive profile switcher, Sweet Spot Monte Carlo optimizer, Equal-Risk 1R benchmarks, and anonymized diagnostics.
- [Statistical Rigor & Deflated Sharpe Ratio](docs/methodology/01_statistical_rigor.md) — Controlling multiple-testing bias and selection inflation.
- [Market Microstructure & Commercial Frictions](docs/microstructure/01_retail_friction_realities.md) — Real-tick execution, spread regimes, and overnight swap asymmetries.
