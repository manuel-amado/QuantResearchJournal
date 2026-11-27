# Portfolio Tearsheet & Live Benchmarks

> **Last Verified Sync:** `2026-11-27 15:30 CET` | **Active Independent Engines:** `20` | **Mean Pairwise Correlation:** `r = 0.0138`  
> *All figures are extracted from MetaTrader 5 real-tick (`Model=4`) simulations with institutional spread, commission, and overnight swap modeling.*

---

## 1. Risk Profile Comparison

The portfolio is evaluated across distinct capital and risk-budgeting profiles. Engine allocation and position sizing adapt strictly to minimum lot granularity and broker margin constraints.

| Risk Profile | Currency | Engines | Total Trades ($N$) | Net Return (%) | Linear CAGR | Max Drawdown | Calmar Ratio | Daily Sharpe | Max Open Risk |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `FTMO_100k_Accelerated` | USD | 13 | 1,628 | +221.38% | 32.32% | 11.06% | 2.92 | 1.71 | 9.0 R |
| `Axi_100k_Production` | USD | 20 | 3,093 | +109.97% | 12.54% | 5.69% | 2.20 | 1.85 | 12.0 R |
| `Axi_Select_1k` | EUR | 5 | 1,163 | +43.96% | 5.01% | 3.91% | 1.28 | 1.13 | 6.0 R |
| `CFT_10k` | USD | 7 | 809 | +16.40% | 5.75% | 1.40% | 4.11 | 1.12 | 6.0 R |

!!! note "Zero-IP Governance"
    Individual engine rules, asset-rule mappings, entry/exit timestamps, and execution parameters are omitted to preserve intellectual property. Engines are represented solely by opaque identifiers (`E01`–`E20`) in structural diagnostics.

---

## 2. Aggregate Equity & Underwater Drawdown

### Multi-Profile Equity Curve
![Portfolio Equity by Profile](../assets/portfolio/portfolio_equity_by_profile.png)

### Underwater Drawdown Profile
![Portfolio Underwater Drawdown](../assets/portfolio/portfolio_underwater_drawdown.png)

---

## 3. Scenario Benchmarking & Live Concurrency

### Risk-Adjusted Scenario Comparison
![Portfolio Scenarios Comparison](../assets/portfolio/portfolio_scenarios_comparison.png)

### Live Concurrency Exposure ($R$-Multiples)
![Portfolio Concurrency R](../assets/portfolio/portfolio_concurrency_R.png)

---

## 4. Structural Orthogonality (Anonymized Correlation)

To prevent hidden concentration risk, every engine must exhibit near-zero daily PnL correlation against the existing portfolio before certification. Across the `20` active engines, mean pairwise correlation stands at **`r = 0.0138`**.

![Anonymized Correlation Heatmap](../assets/portfolio/portfolio_correlation_anonymized.png)

---

## 5. Institutional Acceptance Thresholds

Every engine included in the aggregate metrics above has passed:

- **Deflated Sharpe Ratio (DSR):** $\text{DSR} > 0.50$ (Portfolio Aggregate: $\text{DSR} > 0.99$)
- **Harvey-Liu-Zhu $t$-Statistic:** $t \ge 3.00$ (Production Profile: $N = 3,093$, Sharpe `1.85`)
- **Probability of Backtest Overfitting (PBO):** $\text{PBO} < 0.15$ via CSCV
- **Slippage Stress Retention:** $\ge 75\%$ net profit retention under severe adverse execution
