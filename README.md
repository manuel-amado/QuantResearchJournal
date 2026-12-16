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
| **Certified Active Engines** | `7 Active` (6 Axi · 5 FTMO, of 87 Audited) | Strict Zero-IP SSOT registry |
| **Combined Historical Trades** | `1,671` (Axi) / `1,002` gated (`1,085` FTMO) | $N \ge 1,000$ deals required for sample validity |
| **Aggregate Profit Factor** | `1.67 - 1.82` | Minimum threshold: $PF \ge 1.25$ |
| **Deflated Sharpe Ratio (DSR)** | `1.0000` (ex-ante) | Statistically significant at $\alpha = 0.05$ ($DSR > 0.50$) |
| **Annualized Sharpe Ratio** | `1.84 - 1.95` (`1.94` FTMO gated) | Institutional benchmark: $SR \ge 1.20$ |
| **Harvey t-statistic** | `t = 6.18 - 6.32` | Harvey, Liu & Zhu (2016) threshold $t \ge 3.00$ |
| **Maximum System Drawdown** | `5.19% - 7.18%` (pre-trade gated) | Circuit Breaker: Emergency halt at $15.0\%$ |
| **Average Cross-Correlation** | `r = 0.0028` | Orthogonal diversification target: $r < 0.20$ |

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
