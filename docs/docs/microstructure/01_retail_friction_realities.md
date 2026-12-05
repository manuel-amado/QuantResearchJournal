# Microstructural Frictions: Execution Reality vs. Synthetic Simulation

## 1. Bar-Close Illusion vs. Real-Tick (`Model=4`) Execution

Backtests computed exclusively on OHLC bar-closing prices systematically overstate expectancy and understate tail risk. In live commercial execution:

- **Intra-Bar Path Dependency:** Liquidity voids occur inside volatile bars; stop-loss orders execute before take-profit targets are ever reached when path order is modeled tick by tick.
- **Stop-Level & Freeze-Zone Constraints:** Brokers enforce minimum stop distances and spread buffers that invalidate tight mean-reversion triggers modeled at mid-price.
- **Rollover Widening:** Bid-ask spreads expand non-linearly during the daily interbank rollover transition, turning paper profits into realized slippage losses.

Consequently, all validation inside this research program mandates real historical commercial broker ticks (`Model=4`) under native broker routing—never synthetic open-price or mid-quote approximations.

---

## 2. Overnight Financing & Multi-Broker Swap Drag

In multi-day positioning across FX, indices, commodities, and digital assets, cumulative interbank financing costs (swaps) frequently rival or exceed gross algorithmic alpha:

- **Triple-Swap Concentration:** Mid-week settlement rollovers apply 3x overnight financing charges, creating sharp discontinuities for medium-horizon holds.
- **Cross-Broker Asymmetry:** Long vs. short swap schedules vary substantially between liquidity providers, meaning an anomaly viable at one prime/commercial venue can turn negative elsewhere.
- **Zero-Swap Baseline Audits:** Separating gross structural edge from financing drag confirms whether alpha stems from genuine order-flow imbalance or hidden carry sensitivity.

---

## 3. Adverse Slippage Retention Stress ($\ge 75\%$)

To guarantee strategies are not artifacts of zero-friction assumptions, every candidate is stressed under severe artificial execution degradation (`1.5x–2.0x` spread/slippage penalties and gap-open shocks). Only engines retaining **at least $75\%$ of baseline net profit** under adverse friction stress qualify for portfolio certification.
