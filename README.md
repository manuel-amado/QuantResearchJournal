# Quant Research Journal: Institutional Performance & Econometric Lab

[![GitHub Pages](https://img.shields.io/badge/Live%20Dashboard-GitHub%20Pages-blue)](https://manuel-amado.github.io/QuantResearchJournal/)
[![Validation](https://img.shields.io/badge/Validation-Real%20Ticks%20ECN-success)](https://manuel-amado.github.io/QuantResearchJournal/)
[![Statistical Rigor](https://img.shields.io/badge/Significance-Harvey%20t%20%E2%89%A5%203.00-darkblue)](https://manuel-amado.github.io/QuantResearchJournal/)
[![License](https://img.shields.io/badge/License-CC%20BY--NC--ND%204.0-lightgrey)](LICENSE)

An open quantitative laboratory documenting macroeconomic risk premia metrics, multi-asset portfolio statistics, statistical robustness standards, and research essays.

---

## 📈 Macro Portfolio High-Level Statistics

The multi-asset ensemble operates across uncorrelated asset classes (Equities, Currencies, Precious Metals, and Digital Assets) subjected to commercial ECN broker conditions (floating spreads, commissions, and variable interbank swap rates).

| Dimension | Global Cartera Stat | Target / Governance Limit |
| :--- | :--- | :--- |
| **Certified Active Engines** | `13 Active` (10 Production · 11 FTMO) | Strict Zero-IP SSOT registry |
| **Combined Historical Trades** | `3,493` (Production) / `2,911` (FTMO) | $N \ge 1,000$ deals required for sample validity |
| **Aggregate Profit Factor** | `1.40 - 1.59` | Minimum threshold: $PF \ge 1.25$ |
| **Deflated Sharpe Ratio (DSR)** | `1.00` (ex-ante) | Statistically significant at $\alpha = 0.05$ ($DSR > 0.50$) |
| **Annualized Sharpe Ratio** | `1.98 - 2.51` | Institutional benchmark: $SR \ge 1.20$ |
| **Harvey t-statistic** | `t = 6.30 - 8.84` | Harvey, Liu & Zhu (2016) threshold $t \ge 3.00$ |
| **Maximum System Drawdown** | `6.06% - 6.40%` | Circuit Breaker: Emergency halt at $15.0\%$ |
| **Average Cross-Correlation** | `r = 0.0177` | Orthogonal diversification target: $r < 0.20$ |

---

## 🔬 Econometric & Validation Doctrines

1. **Harvey, Liu & Zhu (2016) Significance Barrier:**  
   In automated multi-hypothesis environments, classical thresholds ($t \ge 2.00$, $p \le 0.05$) fail due to the multiple testing curse. All research tracks require $t \ge 3.00$ out-of-sample.

2. **Deflated Sharpe Ratio (Bailey & López de Prado):**  
   Adjustment of performance metrics accounting for sample length, skewness, kurtosis, and the total number of trial paths evaluated.

3. **Microstructural Realism:**  
   Rejecting simulated bar-close assumptions. Mandatory testing under commercial ECN liquidity books, overnight swap financing friction, and execution latency stress.

---

## 📑 Research Sections & Articles

- **[Statistical Validation Standards](docs/methodology/01_statistical_rigor.md)**: Mathematical treatment of data snooping, DSR, and combinatorial cross-validation.
- **[Microstructure Realities](docs/microstructure/01_retail_friction_realities.md)**: Empirical friction analysis of retail bid-ask spreads and overnight financing impact.
- **[Interactive Performance Dashboard](https://manuel-amado.github.io/QuantResearchJournal/)**: Visual statistics of portfolio drawdowns, monthly returns, and cross-asset correlation matrices.

---

## ⚖️ Intellectual Property & Legal Notice

*All content, research papers, and metrics shared within this repository are for academic and educational purposes only. This repository contains **NO** algorithmic execution source code, trading indicators, entry/exit rules, parameter sets, asset-specific configurations, or proprietary implementation logic.*
